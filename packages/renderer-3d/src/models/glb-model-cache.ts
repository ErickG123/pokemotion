import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import {
  type AnimationState3D,
  type PokemonRigInstance3D,
  createPokemonRig3D,
} from './pokemon-rig-factory';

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

function resolveClipForState(
  clips: readonly THREE.AnimationClip[],
  state: AnimationState3D,
): THREE.AnimationClip | null {
  if (clips.length === 0) return null;
  const patterns: Record<AnimationState3D, RegExp> = {
    idle: /idle|wait|stand/i,
    walk: /walk|run|move/i,
    attack: /fight|attack|impact|shot|bite/i,
    hurt: /hurt|hit|damage|stun/i,
    faint: /ko|faint|die|down/i,
  };
  return clips.find((c) => patterns[state].test(c.name)) ?? clips[0] ?? null;
}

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
  PokemonRigInstance3D & { readonly isExternalGlb: boolean; readonly clipNames: string[] }
> {
  const form = options.form ?? 'regular';
  const targetHeight = options.targetHeight ?? 0.92;
  const elevationY = options.elevationY ?? 0;

  let gltf = await preloadPokemonGlb(speciesId, form);
  if (!gltf && form !== 'regular') {
    gltf = await preloadPokemonGlb(speciesId, 'regular');
  }

  if (!gltf) {
    const fallback = createPokemonRig3D(pmdId);
    return Object.assign(fallback, { isExternalGlb: false, clipNames: [] });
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
  cloned.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.frustumCulled = false;
    }
  });

  const mixer = new THREE.AnimationMixer(cloned);
  const clips = gltf.animations ?? [];
  const resolvedActions: Partial<Record<AnimationState3D, THREE.AnimationAction>> = {};
  for (const state of ['idle', 'walk', 'attack', 'hurt', 'faint'] as const) {
    const clip = resolveClipForState(clips, state);
    if (clip) {
      const act = mixer.clipAction(clip);
      if (state === 'attack' || state === 'hurt' || state === 'faint') {
        act.setLoop(THREE.LoopOnce, 1);
      }
      if (state === 'faint') act.clampWhenFinished = true;
      resolvedActions[state] = act;
    }
  }
  resolvedActions.idle?.play();
  if (clips.length > 0) {
    mixer.update(0.016);
  }
  cloned.updateMatrixWorld(true);

  // Normalize scale and ground contact (box.min.y === 0) after skeleton pose evaluation
  const rawBox = new THREE.Box3().setFromObject(cloned);
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
  const normScale = Number.isFinite(maxDim) && maxDim > 0.001 ? targetHeight / maxDim : 1;
  cloned.scale.setScalar(normScale);
  cloned.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(cloned);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  if (Number.isFinite(center.x) && Number.isFinite(scaledBox.min.y)) {
    cloned.position.x -= center.x;
    cloned.position.z -= center.z;
    cloned.position.y -= scaledBox.min.y;
  }
  visualPivot.add(cloned);

  const mouth = new THREE.Object3D();
  mouth.position.set(0, targetHeight * 0.55, targetHeight * 0.35);
  visualPivot.add(mouth);
  const bulb = new THREE.Object3D();
  bulb.position.set(0, targetHeight * 0.72, -targetHeight * 0.15);
  visualPivot.add(bulb);
  const tail = new THREE.Object3D();
  tail.position.set(0, targetHeight * 0.25, -targetHeight * 0.4);
  visualPivot.add(tail);
  const body = new THREE.Object3D();
  body.position.set(0, targetHeight * 0.45, 0);
  visualPivot.add(body);

  let currentState: AnimationState3D = 'idle';
  let procPhase = 0;

  const instance: PokemonRigInstance3D & {
    readonly isExternalGlb: boolean;
    readonly clipNames: string[];
  } = {
    root,
    visualPivot,
    shadow,
    mixer,
    actions: resolvedActions as Record<AnimationState3D, THREE.AnimationAction>,
    attachments: { mouth, bulb, tail, body },
    isExternalGlb: true,
    clipNames: clips.map((c) => c.name),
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
    },
    update(dtSec: number) {
      if (clips.length > 0) {
        mixer.update(dtSec);
      } else {
        // Subtle procedural motion for static GLBs lacking embedded animation clips
        procPhase += dtSec * (currentState === 'walk' ? 11 : currentState === 'attack' ? 16 : 3.2);
        const amp = currentState === 'walk' ? 0.06 : currentState === 'attack' ? 0.1 : 0.02;
        visualPivot.position.y = elevationY + Math.abs(Math.sin(procPhase)) * amp;
        visualPivot.rotation.z = currentState === 'walk' ? Math.sin(procPhase) * 0.06 : 0;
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
