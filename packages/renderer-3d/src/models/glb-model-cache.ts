import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import {
  type AnimationState3D,
  type PokemonRigInstance3D,
  createPokemonRig3D,
} from './pokemon-rig-factory';
import {
  type ClipResolutionKind,
  type PokemonModelProfile3D,
  type SemanticAnimState3D,
  resolvePokemonModelProfile3D,
  resolveSemanticAnimationMap,
  resolveSemanticSockets,
} from './pokemon-model-profile';
import { captureBindPoseRootOffsets } from './locomotion-sync';
import type { AnatomicalProfile3D, PostureState3D } from './pokemon-anatomy.model';
import { resolveAnatomicalProfile3D, resolvePostureForState } from './pokemon-anatomy.registry';

interface CachedGlbEntry {
  readonly key: string;
  readonly gltf: GLTF;
  refs: number;
  lastUsedMs: number;
}

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/assets/draco/');

const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);
const cache = new Map<string, CachedGlbEntry>();
const pendingLoads = new Map<string, Promise<GLTF | null>>();

export async function preloadPokemonGlb(
  speciesId: number,
  form: 'regular' | 'shiny' = 'regular',
): Promise<GLTF | null> {
  const key = `${form}:${speciesId}`;
  const existing = cache.get(key);
  if (existing) {
    existing.lastUsedMs = performance.now();
    return existing.gltf;
  }
  const inflight = pendingLoads.get(key);
  if (inflight) return inflight;

  const url = `/assets/3d/pokemon/${form}/${speciesId}.glb`;
  const promise = loader
    .loadAsync(url)
    .then((gltf) => {
      cache.set(key, { key, gltf, refs: 0, lastUsedMs: performance.now() });
      pendingLoads.delete(key);
      return gltf;
    })
    .catch(() => {
      pendingLoads.delete(key);
      return null;
    });

  pendingLoads.set(key, promise);
  return promise;
}

export function unloadUnusedPokemonGlbs(maxIdleMs = 60000): number {
  const now = performance.now();
  let removed = 0;
  for (const [key, entry] of cache.entries()) {
    if (entry.refs <= 0 && now - entry.lastUsedMs > maxIdleMs) {
      entry.gltf.scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      cache.delete(key);
      removed += 1;
    }
  }
  return removed;
}

export function getGlbCacheStats(): { cachedModels: number; keys: string[] } {
  return { cachedModels: cache.size, keys: Array.from(cache.keys()) };
}

export async function instantiatePokemonModel3D(
  speciesId: number,
  pmdId: string,
  options: { form?: 'regular' | 'shiny'; targetHeight?: number; elevationY?: number } = {},
): Promise<
  PokemonRigInstance3D & {
    readonly isExternalGlb: boolean;
    readonly clipNames: string[];
    readonly profile: PokemonModelProfile3D;
    readonly anatomyProfile: AnatomicalProfile3D;
    readonly currentPosture: PostureState3D;
    readonly boneMatches: Record<string, string | null>;
    readonly clipResolutions: Record<SemanticAnimState3D, ClipResolutionKind>;
  }
