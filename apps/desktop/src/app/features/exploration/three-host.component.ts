import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import * as THREE from 'three';
import {
  type ActiveProjectile,
  CombatCommandDeduplicator,
  CombatEventLog,
  applyMoveHit,
  createProjectile,
  evaluateEnvironmentalCombatInteraction,
  isSegmentBlockedByWall,
  resolveMoveEmissionSocket,
  resolveSpatialTargets,
  selectNearestValidTarget,
  stepProjectile,
} from '@pokemotion/battle-engine';
import {
  type ProgressionState,
  type WildPokemonInstance,
  createAttackDirectionSnapshot,
  grantExperience,
  resolveSpeciesMovementDomain,
  spawnWildEcosystem,
  stepWildEcosystemBatch,
} from '@pokemotion/game-domain';
import { FixedStepExplorerSimulation } from '@pokemotion/game-engine';
import {
  GestureContextGate,
  InputRouter,
  KeyboardInputAdapter,
  projectJoystickToCameraXZ,
} from '@pokemotion/input-engine';
import {
  type PhysicsBodyState3D,
  RapierPhysicsWorld3D,
  ensureRapierInitialized,
  world2dTo3d,
  world3dTo2d,
} from '@pokemotion/physics-3d';
import { type BiomeTag, computeLevelStats, findMoveById } from '@pokemotion/pokemon-domain';
import {
  AdaptiveQualityController3D,
  CameraController3D,
  FrameTelemetryTracker,
  LocomotionAnimationController3D,
  type PokemonRigInstance3D,
  SpatialAudioPlanner,
  VfxEngine3D,
  buildWorld3D,
  createMoveProjectileMesh3D,
  disposeProjectileGroup3D,
  instantiatePokemonModel3D,
  neutralizeRootMotionXZ,
  preloadEnvironmentModels3D,
  resolveFootstepSurface,
  slerpYaw,
  unloadUnusedPokemonGlbs,
} from '@pokemotion/renderer-3d';
import {
  REGION_CATALOG,
  type RegionMapId,
  advanceWorldClock,
  createWorldClock,
  generateWorldV3,
  resolveDeterministicWeather,
  sampleAtmosphere3D,
  sampleTerrain3D,
  stepWeatherState,
} from '@pokemotion/world-engine';
import { AudioMixerService } from '../../core/audio/audio-mixer.service';
import { CalibrationService } from '../../core/calibration/calibration.service';
import { AdventureStateService } from '../../core/progression/adventure-state.service';
import { GameSessionService } from '../../core/session/game-session.service';
import { SettingsService } from '../../core/settings/settings.service';
import { VisionRuntimeService } from '../../core/vision/vision-runtime.service';
import {
  type CombatFloatingFeedback,
  type CombatInspectorSnapshot,
  type EnemyScreenBar,
  type ExplorationHudState,
} from './phaser-host.model';
import {
  buildHitFeedbackEntries,
  pointToSegmentDistance,
  projectWorldToCss,
  resolveElementColorHex,
} from './three-combat.utils';
import { SAVE_3D_STORAGE_KEY, buildObstaclesFromMap } from './three-host.utils';

