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
import Phaser from 'phaser';
import { type Direction8 } from '@pokemotion/contracts';
import { parseAnimDataXml, resolveAnimationWithFallback } from '@pokemotion/asset-engine';
import {
  type ActiveProjectile,
  applyMoveHit,
  createProjectile,
  resolveMoveVfx,
  selectNearestValidTarget,
  stepProjectile,
} from '@pokemotion/battle-engine';
import {
  type AimMode,
  type CanopyOccluder,
  type ObstacleBox,
  type ProgressionState,
  type WildPokemonInstance,
  computeDeterministicDepth,
  createAttackDirectionSnapshot,
  evaluateCanopyOcclusion,
  grantExperience,
  resolveGroundAnchor,
  resolveSpeciesMovementDomain,
  spawnWildEcosystem,
  stepWildPokemonAi,
} from '@pokemotion/game-domain';
import {
  AnimationPriorityController,
  FixedStepExplorerSimulation,
  PMD_DIRECTION_ROW,
} from '@pokemotion/game-engine';
import { InputRouter, KeyboardInputAdapter } from '@pokemotion/input-engine';
import { computeLevelStats, findMoveById } from '@pokemotion/pokemon-domain';
import {
  REGION_CATALOG,
  type RegionMapId,
  computeCardinalMask4,
  createRegionMap,
  getSemanticTerrainForTile,
  resolveBiomeAtmosphere,
} from '@pokemotion/world-engine';
import { AudioMixerService } from '../../core/audio/audio-mixer.service';
import { CalibrationService } from '../../core/calibration/calibration.service';
import { AdventureStateService } from '../../core/progression/adventure-state.service';
import { GameSessionService } from '../../core/session/game-session.service';
import { SettingsService } from '../../core/settings/settings.service';
import { VisionRuntimeService } from '../../core/vision/vision-runtime.service';
import { type ExplorationHudState } from './phaser-host.model';

const LOGICAL_WIDTH = 800;
const LOGICAL_HEIGHT = 450;
const WORLD_TEXTURE_KEY = 'environment.pixelhole.overworld.v2';
const VFX_TEXTURE_KEY = 'vfx.original.combat.v2';