> {
  const profile = resolvePokemonModelProfile3D(speciesId);
  const anatomyProfile = resolveAnatomicalProfile3D(speciesId);
  const form = options.form ?? 'regular';
  const targetHeight = options.targetHeight ?? profile.targetHeight;
  const elevationY = options.elevationY ?? profile.baseElevationY;

  let gltf = await preloadPokemonGlb(speciesId, form);
  if (!gltf && form !== 'regular') {
    gltf = await preloadPokemonGlb(speciesId, 'regular');
  }

  if (!gltf) {
    const fallback = createPokemonRig3D(pmdId);
    const emptyRes = resolveSemanticAnimationMap([]);
    const clipResolutions = Object.fromEntries(
      Object.entries(emptyRes).map(([k, v]) => [k, v.resolution]),
    ) as Record<SemanticAnimState3D, ClipResolutionKind>;
    return Object.assign(fallback, {
      isExternalGlb: false,
      clipNames: [],
      profile,
      anatomyProfile,
      currentPosture: anatomyProfile.defaultPosture,
      boneMatches: { mouth: null, bulb: null, tail: null, body: null },
      clipResolutions,
    });
  }

  const cacheKey = `${form}:${speciesId}`;
  const cacheEntry = cache.get(cacheKey) ?? cache.get(`regular:${speciesId}`);
  if (cacheEntry) {
    cacheEntry.refs += 1;
    cacheEntry.lastUsedMs = performance.now();
  }

  const root = new THREE.Group();
  root.name = `pokemon-glb-${pmdId}`;

  const shadowGeo = new THREE.CircleGeometry(0.42, 18);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x05090e,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.y = 0.02;
  root.add(shadow);

  const visualPivot = new THREE.Group();
  visualPivot.position.y = elevationY;
  root.add(visualPivot);

  const cloned = SkeletonUtils.clone(gltf.scene);
  captureBindPoseRootOffsets(cloned);
  cloned.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.frustumCulled = false;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial && m.map) {
          m.map.colorSpace = THREE.SRGBColorSpace;
        }
      }
    }
  });

  const mixer = new THREE.AnimationMixer(cloned);
  const clips = gltf.animations ?? [];
  const semMap = resolveSemanticAnimationMap(clips);
  const clipResolutions = Object.fromEntries(
    Object.entries(semMap).map(([k, v]) => [k, v.resolution]),
  ) as Record<SemanticAnimState3D, ClipResolutionKind>;

  const resolvedActions: Partial<Record<AnimationState3D, THREE.AnimationAction>> = {};
  const mapState = (state: AnimationState3D): SemanticAnimState3D =>
    state === 'attack' ? 'physical_attack' : state;

  for (const state of ['idle', 'walk', 'attack', 'hurt', 'faint'] as const) {
    const entry =
      state === 'attack'
        ? semMap.physical_attack.clip
          ? semMap.physical_attack
          : semMap.special_attack
        : semMap[mapState(state)];
    if (entry.clip) {
      const act = mixer.clipAction(entry.clip);
      if (state === 'attack' || state === 'hurt' || state === 'faint') {
        act.setLoop(THREE.LoopOnce, 1);
      }
      if (state === 'faint') act.clampWhenFinished = true;
      resolvedActions[state] = act;
    }
  }
  resolvedActions.idle?.play();
  if (resolvedActions.idle) {
    mixer.update(0.016);
  }
  const orientationGroup = new THREE.Group();
  orientationGroup.rotation.set(
    anatomyProfile.pitchCorrectionRad,
    anatomyProfile.yawCorrectionRad,
    0,
  );
  orientationGroup.add(cloned);
  orientationGroup.updateMatrixWorld(true);

  // Normalize scale and ground contact (box.min.y === 0) after orientation & skeleton pose evaluation
  const rawBox = new THREE.Box3().setFromObject(orientationGroup);
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
  const normScale = Number.isFinite(maxDim) && maxDim > 0.001 ? targetHeight / maxDim : 1;
  orientationGroup.scale.setScalar(normScale);
  orientationGroup.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(orientationGroup);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  if (Number.isFinite(center.x) && Number.isFinite(scaledBox.min.y)) {
    orientationGroup.position.x -= center.x;
    orientationGroup.position.z -= center.z;
    orientationGroup.position.y -= scaledBox.min.y;
  }
  visualPivot.add(orientationGroup);

  const { sockets, boneMatches } = resolveSemanticSockets(
    orientationGroup,
    visualPivot,
    targetHeight,
  );
  const { mouth, bulb, tail, body } = sockets;

  let currentState: AnimationState3D = 'idle';
  let currentPosture: PostureState3D = anatomyProfile.defaultPosture;
  let procPhase = 0;

  const instance: PokemonRigInstance3D & {
    readonly isExternalGlb: boolean;
    readonly clipNames: string[];
    readonly profile: PokemonModelProfile3D;
    readonly anatomyProfile: AnatomicalProfile3D;
    readonly currentPosture: PostureState3D;
    readonly boneMatches: Record<string, string | null>;
    readonly clipResolutions: Record<SemanticAnimState3D, ClipResolutionKind>;
  } = {
    root,
    visualPivot,
    shadow,
    mixer,
    actions: resolvedActions as Record<AnimationState3D, THREE.AnimationAction>,
    attachments: { mouth, bulb, tail, body },
    isExternalGlb: true,
    clipNames: clips.map((c) => c.name),
    profile,
    anatomyProfile,
    get currentPosture() {
      return currentPosture;
    },
    boneMatches,
    clipResolutions,
    get currentState() {
      return currentState;
    },
    set currentState(val: AnimationState3D) {
      currentState = val;
    },
    playState(next: AnimationState3D) {
      if (currentState === next) return;
      const prevAct = resolvedActions[currentState];
      const nextAct = resolvedActions[next];
      if (nextAct && nextAct !== prevAct) {
        nextAct.reset().play();
        if (prevAct) prevAct.crossFadeTo(nextAct, 0.12, false);
      }
      currentState = next;
      currentPosture = resolvePostureForState(anatomyProfile, next);
    },
    update(dtSec: number) {
      const hasRealActionForState = Boolean(resolvedActions[currentState]);
      if (hasRealActionForState) {
        mixer.update(dtSec);
      } else {
        // Anatomically-constrained procedural motion for static GLBs lacking embedded animation clips
        const speed = currentState === 'walk' ? 10.5 : currentState === 'attack' ? 15 : 2.8;
        procPhase += dtSec * speed;
        const isHover =
          anatomyProfile.groundContact === 'floating_offset' ||
          anatomyProfile.anatomyClass === 'flying' ||
          anatomyProfile.anatomyClass === 'hovering';
        const amp =
          currentState === 'faint'
            ? 0
            : currentState === 'walk'
              ? 0.055
              : currentState === 'attack'
                ? 0.09
                : isHover
                  ? 0.045
                  : 0.015;
        visualPivot.position.y = elevationY + Math.abs(Math.sin(procPhase)) * amp;
        const maxTilt = anatomyProfile.maxTiltRad;
        if (currentState === 'walk') {
          visualPivot.rotation.z = Math.sin(procPhase) * Math.min(0.055, maxTilt * 0.35);
          visualPivot.rotation.x = Math.min(maxTilt, anatomyProfile.runForwardLeanRad * 0.45);
        } else if (currentState === 'attack') {
          visualPivot.rotation.z = 0;
          visualPivot.rotation.x = Math.min(maxTilt, 0.14);
        } else {
          visualPivot.rotation.z = 0;
          visualPivot.rotation.x = 0;
        }
      }
    },
    dispose() {
      mixer.stopAllAction();
      shadowGeo.dispose();
      shadowMat.dispose();
      if (cacheEntry) {
        cacheEntry.refs = Math.max(0, cacheEntry.refs - 1);
        cacheEntry.lastUsedMs = performance.now();
      }
    },
  };

  return instance;
}