@Component({
  selector: 'pm-three-host',
  templateUrl: './three-host.component.html',
  styleUrl: './three-host.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThreeHostComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly session = inject(GameSessionService);
  private readonly settingsService = inject(SettingsService);
  private readonly calibrationService = inject(CalibrationService);
  private readonly visionRuntime = inject(VisionRuntimeService);
  private readonly audio = inject(AudioMixerService);
  private readonly adventure = inject(AdventureStateService);
  private readonly hostRef = viewChild.required<ElementRef<HTMLDivElement>>('threeContainer');

  readonly paused = input<boolean>(false);
  readonly regionId = input<RegionMapId>('floresta-verdejante');
  readonly hudChanged = output<ExplorationHudState>();
  readonly pauseRequested = output<void>();
  readonly regionChange = output<RegionMapId>();

  private activeCleanup: (() => void) | null = null;
  private bootSeq = 0;

  constructor() {
    let viewReady = false;
    afterNextRender(() => {
      viewReady = true;
      void this.bootThreeRegion(this.regionId());
    });
    effect(() => {
      const next = this.regionId();
      if (viewReady) {
        void this.bootThreeRegion(next);
      }
    });
    this.destroyRef.onDestroy(() => {
      this.activeCleanup?.();
      this.activeCleanup = null;
    });
  }

  private async bootThreeRegion(regionId: RegionMapId): Promise<void> {
    const seq = ++this.bootSeq;
    this.activeCleanup?.();
    this.activeCleanup = null;

    await Promise.all([ensureRapierInitialized(), preloadEnvironmentModels3D()]);
    if (seq !== this.bootSeq) return;

    const container = this.hostRef().nativeElement;
    const starter = this.session.state().selectedStarter;
    const regionSeed = this.session.state().seed;
    const worldV3 = generateWorldV3(regionId, regionSeed);
    const map = worldV3.map;
    const regionMeta = REGION_CATALOG.find((r) => r.id === regionId) ?? REGION_CATALOG[1]!;

    const obstacles = buildObstaclesFromMap(map);

    const startX = map.spawn.x * map.tileSize + 16;
    const startY = map.spawn.y * map.tileSize + 16;

    const keyboard = new KeyboardInputAdapter();
    const inputRouter = new InputRouter();
    const simulation = new FixedStepExplorerSimulation(
      {
        x: startX,
        y: startY,
        facing: 's',
        speedPxPerSec: starter.balancedStats.speedPxPerSec,
        tick: 0,
      },
      { width: map.widthTiles * map.tileSize, height: map.heightTiles * map.tileSize, margin: 16 },
      obstacles,
    );

    const rapierWorld = new RapierPhysicsWorld3D(map, regionSeed);
    const pStart3d = world2dTo3d(startX, startY, map.tileSize);
    let playerPhysState: PhysicsBodyState3D = rapierWorld.addCharacter({
      id: 'player',
      x: pStart3d.x,
      y: 0,
      z: pStart3d.z,
      radius: 0.35,
      halfHeight: 0.25,
      speciesNationalId: starter.nationalId,
      types: starter.types,
    });

    const isSafeZone =
      worldV3.definition.worldType === 'hub' || worldV3.definition.worldType === 'interior';
    const validBiomeTags = new Set<BiomeTag>(['forest', 'clearing', 'riverbank', 'cave', 'night']);
    const mappedHabitats: BiomeTag[] = Array.from(
      new Set(
        worldV3.biome.encounterHabitats.map((h): BiomeTag => {
          if (validBiomeTags.has(h as BiomeTag)) return h as BiomeTag;
          if (h === 'water' || h === 'swamp') return 'riverbank';
          if (
            h === 'snow' ||
            h === 'mountain' ||
            h === 'volcanic' ||
            h === 'rocky' ||
            h === 'desert' ||
            h === 'dungeon' ||
            h === 'ruins'
          ) {
            return 'cave';
          }
          return 'clearing';
        }),
      ),
    );
    const encounterHabitats: BiomeTag[] = mappedHabitats.length > 0 ? mappedHabitats : ['forest'];
    let wilds: WildPokemonInstance[] = isSafeZone
      ? []
      : spawnWildEcosystem(regionSeed, map, encounterHabitats, 8, startX, startY, 128);

    // Three.js Scene & Renderer with Biome-Specific Lighting V3
    const scene = new THREE.Scene();
    const biomeLight = worldV3.biome.lighting;
    scene.background = new THREE.Color(biomeLight.skyColorHex);
    scene.fog = new THREE.Fog(biomeLight.fogColorHex, biomeLight.fogNear, biomeLight.fogFar);

    const width = Math.max(container.clientWidth, 800);
    const height = Math.max(container.clientHeight, 450);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const camCtrl = new CameraController3D(width / height);
    const hemi = new THREE.HemisphereLight(
      biomeLight.hemiSkyHex,
      biomeLight.hemiGroundHex,
      biomeLight.hemiIntensity,
    );
    scene.add(hemi);
    const dirLight = new THREE.DirectionalLight(
      biomeLight.dirLightHex,
      biomeLight.dirLightIntensity,
    );
    dirLight.position.set(-10, 22, -8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.normalBias = 0.02;
    scene.add(dirLight);

    const world3d = buildWorld3D(map, regionMeta, regionSeed, worldV3);
    scene.add(world3d.group);

    const vfx3d = new VfxEngine3D(scene);

    // Player & Wild 3D GLB Models (Pokemon-3D-api local cache with articulated fallback)
    const pDomain = resolveSpeciesMovementDomain(starter.pmdId);
    let pElev = pDomain === 'flying' ? 0.42 : pDomain === 'floating' ? 0.25 : 0;
    let activeSpeciesId = starter.nationalId;
    let evolutionPending = false;
    let playerRig = await instantiatePokemonModel3D(starter.nationalId, starter.pmdId, {
      elevationY: pElev,
    });
    if (seq !== this.bootSeq) {
      playerRig.dispose();
      rapierWorld.dispose();
      renderer.dispose();
      return;
    }
    playerRig.root.position.set(pStart3d.x, 0, pStart3d.z);
    scene.add(playerRig.root);

    const wildRigs = new Map<string, PokemonRigInstance3D>();
    await Promise.all(
      wilds.map(async (w) => {
        const wDomain = resolveSpeciesMovementDomain(w.pmdId);
        const wElev = wDomain === 'flying' ? 0.42 : wDomain === 'floating' ? 0.25 : 0;
        const rig = await instantiatePokemonModel3D(Number(w.pmdId), w.pmdId, {
          targetHeight: 0.88,
          elevationY: wElev,
        });
        if (seq !== this.bootSeq) {
          rig.dispose();
          return;
        }
        const p3 = world2dTo3d(w.x, w.y, map.tileSize);
        const wPhys = rapierWorld.addCharacter({
          id: w.instanceId,
          x: p3.x,
          y: 0,
          z: p3.z,
          radius: 0.3,
          halfHeight: 0.22,
          speciesNationalId: Number(w.pmdId),
          types: w.types,
        });
        rig.root.position.set(wPhys.x, wPhys.groundAnchorY, wPhys.z);
        scene.add(rig.root);
        wildRigs.set(w.instanceId, rig);
      }),
    );
    if (seq !== this.bootSeq) return;

    const projectileMeshes = new Map<string, THREE.Group>();

    const persistedPlayer = this.adventure.snapshot().playerPokemon;
    const initLv = Math.max(1, persistedPlayer.level || 1);
    const initStats = computeLevelStats(starter.balancedStats, initLv);
    let playerProgression: ProgressionState = {
      level: initLv,
      xp: persistedPlayer.xp || 0,
      nextLevelXp: 80 + (initLv - 1) * 45,
    };
    let playerHp = initStats.hp;
    let playerMaxHp = initStats.hp;
    let playerInvulnUntilMs = 0;
    let basicCooldownUntilMs = 0;
    let specialCooldownUntilMs = 0;
    let dodgeCooldownUntilMs = 0;
    let selectedTargetId: string | null = null;
    let defeatedCount = 0;
    let attackSeq = 0;
    let projectiles: ActiveProjectile[] = [];
    const openedChests = new Set<string>();
    const discoveredPois = new Set<string>();
    const harvestedInteractives = new Set<string>();
    const wildAnimLockUntilMs = new Map<string, number>();
    let lastAmbientParticleMs = 0;
    let lastLavaDamageMs = 0;
    let mouseWorldX: number | undefined;
    let mouseWorldY: number | undefined;
    let pointerAimActive = false;
    let pointerAimExpiresMs = 0;
    const wildAttackCooldowns = new Map<string, number>();
    const activeImpactRings: Array<{
      mesh: THREE.Mesh;
      expiresAtMs: number;
      maxScale: number;
    }> = [];
    const impactRingGeo = new THREE.RingGeometry(0.18, 0.38, 20);
    impactRingGeo.rotateX(-Math.PI / 2);
    const activeBeams: Array<{ mesh: THREE.Mesh; expiresAtMs: number }> = [];
    const floatingFeedback: Array<CombatFloatingFeedback & { expiresAtMs: number }> = [];
    let feedbackSeq = 0;
    let lastCombatInspector: CombatInspectorSnapshot | null = null;
    const tmpSocketPos = new THREE.Vector3();

    const pushFeedback = (
      entry: Omit<CombatFloatingFeedback, 'id'>,
      durationMs = 950,
      now = performance.now(),
    ) => {
      floatingFeedback.push({
        ...entry,
        id: `fb-${++feedbackSeq}`,
        expiresAtMs: now + durationMs,
      });
      if (floatingFeedback.length > 14) {
        floatingFeedback.shift();
      }
    };

    const spawnVisualRing = (
      wx: number,
      wy: number,
      wz: number,
      elementType: string,
      maxScale = 2.4,
      now = performance.now(),
    ) => {
      const mat = new THREE.MeshBasicMaterial({
        color: resolveElementColorHex(elementType),
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(impactRingGeo, mat);
      ring.position.set(wx, wy + 0.08, wz);
      scene.add(ring);
      activeImpactRings.push({ mesh: ring, expiresAtMs: now + 320, maxScale });
    };

    const spawnVisualBeam = (
      sx: number,
      sy: number,
      sz: number,
      dx: number,
      dz: number,
      lengthWorld: number,
      elementType: string,
      now = performance.now(),
    ) => {
      const len = Math.max(0.7, lengthWorld);
      const geo = new THREE.CylinderGeometry(0.11, 0.22, len, 10);
      geo.rotateX(Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({
        color: resolveElementColorHex(elementType),
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      });
      const beam = new THREE.Mesh(geo, mat);
      beam.position.set(sx + dx * (len * 0.5), sy, sz + dz * (len * 0.5));
      beam.rotation.y = Math.atan2(dx, dz);
      scene.add(beam);
      activeBeams.push({ mesh: beam, expiresAtMs: now + 220 });
    };

    const basicMove = findMoveById(starter.moves[0] ?? 'tackle')!;
    const specialMove = findMoveById(starter.moves[1] ?? 'vine_whip')!;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && !e.repeat) this.pauseRequested.emit();
      if (e.code === 'Space' || e.code === 'KeyQ' || e.code === 'KeyE') {
        pointerAimActive = false;
      }
      keyboard.setKey(e.code, true);
    };
    const onKeyUp = (e: KeyboardEvent) => keyboard.setKey(e.code, false);
    const onBlur = () => keyboard.clear();
    const updatePointerWorld = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = camCtrl.clientToNdc(e.clientX, e.clientY, rect);
      if (!ndc) return;
      const hit = camCtrl.screenToWorldXZ(ndc.x, ndc.y, playerPhysState.groundAnchorY);
      if (hit) {
        mouseWorldX = hit.x * map.tileSize;
        mouseWorldY = hit.z * map.tileSize;
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (pointerAimActive) updatePointerWorld(e);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerAimActive = true;
      pointerAimExpiresMs = performance.now() + 900;
      updatePointerWorld(e);
      keyboard.setKey('Space', true);
      setTimeout(() => keyboard.setKey('Space', false), 60);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const w = container.clientWidth;
            const h = container.clientHeight;
            if (w > 0 && h > 0) {
              renderer.setSize(w, h);
              camCtrl.resize(w, h);
            }
          })
        : null;
    resizeObserver?.observe(container);

    let rafId = 0;
    let lastTimeMs = performance.now();
    let lastHudEmitMs = 0;
    let lastSource: ExplorationHudState['activeSource'] = 'neutral';
    let lastSaveMs = 0;

    const playerAnimCtrl = new LocomotionAnimationController3D(
      starter.balancedStats.speedPxPerSec / map.tileSize,
    );
    const combatDeduper = new CombatCommandDeduplicator();
    const combatLog = new CombatEventLog();
    const spatialAudio = new SpatialAudioPlanner(12, 2.5, 18);
    const gestureGate = new GestureContextGate();
    let lastFootstepMs = 0;
    let worldClock = createWorldClock(720, 2.5);
    const naturalWeather = resolveDeterministicWeather(
      regionSeed,
      regionId,
      worldClock.dayCount,
      worldClock.period,
    );
    let weatherState = {
      naturalWeather,
      activeWeather: naturalWeather,
      overrideRemainingSec: 0,
    };
    const targetSkyColor = new THREE.Color();
    let prevPx = startX;
    let prevPy = startY;
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      renderer.setSize(Math.max(container.clientWidth, 800), Math.max(container.clientHeight, 450));
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const frameTracker = new FrameTelemetryTracker(180);
    const qualityCtrl = new AdaptiveQualityController3D('high', 4000);
    let lastRequestedSpeed = 0;
    let lastIntentMoveX = 0;
    let lastIntentMoveY = 0;
    let lastIntentSprint = false;

    const loop = (nowMs: number) => {
      rafId = requestAnimationFrame(loop);
      const deltaMs = Math.min(50, Math.max(1, nowMs - lastTimeMs));
      lastTimeMs = nowMs;

      if (this.paused()) {
        renderer.render(scene, camCtrl.camera);
        return;
      }

      const settings = this.settingsService.settings();
      const captured = {
        attack: false,
        special: false,
        dash: false,
        targetNext: false,
        interact: false,
      };
      const result = simulation.advance(deltaMs, (tick) => {
        const kb = keyboard.sample(tick, nowMs);
        const intent = inputRouter.arbitrate({
          mode: settings.preferredInputMode,
          tick,
          nowMs,
          paused: false,
          trackingTtlMs: this.calibrationService.profile().trackingTimeoutMs,
          keyboardIntent: kb,
          keyboardActive: keyboard.hasActiveInput(),
          visionIntent: this.visionRuntime.getLatestVisionIntent(),
        });
        lastSource = intent.source;
        lastIntentMoveX = intent.moveX;
        lastIntentMoveY = intent.moveY;
        lastIntentSprint = Boolean(intent.actions.dash);
        lastRequestedSpeed =
          Math.hypot(intent.moveX, intent.moveY) *
          (starter.balancedStats.speedPxPerSec / map.tileSize);
        if (intent.actions.attack) captured.attack = true;
        if (intent.actions.special) captured.special = true;
        if (intent.actions.dash) captured.dash = true;
        if (intent.actions.targetNext) captured.targetNext = true;
        if (intent.actions.interact) captured.interact = true;
        return intent;
      });

      const dtSec = deltaMs / 1000;
      let dodgeTriggered = false;
      if (captured.dash && nowMs >= dodgeCooldownUntilMs) {
        dodgeCooldownUntilMs = nowMs + 900;
        playerInvulnUntilMs = nowMs + 380;
        playerAnimCtrl.triggerDodge(nowMs, 360);
        dodgeTriggered = true;
      }

      rapierWorld.advanceFixed(dtSec, (fixedDt) => {
        const camProj = projectJoystickToCameraXZ(
          lastIntentMoveX,
          lastIntentMoveY,
          camCtrl.getDebugSnapshot().yawDeg,
        );
        playerPhysState = rapierWorld.stepCharacterLocomotion(
          'player',
          {
            moveX: camProj.worldX,
            moveZ: camProj.worldZ,
            sprint: lastIntentSprint,
            dodge: dodgeTriggered,
            dodgeDirX: camProj.worldX,
            dodgeDirZ: camProj.worldZ,
            attacking: playerAnimCtrl.isAttackLocked(nowMs),
          },
          fixedDt,
        );
        dodgeTriggered = false;
      });

      const synced2d = world3dTo2d(playerPhysState.x, playerPhysState.z, map.tileSize);
      const px = synced2d.worldX;
      const py = synced2d.worldY;
      const effectiveSpeed =
        Math.hypot(px - prevPx, py - prevPy) / (map.tileSize * Math.max(0.001, dtSec));
      prevPx = px;
      prevPy = py;
      const p3 = { x: playerPhysState.x, z: playerPhysState.z };

      const latestPlayer = this.adventure.snapshot().playerPokemon;
      if (latestPlayer.speciesNationalId !== activeSpeciesId && !evolutionPending) {
        evolutionPending = true;
        const nextId = latestPlayer.speciesNationalId;
        const nextPmd = latestPlayer.pmdId;
        void instantiatePokemonModel3D(nextId, nextPmd).then((nextRig) => {
          if (seq !== this.bootSeq) {
            nextRig.dispose();
            return;
          }
          nextRig.root.position.copy(playerRig.root.position);
          nextRig.visualPivot.rotation.copy(playerRig.visualPivot.rotation);
          scene.remove(playerRig.root);
          playerRig.dispose();
          playerRig = nextRig;
          pElev = nextRig.profile.baseElevationY;
          rapierWorld.updateCharacterProfile('player', nextId, latestPlayer.types);
          activeSpeciesId = nextId;
          evolutionPending = false;
          vfx3d.spawnBurst(p3.x, 0.7, p3.z, 'fairy', 26);
        });
      }

      spatialAudio.setListener(p3.x, playerPhysState.groundAnchorY, p3.z);
      if (
        playerPhysState.grounded &&
        playerPhysState.speed > 0.7 &&
        nowMs - lastFootstepMs >= 320
      ) {
        lastFootstepMs = nowMs;
        const gx = Math.max(0, Math.min(map.widthTiles - 1, Math.floor(p3.x)));
        const gz = Math.max(0, Math.min(map.heightTiles - 1, Math.floor(p3.z)));
        const surf = resolveFootstepSurface(playerPhysState.surfaceId, map.tiles[gz]?.[gx]);
        if (
          spatialAudio.tryAllocateVoice(
            { id: 'footstep', x: p3.x, y: 0, z: p3.z, priority: 1, expiresAtMs: nowMs + 60 },
            nowMs,
          )
        ) {
          this.audio.playFootstep(surf, 0, 1);
        }
      }

      playerRig.root.position.set(p3.x, playerPhysState.groundAnchorY, p3.z);
      if (playerPhysState.locomotionState === 'dodging') {
        vfx3d.spawnBurst(p3.x, playerPhysState.groundAnchorY + 0.35, p3.z, 'normal', 4);
      }
      const facingRad = Math.atan2(
        result.current.facing.includes('e') ? 1 : result.current.facing.includes('w') ? -1 : 0,
        result.current.facing.includes('s') ? 1 : result.current.facing.includes('n') ? -1 : 0,
      );
      const animSnap = playerAnimCtrl.update(lastRequestedSpeed, effectiveSpeed, nowMs);
      if (effectiveSpeed > 0.2 && !playerAnimCtrl.isAttackLocked(nowMs)) {
        playerRig.visualPivot.rotation.y = slerpYaw(
          playerRig.visualPivot.rotation.y,
          facingRad,
          dtSec,
        );
      }
      playerRig.mixer.timeScale = animSnap.playbackSpeed;
      playerRig.playState(animSnap.state);
      playerRig.update(dtSec);
      neutralizeRootMotionXZ(playerRig.visualPivot);

      if (captured.targetNext) {
        const alive = wilds.filter((w) => w.hp > 0);
        if (alive.length > 0) {
          const idx = alive.findIndex((w) => w.instanceId === selectedTargetId);
          selectedTargetId = alive[(idx + 1) % alive.length]?.instanceId ?? null;
        }
      }
      const activeTarget = selectNearestValidTarget(px, py, wilds, selectedTargetId, 240);
      selectedTargetId = activeTarget?.instanceId ?? null;

      // Environmental lava hazard damage (bounded, with floating feedback)
      if (
        (playerPhysState.environmentalDamagePerSec ?? 0) > 0 &&
        nowMs >= lastLavaDamageMs + 950 &&
        nowMs >= playerInvulnUntilMs
      ) {
        lastLavaDamageMs = nowMs;
        playerHp = Math.max(1, playerHp - 8);
        playerAnimCtrl.triggerHurt(nowMs, 240);
        const lp = projectWorldToCss(
          p3.x,
          playerPhysState.groundAnchorY + 0.9,
          p3.z,
          camCtrl.camera,
          renderer.domElement.clientWidth || 1280,
          renderer.domElement.clientHeight || 720,
        );
        if (lp.visible) {
          pushFeedback(
            { text: '-8 LAVA', kind: 'damage', screenX: lp.x, screenY: lp.y },
            850,
            nowMs,
          );
        }
      }

      // POI discovery & XP reward
      for (const poi of worldV3.pois) {
        if (discoveredPois.has(poi.id)) continue;
        if (Math.hypot(p3.x - poi.x, p3.z - poi.z) <= poi.radius) {
          discoveredPois.add(poi.id);
          playerProgression = grantExperience(playerProgression, poi.rewardXp);
          this.adventure.grantPokemonXp(poi.rewardXp);
          const pp = projectWorldToCss(
            p3.x,
            playerPhysState.groundAnchorY + 1.15,
            p3.z,
            camCtrl.camera,
            renderer.domElement.clientWidth || 1280,
            renderer.domElement.clientHeight || 720,
          );
          if (pp.visible) {
            const label =
              this.settingsService.settings().language === 'en' ? poi.nameEn : poi.namePt;
            pushFeedback(
              { text: `${label} (+${poi.rewardXp} XP)`, kind: 'xp', screenX: pp.x, screenY: pp.y },
              1500,
              nowMs,
            );
          }
        }
      }

      // Budgeted biome ambient particles
      if (biomeLight.ambientParticleKind !== 'none' && nowMs - lastAmbientParticleMs >= 680) {
        lastAmbientParticleMs = nowMs;
        const ox = p3.x + Math.sin(nowMs * 0.0017) * 5.2;
        const oz = p3.z + Math.cos(nowMs * 0.0013) * 4.5;
        vfx3d.spawnAmbientParticle(
          biomeLight.ambientParticleKind,
          ox,
          playerPhysState.groundAnchorY + 2.4,
          oz,
        );
      }

      if (captured.interact) {
        const gx = Math.floor(px / map.tileSize);
        const gy = Math.floor(py / map.tileSize);
        for (const portal of map.portals) {
          if (Math.abs(portal.tile.x - gx) <= 1 && Math.abs(portal.tile.y - gy) <= 1) {
            this.regionChange.emit(portal.targetMapId as RegionMapId);
            break;
          }
        }
        for (const obj of worldV3.interactives) {
          if (Math.hypot(p3.x - obj.x, p3.z - obj.z) > 1.8) continue;
          const ip = projectWorldToCss(
            obj.x,
            playerPhysState.groundAnchorY + 1.0,
            obj.z,
            camCtrl.camera,
            renderer.domElement.clientWidth || 1280,
            renderer.domElement.clientHeight || 720,
          );
          if (obj.kind === 'sign' && ip.visible) {
            const msg =
              this.settingsService.settings().language === 'en'
                ? (obj.messageEn ?? obj.labelEn)
                : (obj.messagePt ?? obj.labelPt);
            pushFeedback({ text: msg, kind: 'xp', screenX: ip.x, screenY: ip.y }, 1800, nowMs);
          } else if (obj.kind === 'berry_bush' && !harvestedInteractives.has(obj.id)) {
            harvestedInteractives.add(obj.id);
            playerHp = Math.min(playerMaxHp, playerHp + 25);
            playerProgression = grantExperience(playerProgression, obj.rewardXp ?? 15);
            this.adventure.grantPokemonXp(obj.rewardXp ?? 15);
            vfx3d.spawnBurst(obj.x, 0.5, obj.z, 'grass', 10);
            if (ip.visible) {
              pushFeedback(
                { text: '+25 HP · Oran Berry!', kind: 'xp', screenX: ip.x, screenY: ip.y },
                1300,
                nowMs,
              );
            }
          }
        }
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const key = `${gx + dx},${gy + dy}`;
            if (map.tiles[gy + dy]?.[gx + dx] === 'chest' && !openedChests.has(key)) {
              openedChests.add(key);
              const mesh = world3d.chestMeshes.get(key);
              if (mesh) mesh.scale.y = 0.65;
              playerProgression = grantExperience(playerProgression, 25);
              this.adventure.grantPokemonXp(25);
              vfx3d.spawnBurst(gx + dx + 0.5, 0.5, gy + dy + 0.5, 'normal', 12);
            }
          }
        }
      }

      const applyWildHitByPlayer = (
        wIndex: number,
        move: typeof basicMove,
        attackId: string,
        dirX: number,
        dirY: number,
        originX: number,
        originY: number,
      ) => {
        const w = wilds[wIndex]!;
        if (w.hp <= 0) return false;
        const hpBefore = w.hp;
        const rng = ((attackSeq * 37 + wIndex * 13) % 97) / 100;
        const hit = applyMoveHit(
          {
            id: 'player',
            level: playerProgression.level,
            hp: playerHp,
            maxHp: playerMaxHp,
            attack: starter.balancedStats.attack,
            spAttack: starter.balancedStats.spAttack,
            defense: starter.balancedStats.defense,
            types: starter.types,
            x: originX,
            y: originY,
            invulnerableUntilMs: 0,
          },
          {
            id: w.instanceId,
            level: w.level,
            hp: w.hp,
            maxHp: w.maxHp,
            attack: w.attack,
            defense: w.defense,
            spDefense: w.spDefense,
            types: w.types,
            x: w.x,
            y: w.y,
            invulnerableUntilMs: 0,
          },
          move,
          nowMs,
          rng,
          true,
        );
        const wp3 = world2dTo3d(w.x, w.y, map.tileSize);
        const wGroundY =
          rapierWorld.getCharacterState(w.instanceId)?.groundAnchorY ??
          sampleTerrain3D(map, wp3.x, wp3.z, regionSeed).height;
        const proj = projectWorldToCss(
          wp3.x,
          wGroundY + 0.9,
          wp3.z,
          camCtrl.camera,
          renderer.domElement.clientWidth || 1280,
          renderer.domElement.clientHeight || 720,
        );
        if (proj.visible) {
          for (const entry of buildHitFeedbackEntries(
            hit,
            proj.x,
            proj.y,
            `${attackId}-${wIndex}`,
          )) {
            pushFeedback(entry, 1000, nowMs);
          }
        }
        if (hit.hit) {
          const wSurf = rapierWorld.getCharacterState(w.instanceId)?.surfaceId ?? 'ground';
          const envCombo = evaluateEnvironmentalCombatInteraction(move.type, wSurf);
          const finalDamage = envCombo.triggered
            ? Math.max(1, Math.round(hit.damage * envCombo.damageMultiplier))
            : hit.damage;
          const hpAfterFinal = Math.max(0, w.hp - finalDamage);
          const fainted = hpAfterFinal <= 0;
          if (envCombo.triggered && proj.visible) {
            const comboLabel =
              this.settingsService.settings().language === 'en'
                ? envCombo.labelEn
                : envCombo.labelPt;
            pushFeedback(
              { text: comboLabel, kind: 'super', screenX: proj.x, screenY: proj.y - 24 },
              1100,
              nowMs,
            );
          }
          combatLog.push({
            timestampMs: nowMs,
            kind: fainted ? 'fainted' : 'hit',
            actorId: 'player',
            targetId: w.instanceId,
            moveId: move.id,
            damage: finalDamage,
          });
          wilds[wIndex] = {
            ...w,
            hp: hpAfterFinal,
            provoked: true,
            combatState: fainted ? 'fainted' : 'recovering',
            respawnAtMs: fainted ? nowMs + 8000 : null,
          };
          const kbLen = Math.hypot(dirX, dirY) || 1;
          rapierWorld.applyKnockback(
            w.instanceId,
            (dirX / kbLen) * 4.2,
            (dirY / kbLen) * 4.2,
            0.16,
          );
          const wildRig = wildRigs.get(w.instanceId);
          if (wildRig) {
            wildRig.playState(fainted ? 'faint' : 'hurt');
            wildAnimLockUntilMs.set(w.instanceId, nowMs + (fainted ? 1200 : 340));
          }
          const mix = spatialAudio.computeSpatialMix(wp3.x, wGroundY + 0.4, wp3.z);
          if (mix.audible) {
            this.audio.playSpatialSfx(320, 75, mix.pan, mix.gain, 'sawtooth');
          }
          vfx3d.spawnMoveEffect(move.id, move.type, 'impact', wp3.x, wGroundY + 0.45, wp3.z);
          spawnVisualRing(wp3.x, wGroundY, wp3.z, move.type, fainted ? 3.2 : 2.2, nowMs);
          if (fainted) {
            defeatedCount += 1;
            const xpAwarded = 24 + w.level * 12;
            const prevLv = playerProgression.level;
            playerProgression = grantExperience(playerProgression, xpAwarded);
            this.adventure.grantPokemonXp(xpAwarded);
            if (proj.visible) {
              pushFeedback(
                { text: `+${xpAwarded} XP`, kind: 'xp', screenX: proj.x, screenY: proj.y - 40 },
                1200,
                nowMs,
              );
            }
            if (playerProgression.level > prevLv) {
              const ns = computeLevelStats(starter.balancedStats, playerProgression.level);
              playerMaxHp = ns.hp;
              playerHp = ns.hp;
            }
          }
          lastCombatInspector = {
            attackerId: 'player',
            targetId: w.instanceId,
            attackId,
            moveId: move.id,
            origin: `${originX.toFixed(0)},${originY.toFixed(0)}`,
            direction: `${dirX.toFixed(2)},${dirY.toFixed(2)}`,
            distancePx: Math.round(Math.hypot(w.x - originX, w.y - originY)),
            hitboxKind: move.strategy,
            hurtboxRadiusPx: Math.max(24, move.areaRadiusPx),
            collisionsDetected: 1,
            calculatedDamage: hit.damage,
            appliedDamage: hpBefore - hit.defenderHpAfter,
            hpBefore,
            hpAfter: hit.defenderHpAfter,
            vfxRequested: `${move.id}:${move.type}:impact`,
            events: combatLog
              .list()
              .slice(-4)
              .map((e) => `${e.kind}:${e.moveId ?? ''}${e.damage ? `(${e.damage})` : ''}`),
            failureReason: null,
          };
          return true;
        }
        return false;
      };

      const fireMove = (move: typeof basicMove): boolean => {
        const ctxMode =
          camCtrl.inputPolicy === 'blocked' ? 'cutscene' : activeTarget ? 'combat' : 'exploration';
        const gate = gestureGate.evaluate(ctxMode, 'attack', nowMs, 90);
        if (!gate.allowed) {
          lastCombatInspector = {
            attackerId: 'player',
            targetId: activeTarget?.instanceId ?? null,
            attackId: 'rejected',
            moveId: move.id,
            origin: `${px.toFixed(0)},${py.toFixed(0)}`,
            direction: '0,0',
            distancePx: 0,
            hitboxKind: move.strategy,
            hurtboxRadiusPx: move.areaRadiusPx,
            collisionsDetected: 0,
            calculatedDamage: 0,
            appliedDamage: 0,
            hpBefore: activeTarget?.hp ?? null,
            hpAfter: activeTarget?.hp ?? null,
            vfxRequested: 'none',
            events: [],
            failureReason: gate.reason,
          };
          return false;
        }
        const cmdId = `${move.id}-${Math.floor(nowMs / 80)}`;
        if (!combatDeduper.tryAccept(cmdId)) return false;

        if (nowMs > pointerAimExpiresMs) pointerAimActive = false;
        const snap = createAttackDirectionSnapshot(
          `atk3d-${++attackSeq}`,
          move.id,
          {
            attackerX: px,
            attackerY: py,
            facing: result.current.facing,
            preferredMode:
              pointerAimActive && mouseWorldX !== undefined
                ? 'mouse'
                : activeTarget
                  ? 'target'
                  : 'facing',
            mouseWorldX,
            mouseWorldY,
            targetX: activeTarget?.x,
            targetY: activeTarget?.y,
          },
          6,
        );
        playerRig.visualPivot.rotation.y = Math.atan2(snap.dirX, snap.dirY);
        playerRig.root.updateMatrixWorld(true);
        const socketKey = resolveMoveEmissionSocket(move);
        playerRig.attachments[socketKey].getWorldPosition(tmpSocketPos);
        const emitX = tmpSocketPos.x || p3.x + snap.dirX * 0.4;
        const emitY = tmpSocketPos.y || playerPhysState.groundAnchorY + 0.45;
        const emitZ = tmpSocketPos.z || p3.z + snap.dirY * 0.4;

        playerAnimCtrl.triggerAttack(nowMs, 340);
        playerRig.playState('attack');
        vfx3d.spawnMoveEffect(move.id, move.type, 'cast', emitX, emitY, emitZ);
        combatLog.push({
          timestampMs: nowMs,
          kind: 'attack_started',
          actorId: 'player',
          moveId: move.id,
        });
        this.audio.playSfxTone(move.id === basicMove.id ? 420 : 560, 80);

        if (move.strategy === 'projectile') {
          projectiles.push(
            createProjectile(
              snap.attackId,
              'player',
              true,
              move,
              snap.emissionX,
              snap.emissionY,
              snap.dirX,
              snap.dirY,
            ),
          );
          return true;
        }

        // Immediate 3D spatial hitbox for melee, directional beams/cones, and area moves
        const lengthWorld = Math.max(1.2, move.rangePx / map.tileSize);
        spawnVisualBeam(emitX, emitY, emitZ, snap.dirX, snap.dirY, lengthWorld, move.type, nowMs);

        const candidates = wilds.map((w) => ({
          id: w.instanceId,
          teamId: 'wild' as const,
          level: w.level,
          hp: w.hp,
          maxHp: w.maxHp,
          attack: w.attack,
          defense: w.defense,
          spDefense: w.spDefense,
          types: w.types,
          x: w.x,
          y: w.y,
          invulnerableUntilMs: 0,
        }));
        const matched = resolveSpatialTargets(
          {
            id: 'player',
            teamId: 'player',
            level: playerProgression.level,
            hp: playerHp,
            maxHp: playerMaxHp,
            attack: starter.balancedStats.attack,
            spAttack: starter.balancedStats.spAttack,
            defense: starter.balancedStats.defense,
            types: starter.types,
            x: px,
            y: py,
            invulnerableUntilMs: 0,
          },
          move,
          snap.dirX,
          snap.dirY,
          candidates,
          map,
        );

        let hitCount = 0;
        const hitSet = new Set(matched.map((m) => m.id));
        for (let i = 0; i < wilds.length; i++) {
          if (hitSet.has(wilds[i]!.instanceId)) {
            if (applyWildHitByPlayer(i, move, snap.attackId, snap.dirX, snap.dirY, px, py)) {
              hitCount += 1;
            }
          }
        }
        if (hitCount === 0) {
          combatLog.push({
            timestampMs: nowMs,
            kind: 'missed',
            actorId: 'player',
            moveId: move.id,
          });
          lastCombatInspector = {
            attackerId: 'player',
            targetId: activeTarget?.instanceId ?? null,
            attackId: snap.attackId,
            moveId: move.id,
            origin: `${px.toFixed(0)},${py.toFixed(0)}`,
            direction: `${snap.dirX.toFixed(2)},${snap.dirY.toFixed(2)}`,
            distancePx: activeTarget
              ? Math.round(Math.hypot(activeTarget.x - px, activeTarget.y - py))
              : 0,
            hitboxKind: move.strategy,
            hurtboxRadiusPx: Math.max(24, move.areaRadiusPx),
            collisionsDetected: 0,
            calculatedDamage: 0,
            appliedDamage: 0,
            hpBefore: activeTarget?.hp ?? null,
            hpAfter: activeTarget?.hp ?? null,
            vfxRequested: `${move.id}:${move.type}:cast`,
            events: combatLog
              .list()
              .slice(-4)
              .map((e) => `${e.kind}:${e.moveId ?? ''}`),
            failureReason: activeTarget ? 'out_of_range_or_blocked' : 'no_target_in_hitbox',
          };
        }
        return true;
      };

      playerRig.visualPivot.position.y =
        Math.max(pElev, playerPhysState.visualPivotY - playerPhysState.groundAnchorY) +
        (nowMs < playerInvulnUntilMs ? 0.12 : 0);
      if (captured.attack && nowMs >= basicCooldownUntilMs) {
        if (fireMove(basicMove)) {
          basicCooldownUntilMs = nowMs + basicMove.cooldownMs;
        }
      }
      if (captured.special && nowMs >= specialCooldownUntilMs) {
        if (fireMove(specialMove)) {
          specialCooldownUntilMs = nowMs + specialMove.cooldownMs;
        }
      }

      // Step projectiles & hits (move-specific 3D projectiles + continuous segment check)
      const nextProj: ActiveProjectile[] = [];
      for (const p of projectiles) {
        const next = stepProjectile(p, dtSec);
        let mesh = projectileMeshes.get(p.attackId);
        if (!mesh) {
          mesh = createMoveProjectileMesh3D(
            p.move.id,
            p.move.type,
            resolveElementColorHex(p.move.type),
          );
          scene.add(mesh);
          projectileMeshes.set(p.attackId, mesh);
        }
        const pp3 = world2dTo3d(next.x, next.y, map.tileSize);
        const py3 = sampleTerrain3D(map, pp3.x, pp3.z, regionSeed).height + 0.45;
        mesh.position.set(pp3.x, py3, pp3.z);
        mesh.rotation.y = Math.atan2(next.vx, next.vy);
        if (p.move.id === 'razor_leaf' || p.move.id === 'swift') {
          mesh.rotation.z += dtSec * 14;
        }

        let hitEnemy =
          next.remainingRangePx <= 0 || isSegmentBlockedByWall(map, p.x, p.y, next.x, next.y);
        if (!hitEnemy) {
          const hitRadiusPx = Math.max(26, p.move.areaRadiusPx + 10);
          for (let i = 0; i < wilds.length; i++) {
            const w = wilds[i]!;
            if (w.hp <= 0 || p.hitIds.includes(w.instanceId)) continue;
            if (pointToSegmentDistance(w.x, w.y, p.x, p.y, next.x, next.y) <= hitRadiusPx) {
              applyWildHitByPlayer(i, p.move, p.attackId, next.vx, next.vy, px, py);
              hitEnemy = true;
              break;
            }
          }
        }
        if (!hitEnemy) {
          nextProj.push(next);
        } else {
          scene.remove(mesh);
          disposeProjectileGroup3D(mesh);
          projectileMeshes.delete(p.attackId);
        }
      }
      projectiles = nextProj;

      // Step wild AI batch (LoS, budgeted A*, separation) & shared Rapier locomotion
      const prevPositions = new Map(wilds.map((w) => [w.instanceId, { x: w.x, y: w.y, hp: w.hp }]));
      const aiBatch = stepWildEcosystemBatch(wilds, px, py, map, dtSec, nowMs, 4);
      wilds = aiBatch.entities.map((stepped) => {
        const prev = prevPositions.get(stepped.instanceId);
        if (stepped.hp <= 0) return stepped;
        if (prev && prev.hp <= 0 && stepped.hp > 0) {
          const home3d = world2dTo3d(stepped.x, stepped.y, map.tileSize);
          rapierWorld.setCharacterPosition(stepped.instanceId, home3d.x, home3d.z);
          return stepped;
        }
        const dx = stepped.x - (prev?.x ?? stepped.x);
        const dy = stepped.y - (prev?.y ?? stepped.y);
        const dLen = Math.hypot(dx, dy);
        const wPhys = rapierWorld.stepCharacterLocomotion(
          stepped.instanceId,
          {
            moveX: dLen > 0.01 ? dx / dLen : 0,
            moveZ: dLen > 0.01 ? dy / dLen : 0,
          },
          Math.min(dtSec, 0.05),
        );
        const w2d = world3dTo2d(wPhys.x, wPhys.z, map.tileSize);
        return {
          ...stepped,
          x: w2d.worldX,
          y: w2d.worldY,
        };
      });
      for (const w of wilds) {
        const rig = wildRigs.get(w.instanceId);
        if (!rig) continue;
        rig.root.visible = w.hp > 0;
        if (w.hp <= 0) continue;
        const wPhys = rapierWorld.getCharacterState(w.instanceId);
        const wp3 = wPhys ? { x: wPhys.x, z: wPhys.z } : world2dTo3d(w.x, w.y, map.tileSize);
        const wy = wPhys
          ? wPhys.groundAnchorY
          : sampleTerrain3D(map, wp3.x, wp3.z, regionSeed).height;
        rig.root.position.set(wp3.x, wy, wp3.z);
        // Smoothly orient wild Pokemon toward movement or player target (WORLD-03.07)
        const prevW = prevPositions.get(w.instanceId);
        const moveDx = prevW ? w.x - prevW.x : 0;
        const moveDy = prevW ? w.y - prevW.y : 0;
        if (Math.hypot(moveDx, moveDy) > 0.25) {
          rig.visualPivot.rotation.y = slerpYaw(
            rig.visualPivot.rotation.y,
            Math.atan2(moveDx, moveDy),
            dtSec,
            10,
          );
        } else if (w.provoked) {
          rig.visualPivot.rotation.y = slerpYaw(
            rig.visualPivot.rotation.y,
            Math.atan2(px - w.x, py - w.y),
            dtSec,
            10,
          );
        }
        const animLocked = nowMs < (wildAnimLockUntilMs.get(w.instanceId) ?? 0);
        if (!animLocked) {
          rig.playState(w.isMoving ? 'walk' : 'idle');
        }
        rig.update(dtSec);

        // Hostile wild Pokemon attack player when in melee range
        const distToPlayerPx = Math.hypot(px - w.x, py - w.y);
        const nextWildCd = wildAttackCooldowns.get(w.instanceId) ?? 0;
        if (w.provoked && distToPlayerPx <= 44 && nowMs >= nextWildCd) {
          wildAttackCooldowns.set(w.instanceId, nowMs + 1650);
          rig.playState('attack');
          wildAnimLockUntilMs.set(w.instanceId, nowMs + 360);
          const wildMove = findMoveById(w.moves[0] ?? 'tackle') ?? basicMove;
          vfx3d.spawnMoveEffect(wildMove.id, wildMove.type, 'cast', wp3.x, wy + 0.4, wp3.z);
          if (nowMs < playerInvulnUntilMs) {
            const pProj = projectWorldToCss(
              p3.x,
              playerPhysState.groundAnchorY + 0.9,
              p3.z,
              camCtrl.camera,
              renderer.domElement.clientWidth || 1280,
              renderer.domElement.clientHeight || 720,
            );
            if (pProj.visible) {
              pushFeedback(
                { text: 'ESQUIVA!', kind: 'dodge', screenX: pProj.x, screenY: pProj.y },
                800,
                nowMs,
              );
            }
          } else {
            const enemyHit = applyMoveHit(
              {
                id: w.instanceId,
                level: w.level,
                hp: w.hp,
                maxHp: w.maxHp,
                attack: w.attack,
                defense: w.defense,
                types: w.types,
                x: w.x,
                y: w.y,
                invulnerableUntilMs: 0,
              },
              {
                id: 'player',
                level: playerProgression.level,
                hp: playerHp,
                maxHp: playerMaxHp,
                attack: starter.balancedStats.attack,
                defense: starter.balancedStats.defense,
                spDefense: starter.balancedStats.spDefense,
                types: starter.types,
                x: px,
                y: py,
                invulnerableUntilMs: playerInvulnUntilMs,
              },
              wildMove,
              nowMs,
              0.5,
              false,
            );
            if (enemyHit.hit && enemyHit.damage > 0) {
              playerHp = enemyHit.defenderHpAfter;
              playerAnimCtrl.triggerHurt(nowMs, 260);
              playerRig.playState('hurt');
              spawnVisualRing(p3.x, playerPhysState.groundAnchorY, p3.z, wildMove.type, 1.8, nowMs);
              const pProj = projectWorldToCss(
                p3.x,
                playerPhysState.groundAnchorY + 0.9,
                p3.z,
                camCtrl.camera,
                renderer.domElement.clientWidth || 1280,
                renderer.domElement.clientHeight || 720,
              );
              if (pProj.visible) {
                pushFeedback(
                  {
                    text: `-${enemyHit.damage}`,
                    kind: 'damage',
                    screenX: pProj.x,
                    screenY: pProj.y,
                  },
                  900,
                  nowMs,
                );
              }
              if (playerHp <= 0) {
                const home3d = world2dTo3d(startX, startY, map.tileSize);
                rapierWorld.setCharacterPosition('player', home3d.x, home3d.z);
                playerHp = playerMaxHp;
              }
            }
          }
        }
      }

      for (let i = activeImpactRings.length - 1; i >= 0; i--) {
        const ring = activeImpactRings[i]!;
        const rem = ring.expiresAtMs - nowMs;
        if (rem <= 0) {
          scene.remove(ring.mesh);
          if (ring.mesh.material instanceof THREE.Material) ring.mesh.material.dispose();
          activeImpactRings.splice(i, 1);
        } else {
          const t = 1 - rem / 320;
          const s = 0.6 + t * ring.maxScale;
          ring.mesh.scale.set(s, s, s);
          if (ring.mesh.material instanceof THREE.MeshBasicMaterial) {
            ring.mesh.material.opacity = Math.max(0, 0.9 * (1 - t));
          }
        }
      }
      for (let i = activeBeams.length - 1; i >= 0; i--) {
        const beam = activeBeams[i]!;
        const rem = beam.expiresAtMs - nowMs;
        if (rem <= 0) {
          scene.remove(beam.mesh);
          beam.mesh.geometry.dispose();
          if (beam.mesh.material instanceof THREE.Material) beam.mesh.material.dispose();
          activeBeams.splice(i, 1);
        } else if (beam.mesh.material instanceof THREE.MeshBasicMaterial) {
          beam.mesh.material.opacity = Math.max(0, 0.82 * (rem / 220));
        }
      }
      for (let i = floatingFeedback.length - 1; i >= 0; i--) {
        if (nowMs >= floatingFeedback[i]!.expiresAtMs) {
          floatingFeedback.splice(i, 1);
        }
      }

      const nextCamProfile = evolutionPending
        ? 'evolution'
        : activeTarget
          ? 'combat'
          : 'exploration';
      if (camCtrl.activeProfile.id !== nextCamProfile) {
        camCtrl.setProfile(nextCamProfile, 0.35);
      }
      worldClock = advanceWorldClock(worldClock, dtSec).next;
      weatherState = stepWeatherState(weatherState, dtSec);
      const atmo = sampleAtmosphere3D(
        worldClock,
        weatherState.activeWeather,
        regionMeta.category === 'dungeon' || regionMeta.category === 'interior',
      );
      targetSkyColor.setHex(atmo.skyColorHex);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(targetSkyColor, Math.min(1, dtSec * 1.2));
      }
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.lerp(targetSkyColor, Math.min(1, dtSec * 1.2));
        scene.fog.near += (atmo.fogNear - scene.fog.near) * Math.min(1, dtSec * 1.5);
        scene.fog.far += (atmo.fogFar - scene.fog.far) * Math.min(1, dtSec * 1.5);
      }
      dirLight.intensity +=
        (atmo.dirLightIntensity - dirLight.intensity) * Math.min(1, dtSec * 1.5);
      hemi.intensity += (atmo.hemiIntensity - hemi.intensity) * Math.min(1, dtSec * 1.5);

      world3d.waterMaterial.opacity = 0.84 + Math.sin(nowMs * 0.002) * 0.05;
      vfx3d.update(dtSec, nowMs);
      camCtrl.followTarget(
        p3.x,
        playerPhysState.groundAnchorY,
        p3.z,
        dtSec,
        settings.cameraZoom,
        map.widthTiles,
        map.heightTiles,
      );
      renderer.render(scene, camCtrl.camera);

      frameTracker.recordFrame(deltaMs);
      const qEval = qualityCtrl.evaluate(frameTracker.summarize(), nowMs);
      if (qEval.changed) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, qEval.preset.maxPixelRatio));
        renderer.shadowMap.enabled = qEval.preset.shadowMapEnabled;
      }

      if (nowMs - lastHudEmitMs >= 50) {
        lastHudEmitMs = nowMs;
        const canvasW = renderer.domElement.clientWidth || 1280;
        const canvasH = renderer.domElement.clientHeight || 720;
        const enemyBars: EnemyScreenBar[] = [];
        for (const w of wilds) {
          if (w.hp <= 0) continue;
          const dist = Math.hypot(w.x - px, w.y - py);
          if (dist > 280) continue;
          const wp3 = world2dTo3d(w.x, w.y, map.tileSize);
          const wy =
            rapierWorld.getCharacterState(w.instanceId)?.groundAnchorY ??
            sampleTerrain3D(map, wp3.x, wp3.z, regionSeed).height;
          const screen = projectWorldToCss(
            wp3.x,
            wy + 1.05,
            wp3.z,
            camCtrl.camera,
            canvasW,
            canvasH,
          );
          if (!screen.visible) continue;
          enemyBars.push({
            instanceId: w.instanceId,
            displayName: w.displayName,
            level: w.level,
            hp: w.hp,
            maxHp: w.maxHp,
            screenX: Math.round(screen.x),
            screenY: Math.round(screen.y),
            isTarget: activeTarget?.instanceId === w.instanceId,
            statusLabel: w.provoked ? 'Hostil' : null,
          });
        }
        this.hudChanged.emit({
          x: Math.round(px),
          y: Math.round(py),
          facing: result.current.facing,
          tick: result.current.tick,
          activeSource: lastSource,
          playerLevel: playerProgression.level,
          playerHp,
          playerMaxHp,
          playerXp: playerProgression.xp,
          playerNextXp: playerProgression.nextLevelXp,
          defeatedCount,
          basicCooldownPct: Math.max(
            0,
            Math.min(1, (basicCooldownUntilMs - nowMs) / basicMove.cooldownMs),
          ),
          specialCooldownPct: Math.max(
            0,
            Math.min(1, (specialCooldownUntilMs - nowMs) / specialMove.cooldownMs),
          ),
          target: activeTarget
            ? {
                instanceId: activeTarget.instanceId,
                displayName: activeTarget.displayName,
                level: activeTarget.level,
                hp: activeTarget.hp,
                maxHp: activeTarget.maxHp,
              }
            : null,
          paused: this.paused(),
          enemyBars,
          combatFeedback: floatingFeedback.map(({ id, text, kind, screenX, screenY }) => ({
            id,
            text,
            kind,
            screenX,
            screenY,
          })),
          combatInspector: lastCombatInspector,
        });
      }

      if (nowMs - lastSaveMs >= 3000) {
        lastSaveMs = nowMs;
        try {
          localStorage.setItem(
            SAVE_3D_STORAGE_KEY,
            JSON.stringify({
              schemaVersion: '3.0.0',
              regionId,
              species: starter.pmdId,
              x: Math.round(px),
              y: Math.round(py),
              level: playerProgression.level,
              xp: playerProgression.xp,
              defeatedCount,
              openedChests: Array.from(openedChests),
              discoveredPois: Array.from(discoveredPois),
            }),
          );
        } catch {
          // ignore storage quota errors
        }
      }
    };

    rafId = requestAnimationFrame(loop);

    this.activeCleanup = () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      impactRingGeo.dispose();
      camCtrl.dispose();
      playerRig.dispose();
      wildRigs.forEach((r) => r.dispose());
      world3d.dispose();
      vfx3d.dispose();
      projectileMeshes.forEach((g) => disposeProjectileGroup3D(g));
      projectileMeshes.clear();
      rapierWorld.dispose();
      renderer.dispose();
      unloadUnusedPokemonGlbs(30000);
      container.innerHTML = '';
    };
  }
}
