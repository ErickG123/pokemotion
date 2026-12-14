import * as THREE from 'three';

export type AnatomyClass = 'quadruped' | 'biped' | 'winged' | 'serpent' | 'aquatic' | 'orb';

export type SemanticAnimState3D =
  | 'idle'
  | 'walk'
  | 'run'
  | 'physical_attack'
  | 'special_attack'
  | 'hurt'
  | 'faint'
  | 'dodge'
  | 'jump'
  | 'fly';

export type ClipResolutionKind = 'real' | 'adapted' | 'procedural';

export interface PokemonModelProfile3D {
  readonly speciesId: number;
  readonly anatomy: AnatomyClass;
  readonly targetHeight: number;
  readonly colliderRadius: number;
  readonly colliderHalfHeight: number;
  readonly canWalk: boolean;
  readonly canFly: boolean;
  readonly canSwim: boolean;
  readonly baseElevationY: number;
  readonly frontAxisSign: 1 | -1;
}

const DEFAULT_PROFILE: Omit<PokemonModelProfile3D, 'speciesId'> = {
  anatomy: 'biped',
  targetHeight: 0.9,
  colliderRadius: 0.36,
  colliderHalfHeight: 0.24,
  canWalk: true,
  canFly: false,
  canSwim: false,
  baseElevationY: 0,
  frontAxisSign: 1,
};

const SPECIES_PROFILES: Readonly<Record<number, Partial<PokemonModelProfile3D>>> = {
  1: { anatomy: 'quadruped', targetHeight: 0.88, colliderRadius: 0.4, colliderHalfHeight: 0.22 },
  2: { anatomy: 'quadruped', targetHeight: 1.15, colliderRadius: 0.46, colliderHalfHeight: 0.28 },
  3: { anatomy: 'quadruped', targetHeight: 1.5, colliderRadius: 0.6, colliderHalfHeight: 0.35 },
  4: { anatomy: 'biped', targetHeight: 0.9, colliderRadius: 0.36, colliderHalfHeight: 0.24 },
  5: { anatomy: 'biped', targetHeight: 1.16, colliderRadius: 0.42, colliderHalfHeight: 0.3 },
  6: {
    anatomy: 'winged',
    targetHeight: 1.55,
    colliderRadius: 0.55,
    colliderHalfHeight: 0.4,
    canFly: true,
    baseElevationY: 0.2,
  },
  7: {
    anatomy: 'biped',
    targetHeight: 0.86,
    colliderRadius: 0.36,
    colliderHalfHeight: 0.24,
    canSwim: true,
  },
  8: {
    anatomy: 'biped',
    targetHeight: 1.12,
    colliderRadius: 0.42,
    colliderHalfHeight: 0.3,
    canSwim: true,
  },
  9: {
    anatomy: 'biped',
    targetHeight: 1.48,
    colliderRadius: 0.58,
    colliderHalfHeight: 0.36,
    canSwim: true,
  },
  10: { anatomy: 'serpent', targetHeight: 0.58, colliderRadius: 0.28, colliderHalfHeight: 0.18 },
  13: { anatomy: 'serpent', targetHeight: 0.58, colliderRadius: 0.28, colliderHalfHeight: 0.18 },
  15: { anatomy: 'winged', targetHeight: 1.05, canFly: true, baseElevationY: 0.32 },
  16: { anatomy: 'winged', targetHeight: 0.65, canFly: true, baseElevationY: 0.18 },
  19: { anatomy: 'quadruped', targetHeight: 0.62 },
  21: { anatomy: 'winged', targetHeight: 0.68, canFly: true, baseElevationY: 0.22 },
  25: { anatomy: 'biped', targetHeight: 0.78, colliderRadius: 0.32, colliderHalfHeight: 0.22 },
  26: { anatomy: 'biped', targetHeight: 1.05, colliderRadius: 0.38, colliderHalfHeight: 0.26 },
  41: { anatomy: 'winged', targetHeight: 0.75, canWalk: false, canFly: true, baseElevationY: 0.42 },
  43: { anatomy: 'biped', targetHeight: 0.64, colliderRadius: 0.3, colliderHalfHeight: 0.18 },
  54: { anatomy: 'biped', targetHeight: 0.92, canSwim: true },
  60: { anatomy: 'aquatic', targetHeight: 0.72, canSwim: true },
  74: { anatomy: 'orb', targetHeight: 0.76, baseElevationY: 0.24 },
  92: { anatomy: 'orb', targetHeight: 0.88, canFly: true, baseElevationY: 0.35 },
  133: { anatomy: 'quadruped', targetHeight: 0.76, colliderRadius: 0.34, colliderHalfHeight: 0.2 },
  134: { anatomy: 'quadruped', targetHeight: 1.06, canSwim: true },
  135: { anatomy: 'quadruped', targetHeight: 1.02 },
  136: { anatomy: 'quadruped', targetHeight: 1.04 },
  196: { anatomy: 'quadruped', targetHeight: 1.02 },
  197: { anatomy: 'quadruped', targetHeight: 1.06 },
  470: { anatomy: 'quadruped', targetHeight: 1.04 },
  471: { anatomy: 'quadruped', targetHeight: 1.02 },
  700: { anatomy: 'quadruped', targetHeight: 1.04 },
};