@Component({
  selector: 'pm-phaser-host',
  templateUrl: './phaser-host.component.html',
  styleUrl: './phaser-host.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhaserHostComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly session = inject(GameSessionService);
  private readonly settingsService = inject(SettingsService);
  private readonly calibrationService = inject(CalibrationService);
  private readonly visionRuntime = inject(VisionRuntimeService);
  private readonly audio = inject(AudioMixerService);
  private readonly adventure = inject(AdventureStateService);
  private readonly hostRef = viewChild.required<ElementRef<HTMLDivElement>>('phaserContainer');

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
      void this.bootPhaserRegion(this.regionId());
    });
    effect(() => {
      const nextRegion = this.regionId();
      if (viewReady) {
        void this.bootPhaserRegion(nextRegion);
      }
    });
    this.destroyRef.onDestroy(() => {
      this.activeCleanup?.();
      this.activeCleanup = null;
    });
  }

  private async bootPhaserRegion(regionId: RegionMapId): Promise<void> {
    const seq = ++this.bootSeq;
    this.activeCleanup?.();
    this.activeCleanup = null;

    const container = this.hostRef().nativeElement;
    const starter = this.session.state().selectedStarter;
    const map = createRegionMap(regionId, this.session.state().seed);
    const regionMeta = REGION_CATALOG.find((r) => r.id === regionId) ?? REGION_CATALOG[1]!;
    const worldWidth = map.widthTiles * map.tileSize;
    const worldHeight = map.heightTiles * map.tileSize;

    const obstacles: ObstacleBox[] = [];
    for (let gy = 0; gy < map.heightTiles; gy++) {
      for (let gx = 0; gx < map.widthTiles; gx++) {
        if (map.solidGrid[gy]?.[gx]) {
          obstacles.push({
            x: gx * map.tileSize,
            y: gy * map.tileSize,
            width: map.tileSize,
            height: map.tileSize,
          });
        }
      }
    }

    const startX = map.spawn.x * map.tileSize + 16;
    const startY = map.spawn.y * map.tileSize + 16;

    const keyboard = new KeyboardInputAdapter();
    const inputRouter = new InputRouter();
    const animCtrl = new AnimationPriorityController();
    const simulation = new FixedStepExplorerSimulation(
      {
        x: startX,
        y: startY,
        facing: 's',
        speedPxPerSec: starter.balancedStats.speedPxPerSec,
        tick: 0,
      },
      { width: worldWidth, height: worldHeight, margin: 16 },
      obstacles,
    );

    const isSafeZone = regionId === 'vila-inicial' || regionMeta.category === 'interior';
    const spawnBiomes: ('forest' | 'clearing' | 'riverbank' | 'cave' | 'night')[] =
      regionId === 'deserto-dourado' || regionId === 'vale-nevado'
        ? ['clearing', 'cave']
        : regionId === 'cratera-vulcanica' || regionMeta.category === 'dungeon'
          ? ['cave', 'night']
          : ['forest', 'clearing', 'riverbank'];
    let wilds: WildPokemonInstance[] = isSafeZone
      ? []
      : spawnWildEcosystem(this.session.state().seed, map, spawnBiomes, 8, startX, startY, 128);

    let playerProgression: ProgressionState = { level: 1, xp: 0, nextLevelXp: 80 };
    let playerHp = starter.balancedStats.hp;
    let playerMaxHp = starter.balancedStats.hp;
    let playerInvulnUntilMs = 0;
    let basicCooldownUntilMs = 0;
    let specialCooldownUntilMs = 0;
    let dodgeCooldownUntilMs = 0;
    let selectedTargetId: string | null = null;
    let defeatedCount = 0;
    let attackSeq = 0;
    let projectiles: ActiveProjectile[] = [];

    const basicMove = findMoveById(starter.moves[0] ?? 'tackle')!;
    const specialMove = findMoveById(starter.moves[1] ?? 'vine_whip')!;

    const uniqueSpecies = Array.from(new Set([starter.pmdId, ...wilds.map((w) => w.pmdId)]));
    const frameSizeMap = new Map<string, { w: number; h: number }>();

    await Promise.all(
      uniqueSpecies.map(async (pmdId) => {
        try {
          const xmlRes = await fetch(`/assets/sprites/spritecollab/${pmdId}/AnimData.xml`);
          if (!xmlRes.ok) return;
          const parsed = parseAnimDataXml(await xmlRes.text());
          const idleMeta = resolveAnimationWithFallback(parsed, 'Idle').entry;
          const walkMeta = resolveAnimationWithFallback(parsed, 'Walk').entry;
          if (idleMeta)
            frameSizeMap.set(`${pmdId}-idle`, { w: idleMeta.frameWidth, h: idleMeta.frameHeight });
          if (walkMeta)
            frameSizeMap.set(`${pmdId}-walk`, { w: walkMeta.frameWidth, h: walkMeta.frameHeight });
        } catch {
          // Fallback to 32x32
        }
      }),
    );
    if (seq !== this.bootSeq) return;

    let debugEnabled = false;
    let debugGraphics: Phaser.GameObjects.Graphics | null = null;
    let anchorDebugGraphics: Phaser.GameObjects.Graphics | null = null;
    const isRef25d = regionId === 'floresta-verdejante-25d-ref';
    const occluders: CanopyOccluder[] = [];
    const occluderSprites = new Map<string, Phaser.GameObjects.Image>();
    let activeOccluded = new Set<string>();
    const chestSprites = new Map<string, Phaser.GameObjects.Image>();
    const openedChests = new Set<string>();
    const onRegionPortal = (targetId: RegionMapId) => this.regionChange.emit(targetId);
    const onChestReward = (xp: number) => this.adventure.grantPokemonXp(xp);

    const isPaused = () => this.paused();
    const getSettings = () => this.settingsService.settings();
    const getCalibration = () => this.calibrationService.profile();
    const getVisionIntent = () => this.visionRuntime.getLatestVisionIntent();
    const emitHud = (state: ExplorationHudState) => this.hudChanged.emit(state);
    const emitPause = () => this.pauseRequested.emit();
    const playSfx = (freq: number, ms: number) => this.audio.playSfxTone(freq, ms);
    const recordCombatImpact = (moveId: string, xp: number) => {
      this.adventure.recordValidMoveHit(moveId);
      if (xp > 0) this.adventure.grantPokemonXp(xp);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Escape' && !event.repeat) {
        emitPause();
        keyboard.clear();
        return;
      }
      if (event.code === 'Tab') {
        event.preventDefault();
      }
      if (event.code === 'F3' && !event.repeat) {
        debugEnabled = !debugEnabled;
        debugGraphics?.setVisible(debugEnabled);
        anchorDebugGraphics?.setVisible(debugEnabled);
        return;
      }
      keyboard.setKey(event.code, true);
    };
    const onKeyUp = (event: KeyboardEvent) => keyboard.setKey(event.code, false);
    const onBlur = () => keyboard.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    let playerSprite: Phaser.GameObjects.Sprite | null = null;
    let playerShadow: Phaser.GameObjects.Ellipse | null = null;
    let targetRing: Phaser.GameObjects.Arc | null = null;
    const wildVisuals = new Map<
      string,
      {
        sprite: Phaser.GameObjects.Sprite;
        shadow: Phaser.GameObjects.Ellipse;
        elevationPx: number;
        hpBg: Phaser.GameObjects.Rectangle;
        hpFill: Phaser.GameObjects.Rectangle;
        prepRing: Phaser.GameObjects.Arc;
      }
    >();
    const projectileSprites = new Map<string, Phaser.GameObjects.Image>();
    const waterSprites: Phaser.GameObjects.Image[] = [];
    let waterFrame = 4;
    let lastWaterSwapMs = 0;
    let currentAnimKey = '';
    let lastHudEmitMs = 0;
    const renderedTiles = map.widthTiles * map.heightTiles;
    let lastMoveId = 'none';
    let lastVfxId = 'none';
    let fallbackCount = 0;
    let activeVfxCount = 0;
    let pixelHoleActive = false;
    let mouseWorldX: number | undefined;
    let mouseWorldY: number | undefined;
    let activeAimMode: AimMode = 'facing';
    let aimReticle: Phaser.GameObjects.Arc | null = null;
    const playerAnchor = resolveGroundAnchor(
      startX,
      startY,
      resolveSpeciesMovementDomain(starter.pmdId),
      1,
      starter.pmdId,
    );

    class FlorestaEcosystemScene extends Phaser.Scene {
      constructor() {
        super('FlorestaEcosystemScene');
      }

      preload(): void {
        this.load.json(
          'env-manifest',
          '/assets/environment/manifests/environment-atlas.manifest.json',
        );
        this.load.spritesheet(
          WORLD_TEXTURE_KEY,
          '/assets/environment/atlases/overworld-pmd-v2.png',
          {
            frameWidth: 16,
            frameHeight: 16,
          },
        );
        this.load.spritesheet(VFX_TEXTURE_KEY, '/assets/vfx/atlases/vfx-pmd-v2.png', {
          frameWidth: 32,
          frameHeight: 32,
        });

        for (const pmdId of uniqueSpecies) {
          const idleSize = frameSizeMap.get(`${pmdId}-idle`) ?? { w: 32, h: 32 };
          const walkSize = frameSizeMap.get(`${pmdId}-walk`) ?? { w: 32, h: 32 };
          this.load.spritesheet(
            `sp-${pmdId}-idle`,
            `/assets/sprites/spritecollab/${pmdId}/Idle-Anim.png`,
            { frameWidth: idleSize.w, frameHeight: idleSize.h },
          );
          this.load.spritesheet(
            `sp-${pmdId}-walk`,
            `/assets/sprites/spritecollab/${pmdId}/Walk-Anim.png`,
            { frameWidth: walkSize.w, frameHeight: walkSize.h },
          );
        }
      }

      create(): void {
        const envManifest = this.cache.json.get('env-manifest') as
          { pixelHoleLocalDetected?: boolean } | undefined;
        pixelHoleActive = Boolean(envManifest?.pixelHoleLocalDetected);

        this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
        this.cameras.main.setZoom(getSettings().cameraZoom);

        const baseGroundSemantic = getSemanticTerrainForTile(regionMeta.baseGround);
        const drawBaseGround = (gx: number, gy: number, wx: number, wy: number) => {
          const frame =
            regionMeta.baseGround === 'grass'
              ? (gx * 7 + gy * 13) % 4
              : baseGroundSemantic.frameIndex;
          this.add.image(wx, wy, WORLD_TEXTURE_KEY, frame).setScale(2).setDepth(0);
        };

        for (let gy = 0; gy < map.heightTiles; gy++) {
          for (let gx = 0; gx < map.widthTiles; gx++) {
            const kind = map.tiles[gy]?.[gx] ?? 'grass';
            const wx = gx * map.tileSize + 16;
            const wy = gy * map.tileSize + 16;

            if (kind === 'water') {
              const wTile = this.add.image(wx, wy, WORLD_TEXTURE_KEY, 48).setScale(2);
              wTile.setDepth(1);
              waterSprites.push(wTile);
              const waterMask = computeCardinalMask4(
                map.tiles,
                gx,
                gy,
                (t) => t === 'water' || t === 'bridge',
                true,
              );
              if (waterMask !== 15) {
                this.add
                  .image(wx, wy, WORLD_TEXTURE_KEY, 32 + waterMask)
                  .setScale(2)
                  .setDepth(1.5);
              }
            } else if (kind === 'bridge') {
              const wTile = this.add.image(wx, wy, WORLD_TEXTURE_KEY, 48).setScale(2);
              wTile.setDepth(1);
              waterSprites.push(wTile);
              this.add.image(wx, wy, WORLD_TEXTURE_KEY, 52).setScale(2).setDepth(2);
            } else if (kind === 'path') {
              const pathMask = computeCardinalMask4(
                map.tiles,
                gx,
                gy,
                (t) => t === 'path' || t === 'bridge',
                false,
              );
              this.add
                .image(wx, wy, WORLD_TEXTURE_KEY, 16 + pathMask)
                .setScale(2)
                .setDepth(2);
            } else if (kind === 'rock') {
              drawBaseGround(gx, gy, wx, wy);
              this.add
                .image(wx, wy, WORLD_TEXTURE_KEY, 14 + ((gx + gy) % 2))
                .setScale(2)
                .setDepth(wy + 12);
            } else if (kind === 'log') {
              drawBaseGround(gx, gy, wx, wy);
              this.add
                .image(wx, wy, WORLD_TEXTURE_KEY, 12)
                .setScale(2)
                .setDepth(wy + 8);
            } else if (kind === 'tree') {
              drawBaseGround(gx, gy, wx, wy);
              if (pixelHoleActive) {
                const treeFrame = 61 + ((gx + gy) % 3);
                this.add.ellipse(wx, wy + 8, 24, 10, 0x05090e, 0.35).setDepth(wy - 1);
                const treeImg = this.add
                  .image(wx, wy - 6, WORLD_TEXTURE_KEY, treeFrame)
                  .setScale(isRef25d ? 2 : 2.5)
                  .setDepth(wy + 32);
                const treeOccId = `tree-${gx}-${gy}`;
                occluders.push({
                  id: treeOccId,
                  baseX: wx,
                  baseY: wy + 8,
                  halfWidth: 22,
                  topHeight: 40,
                });
                occluderSprites.set(treeOccId, treeImg);
              } else {
                this.add.image(wx, wy, WORLD_TEXTURE_KEY, 56).setScale(2).setDepth(wy);
                this.add
                  .image(wx - 8, wy - 28, WORLD_TEXTURE_KEY, 57)
                  .setScale(2)
                  .setDepth(wy + 48);
                this.add
                  .image(wx + 8, wy - 28, WORLD_TEXTURE_KEY, 58)
                  .setScale(2)
                  .setDepth(wy + 48);
                this.add
                  .image(wx - 8, wy - 12, WORLD_TEXTURE_KEY, 59)
                  .setScale(2)
                  .setDepth(wy + 48);
                this.add
                  .image(wx + 8, wy - 12, WORLD_TEXTURE_KEY, 60)
                  .setScale(2)
                  .setDepth(wy + 48);
              }
            } else if (kind === 'flowers') {
              this.add
                .image(wx, wy, WORLD_TEXTURE_KEY, 6 + ((gx + gy) % 2))
                .setScale(2)
                .setDepth(0.5);
            } else if (kind === 'tall_grass') {
              this.add
                .image(wx, wy, WORLD_TEXTURE_KEY, 4 + ((gx + gy) % 2))
                .setScale(2)
                .setDepth(0.5);
            } else if (kind === 'grass') {
              const grassFrame = (gx * 7 + gy * 13) % 4;
              this.add.image(wx, wy, WORLD_TEXTURE_KEY, grassFrame).setScale(2).setDepth(0);
            } else {
              const semantic = getSemanticTerrainForTile(kind);
              if (semantic.overlayOnGround) {
                drawBaseGround(gx, gy, wx, wy);
                if (isRef25d) {
                  this.add.ellipse(wx, wy + 10, 22, 8, 0x05090e, 0.32).setDepth(wy - 1);
                }
              }
              const obj = this.add
                .image(wx, wy, WORLD_TEXTURE_KEY, semantic.frameIndex)
                .setScale(2)
                .setDepth(semantic.overlayOnGround ? wy + 12 : 0.5);
              if (kind === 'chest') {
                chestSprites.set(`${gx},${gy}`, obj);
              }
              if (kind === 'ruin_pillar') {
                const pId = `pillar-${gx}-${gy}`;
                occluders.push({
                  id: pId,
                  baseX: wx,
                  baseY: wy + 10,
                  halfWidth: 18,
                  topHeight: 32,
                });
                occluderSprites.set(pId, obj);
              }
            }
          }
        }

        const atmosphere = resolveBiomeAtmosphere(regionId, 'medium', getSettings().reducedMotion);
        if (atmosphere.ambientAlpha > 0) {
          this.add
            .rectangle(
              worldWidth / 2,
              worldHeight / 2,
              worldWidth,
              worldHeight,
              atmosphere.ambientTintHex,
              atmosphere.ambientAlpha,
            )
            .setDepth(8500);
        }

        debugGraphics = this.add.graphics();
        debugGraphics.lineStyle(1, 0xef4444, 0.85);
        for (const box of obstacles) {
          debugGraphics.strokeRect(box.x, box.y, box.width, box.height);
        }
        debugGraphics.setVisible(debugEnabled);
        debugGraphics.setDepth(9999);
        anchorDebugGraphics = this.add.graphics();
        anchorDebugGraphics.setVisible(debugEnabled);
        anchorDebugGraphics.setDepth(10000);

        for (let row = 0; row < 24; row++) {
          const key = `vfx-row-${row}`;
          if (!this.anims.exists(key)) {
            this.anims.create({
              key,
              frames: this.anims.generateFrameNumbers(VFX_TEXTURE_KEY, {
                start: row * 6,
                end: row * 6 + 5,
              }),
              frameRate: 18,
              repeat: 0,
            });
          }
        }

        for (const pmdId of uniqueSpecies) {
          this.registerDirectionalAnims(pmdId, 'idle', `sp-${pmdId}-idle`, 6);
          this.registerDirectionalAnims(pmdId, 'walk', `sp-${pmdId}-walk`, 10);
        }

        targetRing = this.add.circle(startX, startY, 18);
        targetRing.setStrokeStyle(2, 0xd4a84f, 0.9);
        targetRing.setFillStyle(0xd4a84f, 0.12);
        targetRing.setVisible(false);

        aimReticle = this.add.circle(startX, startY, 6);
        aimReticle.setStrokeStyle(1.5, 0x38bdf8, 0.9);
        aimReticle.setVisible(false);
        aimReticle.setDepth(9998);

        this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
          const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          mouseWorldX = wp.x;
          mouseWorldY = wp.y;
          activeAimMode = 'mouse';
          aimReticle?.setPosition(wp.x, wp.y).setVisible(true);
        });

        playerShadow = this.add.ellipse(
          startX,
          startY + 1,
          playerAnchor.shadowWidth,
          playerAnchor.shadowHeight,
          0x05090e,
          0.45,
        );
        playerSprite = this.add.sprite(startX, startY, `sp-${starter.pmdId}-idle`, 0);
        playerSprite.setOrigin(playerAnchor.originX, playerAnchor.originY);
        playerSprite.play(`${starter.pmdId}-idle-s`);
        currentAnimKey = `${starter.pmdId}-idle-s`;

        for (const w of wilds) {
          const wDomain = resolveSpeciesMovementDomain(w.pmdId);
          const wAnchor = resolveGroundAnchor(w.x, w.y, wDomain, 1, w.pmdId);
          const shadow = this.add.ellipse(
            w.x,
            w.y,
            wAnchor.shadowWidth,
            wAnchor.shadowHeight,
            0x05090e,
            0.4,
          );
          const sprite = this.add.sprite(w.x, w.y - wAnchor.elevationPx, `sp-${w.pmdId}-idle`, 0);
          sprite.setOrigin(wAnchor.originX, wAnchor.originY);
          sprite.play(`${w.pmdId}-idle-s`);
          const hpBg = this.add.rectangle(w.x, w.y - 26, 28, 4, 0x0f1722, 0.9);
          const hpFill = this.add.rectangle(w.x, w.y - 26, 28, 4, 0x22c55e, 1);
          const prepRing = this.add.circle(w.x, w.y, 22);
          prepRing.setStrokeStyle(2, 0xef4444, 0.9);
          prepRing.setVisible(false);
          wildVisuals.set(w.instanceId, {
            sprite,
            shadow,
            elevationPx: wAnchor.elevationPx,
            hpBg,
            hpFill,
            prepRing,
          });
        }

        this.cameras.main.startFollow(playerSprite, true, 0.16, 0.16);
      }

      override update(time: number, delta: number): void {
        if (time - lastWaterSwapMs >= 260) {
          lastWaterSwapMs = time;
          waterFrame = waterFrame < 48 || waterFrame >= 51 ? 48 : waterFrame + 1;
          for (const w of waterSprites) w.setFrame(waterFrame);
        }

        const settings = getSettings();
        if (this.cameras.main.zoom !== settings.cameraZoom) {
          this.cameras.main.setZoom(settings.cameraZoom);
        }

        if (isPaused()) return;

        let lastSource = 'neutral' as ExplorationHudState['activeSource'];
        const capturedActions = {
          attack: false,
          special: false,
          dash: false,
          targetNext: false,
          interact: false,
        };

        const result = simulation.advance(delta, (tick) => {
          const kbIntent = keyboard.sample(tick, time);
          const intent = inputRouter.arbitrate({
            mode: settings.preferredInputMode,
            tick,
            nowMs: performance.now(),
            paused: false,
            trackingTtlMs: getCalibration().trackingTimeoutMs,
            keyboardIntent: kbIntent,
            keyboardActive: keyboard.hasActiveInput(),
            visionIntent: getVisionIntent(),
          });
          lastSource = intent.source;
          if (intent.actions.attack) capturedActions.attack = true;
          if (intent.actions.special) capturedActions.special = true;
          if (intent.actions.dash) capturedActions.dash = true;
          if (intent.actions.targetNext) capturedActions.targetNext = true;
          if (intent.actions.interact) capturedActions.interact = true;
          return intent;
        });

        const px = result.current.x;
        const py = result.current.y;
        const nowMs = time;

        if (capturedActions.interact) {
          const playerGx = Math.floor(px / map.tileSize);
          const playerGy = Math.floor(py / map.tileSize);
          let interacted = false;
          for (const portal of map.portals) {
            if (
              Math.abs(portal.tile.x - playerGx) <= 1 &&
              Math.abs(portal.tile.y - playerGy) <= 1
            ) {
              interacted = true;
              onRegionPortal(portal.targetMapId as RegionMapId);
              break;
            }
          }
          if (!interacted) {
            for (let dy = -1; dy <= 1 && !interacted; dy++) {
              for (let dx = -1; dx <= 1 && !interacted; dx++) {
                const tx = playerGx + dx;
                const ty = playerGy + dy;
                const tKind = map.tiles[ty]?.[tx];
                const tKey = `${tx},${ty}`;
                if (tKind === 'chest' && !openedChests.has(tKey)) {
                  openedChests.add(tKey);
                  chestSprites.get(tKey)?.setFrame(105);
                  playerHp = Math.min(playerMaxHp, playerHp + 20);
                  playerProgression = grantExperience(playerProgression, 25);
                  onChestReward(25);
                  this.spawnFloatingText(
                    tx * map.tileSize + 16,
                    ty * map.tileSize,
                    '+25 XP',
                    '#facc15',
                  );
                  playSfx(740, 110);
                  interacted = true;
                } else if (tKind === 'sign') {
                  this.spawnFloatingText(
                    tx * map.tileSize + 16,
                    ty * map.tileSize,
                    regionMeta.namePt,
                    '#38bdf8',
                  );
                  playSfx(520, 60);
                  interacted = true;
                }
              }
            }
          }
        }

        if (capturedActions.targetNext) {
          const alive = wilds.filter((w) => w.hp > 0);
          if (alive.length > 0) {
            const idx = alive.findIndex((w) => w.instanceId === selectedTargetId);
            selectedTargetId = alive[(idx + 1) % alive.length]?.instanceId ?? null;
          }
        }

        const activeTarget = selectNearestValidTarget(px, py, wilds, selectedTargetId, 240);
        selectedTargetId = activeTarget?.instanceId ?? null;

        if (targetRing) {
          if (activeTarget) {
            targetRing.setVisible(true);
            targetRing.setPosition(Math.round(activeTarget.x), Math.round(activeTarget.y));
            targetRing.setDepth(activeTarget.y - 2);
          } else {
            targetRing.setVisible(false);
          }
        }

        if (capturedActions.dash && nowMs >= dodgeCooldownUntilMs) {
          dodgeCooldownUntilMs = nowMs + 900;
          playerInvulnUntilMs = nowMs + 380;
          animCtrl.request('dodge', nowMs, 260);
          playSfx(680, 70);
          this.spawnVfx(px, py, 0);
        }

        if (capturedActions.attack && nowMs >= basicCooldownUntilMs) {
          basicCooldownUntilMs = nowMs + basicMove.cooldownMs;
          animCtrl.request('basic_attack', nowMs, 260);
          playSfx(420, 70);
          this.executePlayerMove(basicMove, px, py, result.current.facing, activeTarget, nowMs);
        }

        if (capturedActions.special && nowMs >= specialCooldownUntilMs) {
          specialCooldownUntilMs = nowMs + specialMove.cooldownMs;
          animCtrl.request('special_attack', nowMs, 320);
          playSfx(560, 100);
          this.executePlayerMove(specialMove, px, py, result.current.facing, activeTarget, nowMs);
        }

        const dtSec = Math.min(0.05, delta / 1000);
        this.stepProjectilesAndHits(dtSec, nowMs);

        wilds = wilds.map((w) => {
          if (w.hp <= 0) {
            if (w.respawnAtMs !== null && nowMs >= w.respawnAtMs) {
              return {
                ...w,
                hp: w.maxHp,
                x: w.homeX,
                y: w.homeY,
                aiState: 'idle',
                combatState: 'idle',
                provoked: false,
                respawnAtMs: null,
              };
            }
            return w;
          }
          const stepped = stepWildPokemonAi(w, px, py, map, dtSec, nowMs);
          if (stepped.triggerEnemyAttack && nowMs >= playerInvulnUntilMs) {
            const enemyMove = findMoveById(w.moves[0] ?? 'tackle') ?? basicMove;
            const hit = applyMoveHit(
              {
                id: w.instanceId,
                level: w.level,
                hp: w.hp,
                maxHp: w.maxHp,
                attack: w.attack,
                spAttack: w.spAttack,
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
              enemyMove,
              nowMs,
              0.5,
              true,
            );
            if (hit.hit) {
              playerHp = hit.defenderHpAfter;
              playerInvulnUntilMs = nowMs + 450;
              this.spawnFloatingText(px, py - 24, `-${hit.damage}`, '#ef4444');
              this.spawnVfx(px, py, resolveMoveVfx(enemyMove.id, enemyMove.type).row);
              playSfx(240, 90);
              if (playerHp <= 0) {
                playerHp = playerMaxHp;
                this.spawnFloatingText(px, py - 40, 'RECOVERED', '#38bdf8');
              }
            }
          }
          return stepped.entity;
        });

        for (const w of wilds) {
          const vis = wildVisuals.get(w.instanceId);
          if (!vis) continue;
          const alive = w.hp > 0;
          vis.sprite.setVisible(alive);
          vis.shadow.setVisible(alive);
          vis.hpBg.setVisible(alive);
          vis.hpFill.setVisible(alive);
          vis.prepRing.setVisible(alive && w.combatState === 'preparing');
          if (!alive) continue;

          const wx = Math.round(w.x);
          const wy = Math.round(w.y);
          vis.sprite.setPosition(wx, wy - vis.elevationPx);
          vis.sprite.setDepth(computeDeterministicDepth(wy, 1, 0));
          vis.shadow.setPosition(wx, wy);
          vis.shadow.setDepth(wy - 1);
          vis.hpBg.setPosition(wx, wy - 28).setDepth(wy + 5);
          const pct = Math.max(0, w.hp / w.maxHp);
          vis.hpFill
            .setPosition(wx - 14 * (1 - pct), wy - 28)
            .setSize(28 * pct, 4)
            .setDepth(wy + 6);
          vis.prepRing.setPosition(wx, wy).setDepth(wy - 1);

          const wAnim = `${w.pmdId}-${w.isMoving ? 'walk' : 'idle'}-${w.facing}`;
          if (vis.sprite.anims.currentAnim?.key !== wAnim && this.anims.exists(wAnim)) {
            vis.sprite.play(wAnim, true);
          }
        }

        const interpX = Math.round(
          result.previous.x + (result.current.x - result.previous.x) * result.interpolationAlpha,
        );
        const interpY = Math.round(
          result.previous.y + (result.current.y - result.previous.y) * result.interpolationAlpha,
        );

        if (playerSprite && playerShadow) {
          playerSprite.setPosition(interpX, interpY - playerAnchor.elevationPx);
          playerSprite.setDepth(computeDeterministicDepth(interpY, 2, 0));
          playerShadow.setPosition(interpX, interpY);
          playerShadow.setDepth(interpY - 1);
          playerSprite.setAlpha(nowMs < playerInvulnUntilMs ? 0.65 : 1);

          const nextOccluded = evaluateCanopyOcclusion(interpX, interpY, occluders, activeOccluded);
          for (const id of activeOccluded) {
            if (!nextOccluded.has(id)) {
              occluderSprites.get(id)?.setAlpha(1);
            }
          }
          for (const id of nextOccluded) {
            occluderSprites.get(id)?.setAlpha(getSettings().reducedMotion ? 0.6 : 0.42);
          }
          activeOccluded = nextOccluded;
          if (anchorDebugGraphics && debugEnabled) {
            anchorDebugGraphics.clear();
            // Cyan crosshair = logical groundAnchor (x, y)
            anchorDebugGraphics.lineStyle(1, 0x22d3ee, 0.95);
            anchorDebugGraphics.lineBetween(interpX - 8, interpY, interpX + 8, interpY);
            anchorDebugGraphics.lineBetween(interpX, interpY - 8, interpX, interpY + 8);
            // Yellow line = sprite bounding box bottom
            const bottomY = playerSprite.getBottomCenter().y ?? interpY;
            anchorDebugGraphics.lineStyle(1, 0xfacc15, 0.95);
            anchorDebugGraphics.lineBetween(interpX - 10, bottomY, interpX + 10, bottomY);
          }

          const animPrefix = result.current.animState === 'walk' ? 'walk' : 'idle';
          animCtrl.request(animPrefix === 'walk' ? 'walk' : 'idle', nowMs);
          const resolvedSemantic = animCtrl.getState();
          const finalPrefix =
            resolvedSemantic === 'basic_attack' || resolvedSemantic === 'special_attack'
              ? 'attack'
              : resolvedSemantic === 'walk'
                ? 'walk'
                : 'idle';
          const desiredKey = `${starter.pmdId}-${finalPrefix}-${result.current.facing}`;
          const fallbackKey = `${starter.pmdId}-${animPrefix}-${result.current.facing}`;
          const keyToPlay = this.anims.exists(desiredKey) ? desiredKey : fallbackKey;
          if (keyToPlay !== currentAnimKey && this.anims.exists(keyToPlay)) {
            playerSprite.play(keyToPlay, true);
            currentAnimKey = keyToPlay;
          }
        }

        if (time - lastHudEmitMs >= 100) {
          lastHudEmitMs = time;
          emitHud({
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
            paused: false,
            assetInspector: {
              worldTextureKey: pixelHoleActive
                ? 'environment.pixelhole.overworld.v2'
                : 'environment.original.overworld.v2',
              worldTextureLoaded: this.textures.exists(WORLD_TEXTURE_KEY),
              worldSourceId: pixelHoleActive
                ? 'pixelhole-overworld-tileset'
                : 'pokemotion-original-env-v2',
              worldLoadState: !this.textures.exists(WORLD_TEXTURE_KEY)
                ? 'MissingAsset'
                : pixelHoleActive
                  ? 'ExternalAssetLoaded'
                  : 'OriginalAssetLoaded',
              vfxTextureKey: VFX_TEXTURE_KEY,
              vfxTextureLoaded: this.textures.exists(VFX_TEXTURE_KEY),
              vfxSourceId: 'pokemotion-original-vfx-v2',
              vfxLoadState: this.textures.exists(VFX_TEXTURE_KEY)
                ? 'OriginalAssetLoaded'
                : 'MissingAsset',
              renderedTiles,
              lastMoveId,
              lastVfxId,
              fallbackCount,
              activeVfxCount,
            },
          });
        }
      }

      private executePlayerMove(
        move: NonNullable<ReturnType<typeof findMoveById>>,
        px: number,
        py: number,
        facing: Direction8,
        target: WildPokemonInstance | null,
        nowMs: number,
      ): void {
        attackSeq += 1;
        const attackId = `atk-${attackSeq}`;
        const preferredMode: AimMode =
          activeAimMode === 'mouse' && mouseWorldX !== undefined
            ? 'mouse'
            : target
              ? 'target'
              : 'facing';
        const snap = createAttackDirectionSnapshot(attackId, move.id, {
          attackerX: px,
          attackerY: py,
          facing,
          preferredMode,
          mouseWorldX,
          mouseWorldY,
          targetId: target?.instanceId,
          targetX: target?.x,
          targetY: target?.y,
        });
        activeAimMode = snap.aimMode;

        const vfxMeta = resolveMoveVfx(move.id, move.type);
        lastMoveId = move.id;
        lastVfxId = vfxMeta.effectId;
        const angle = snap.angleRad;

        if (move.isProjectile) {
          const proj = createProjectile(
            attackId,
            'player',
            true,
            move,
            snap.emissionX,
            snap.emissionY,
            snap.dirX,
            snap.dirY,
          );
          projectiles.push(proj);
          const vfx = this.add.sprite(
            snap.emissionX,
            snap.emissionY,
            VFX_TEXTURE_KEY,
            vfxMeta.row * 6,
          );
          if (vfxMeta.directional) {
            vfx.setRotation(angle);
          }
          const vfxKey = `vfx-row-${vfxMeta.row}`;
          const anim = this.anims.get(vfxKey);
          if (anim && anim.frames.length > 0) {
            vfx.play(vfxKey);
          }
          vfx.setDepth(py + 20);
          projectileSprites.set(attackId, vfx);
          return;
        }

        this.spawnVfx(snap.emissionX, snap.emissionY, vfxMeta.castEffectRow, angle, 0.7);
        this.spawnVfx(
          snap.attackerX + snap.dirX * 26,
          snap.attackerY + snap.dirY * 26,
          vfxMeta.row,
          vfxMeta.directional ? angle : 0,
          1,
        );

        const stats = computeLevelStats(starter.balancedStats, playerProgression.level);
        wilds = wilds.map((w) => {
          if (w.hp <= 0) return w;
          const hit = applyMoveHit(
            {
              id: 'player',
              level: playerProgression.level,
              hp: playerHp,
              maxHp: playerMaxHp,
              attack: stats.attack,
              spAttack: stats.spAttack,
              defense: stats.defense,
              types: starter.types,
              x: px,
              y: py,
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
              invulnerableUntilMs: w.invulnerableUntilMs,
            },
            move,
            nowMs,
            0.45,
          );
          if (!hit.hit) return w;
          this.onEnemyDamaged(w, hit.damage, hit.effectiveness, hit.fainted, hit.xpAwarded, nowMs);
          return {
            ...w,
            hp: hit.defenderHpAfter,
            provoked: true,
            invulnerableUntilMs: nowMs + 180,
            combatState: hit.fainted ? 'fainted' : 'hit',
            respawnAtMs: hit.fainted ? nowMs + 8000 : null,
          };
        });
      }

      private stepProjectilesAndHits(dtSec: number, nowMs: number): void {
        const stats = computeLevelStats(starter.balancedStats, playerProgression.level);
        const remaining: ActiveProjectile[] = [];

        for (const proj of projectiles) {
          const next = stepProjectile(proj, dtSec);
          let consumed = next.remainingRangePx <= 0;

          if (!consumed) {
            for (let i = 0; i < wilds.length; i++) {
              const w = wilds[i]!;
              if (w.hp <= 0 || next.hitIds.includes(w.instanceId)) continue;
              if (Math.hypot(w.x - next.x, w.y - next.y) <= 24) {
                const hit = applyMoveHit(
                  {
                    id: 'player',
                    level: playerProgression.level,
                    hp: playerHp,
                    maxHp: playerMaxHp,
                    attack: stats.attack,
                    spAttack: stats.spAttack,
                    defense: stats.defense,
                    types: starter.types,
                    x: next.x,
                    y: next.y,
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
                    invulnerableUntilMs: w.invulnerableUntilMs,
                  },
                  next.move,
                  nowMs,
                  0.45,
                  true,
                );
                if (hit.hit) {
                  this.onEnemyDamaged(
                    w,
                    hit.damage,
                    hit.effectiveness,
                    hit.fainted,
                    hit.xpAwarded,
                    nowMs,
                  );
                  wilds[i] = {
                    ...w,
                    hp: hit.defenderHpAfter,
                    provoked: true,
                    invulnerableUntilMs: nowMs + 180,
                    combatState: hit.fainted ? 'fainted' : 'hit',
                    respawnAtMs: hit.fainted ? nowMs + 8000 : null,
                  };
                  consumed = true;
                  break;
                }
              }
            }
          }

          const sprite = projectileSprites.get(next.attackId);
          if (consumed) {
            sprite?.destroy();
            projectileSprites.delete(next.attackId);
          } else {
            sprite?.setPosition(Math.round(next.x), Math.round(next.y));
            remaining.push(next);
          }
        }
        projectiles = remaining;
      }

      private onEnemyDamaged(
        w: WildPokemonInstance,
        damage: number,
        effectiveness: number,
        fainted: boolean,
        xpAwarded: number,
        nowMs: number,
      ): void {
        void nowMs;
        const color = effectiveness > 1 ? '#facc15' : effectiveness < 1 ? '#94a3b8' : '#eef4fc';
        const suffix = effectiveness > 1 ? ' SUPER!' : effectiveness < 1 ? ' RES.' : '';
        this.spawnFloatingText(w.x, w.y - 34, `-${damage}${suffix}`, color);
        this.spawnVfx(w.x, w.y, 0);
        const vis = wildVisuals.get(w.instanceId);
        if (vis) {
          vis.sprite.setTint(0xfca5a5);
          this.time.delayedCall(120, () => vis.sprite.clearTint());
        }
        playSfx(320, 65);
        recordCombatImpact(lastMoveId, fainted ? xpAwarded : 0);
        if (fainted) {
          defeatedCount += 1;
          const prevLevel = playerProgression.level;
          playerProgression = grantExperience(playerProgression, xpAwarded);
          if (playerProgression.level > prevLevel) {
            const newStats = computeLevelStats(starter.balancedStats, playerProgression.level);
            playerMaxHp = newStats.hp;
            playerHp = newStats.hp;
            this.spawnFloatingText(w.x, w.y - 52, `LEVEL UP!`, '#4ade80');
            playSfx(740, 140);
          } else {
            this.spawnFloatingText(w.x, w.y - 48, `+${xpAwarded} XP`, '#38bdf8');
          }
        }
      }

      private spawnVfx(x: number, y: number, row: number, rotationRad = 0, scale = 1): void {
        if (!this.textures.exists(VFX_TEXTURE_KEY)) {
          fallbackCount += 1;
        }
        const fx = this.add.sprite(Math.round(x), Math.round(y), VFX_TEXTURE_KEY, row * 6);
        fx.setDepth(y + 30);
        fx.setRotation(rotationRad);
        fx.setScale(scale);
        activeVfxCount += 1;
        const vfxKey = `vfx-row-${row}`;
        const anim = this.anims.get(vfxKey);
        if (anim && anim.frames.length > 0) {
          fx.play(vfxKey);
        } else {
          fallbackCount += 1;
        }
        this.time.delayedCall(320, () => {
          activeVfxCount = Math.max(0, activeVfxCount - 1);
          fx.destroy();
        });
      }

      private spawnFloatingText(x: number, y: number, label: string, color: string): void {
        const txt = this.add.text(Math.round(x), Math.round(y), label, {
          fontFamily: 'monospace',
          fontSize: '12px',
          color,
          stroke: '#08101a',
          strokeThickness: 3,
        });
        txt.setOrigin(0.5);
        txt.setDepth(10000);
        this.tweens.add({
          targets: txt,
          y: y - 18,
          alpha: 0,
          duration: 600,
          onComplete: () => txt.destroy(),
        });
      }

      private registerDirectionalAnims(
        pmdId: string,
        prefix: string,
        sheetKey: string,
        frameRate: number,
      ): void {
        const texture = this.textures.get(sheetKey);
        const totalFrames = Math.max(1, texture.frameTotal - 1);
        const cols = Math.max(1, Math.floor(totalFrames / 8));

        for (const [dir, row] of Object.entries(PMD_DIRECTION_ROW) as [Direction8, number][]) {
          const animKey = `${pmdId}-${prefix}-${dir}`;
          if (this.anims.exists(animKey)) continue;
          const start = Math.min(totalFrames - 1, row * cols);
          const end = Math.min(totalFrames - 1, start + cols - 1);
          this.anims.create({
            key: animKey,
            frames: this.anims.generateFrameNumbers(sheetKey, { start, end }),
            frameRate,
            repeat: -1,
          });
        }
      }
    }

    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: container,
      width: LOGICAL_WIDTH,
      height: LOGICAL_HEIGHT,
      backgroundColor: '#112218',
      pixelArt: true,
      roundPixels: true,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [new FlorestaEcosystemScene()],
      banner: false,
    });

    const canvas = container.querySelector('canvas');
    if (canvas) {
      canvas.classList.add('pm-pixel-canvas');
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            game.scale.refresh();
          })
        : null;
    resizeObserver?.observe(container);

    this.activeCleanup = () => {
      resizeObserver?.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      game.destroy(true);
    };
  }
}