export function resolvePokemonModelProfile3D(speciesId: number): PokemonModelProfile3D {
  const override = SPECIES_PROFILES[speciesId];
  return {
    speciesId,
    ...DEFAULT_PROFILE,
    ...override,
  };
}

export interface SocketResolutionResult {
  readonly sockets: {
    readonly mouth: THREE.Object3D;
    readonly bulb: THREE.Object3D;
    readonly tail: THREE.Object3D;
    readonly body: THREE.Object3D;
  };
  readonly boneMatches: Record<string, string | null>;
}

export function resolveSemanticSockets(
  modelRoot: THREE.Object3D,
  visualPivot: THREE.Object3D,
  targetHeight: number,
): SocketResolutionResult {
  const boneMatches: Record<string, string | null> = {
    mouth: null,
    bulb: null,
    tail: null,
    body: null,
  };
  const foundObjects: Partial<Record<'mouth' | 'bulb' | 'tail' | 'body', THREE.Object3D>> = {};

  modelRoot.traverse((obj) => {
    const n = obj.name ?? '';
    if (!n) return;
    if (!foundObjects.mouth && /mouth|jaw|head|snout/i.test(n)) {
      foundObjects.mouth = obj;
      boneMatches['mouth'] = n;
    } else if (!foundObjects.bulb && /bulb|flower|back|shell/i.test(n)) {
      foundObjects.bulb = obj;
      boneMatches['bulb'] = n;
    } else if (!foundObjects.tail && /tail/i.test(n)) {
      foundObjects.tail = obj;
      boneMatches['tail'] = n;
    } else if (!foundObjects.body && /spine|torso|hips|waist|pelvis/i.test(n)) {
      foundObjects.body = obj;
      boneMatches['body'] = n;
    }
  });

  const makeFallback = (x: number, y: number, z: number) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    visualPivot.add(o);
    return o;
  };

  return {
    sockets: {
      mouth: foundObjects.mouth ?? makeFallback(0, targetHeight * 0.55, targetHeight * 0.35),
      bulb: foundObjects.bulb ?? makeFallback(0, targetHeight * 0.72, -targetHeight * 0.15),
      tail: foundObjects.tail ?? makeFallback(0, targetHeight * 0.25, -targetHeight * 0.4),
      body: foundObjects.body ?? makeFallback(0, targetHeight * 0.45, 0),
    },
    boneMatches,
  };
}

export interface ResolvedClipEntry {
  readonly state: SemanticAnimState3D;
  readonly clip: THREE.AnimationClip | null;
  readonly resolution: ClipResolutionKind;
}

const CLIP_PATTERNS: Readonly<Record<SemanticAnimState3D, RegExp>> = {
  idle: /idle|wait|stand|armatureaction/i,
  walk: /walk/i,
  run: /run|dash/i,
  physical_attack: /fight_b|fight|attack|bite|tackle/i,
  special_attack: /fight_d|impact|special|beam|shot/i,
  hurt: /hurt|hit|damage|dizzy/i,
  faint: /ko|faint|die|down/i,
  dodge: /jump_e|dodge|evade/i,
  jump: /jump/i,
  fly: /fly|wing|take/i,
};

export function resolveSemanticAnimationMap(
  clips: readonly THREE.AnimationClip[],
): Record<SemanticAnimState3D, ResolvedClipEntry> {
  const result = {} as Record<SemanticAnimState3D, ResolvedClipEntry>;
  for (const state of Object.keys(CLIP_PATTERNS) as SemanticAnimState3D[]) {
    const exact = clips.find((c) => CLIP_PATTERNS[state].test(c.name)) ?? null;
    if (exact) {
      result[state] = { state, clip: exact, resolution: 'real' };
    } else if (state === 'run') {
      const walkClip = clips.find((c) => CLIP_PATTERNS.walk.test(c.name)) ?? null;
      result[state] = walkClip
        ? { state, clip: walkClip, resolution: 'adapted' }
        : { state, clip: null, resolution: 'procedural' };
    } else {
      result[state] = { state, clip: null, resolution: 'procedural' };
    }
  }
  return result;
}
