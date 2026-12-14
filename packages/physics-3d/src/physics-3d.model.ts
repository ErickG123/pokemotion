export const FIXED_PHYSICS_DT = 1 / 60;
export const MAX_PHYSICS_SUBSTEPS = 4;

export const PHYSICS_COLLISION_GROUP = {
  TERRAIN: 1 << 0,
  BRIDGE: 1 << 1,
  OBSTACLE: 1 << 2,
  WATER: 1 << 3,
  CHARACTER: 1 << 4,
  SENSOR: 1 << 5,
} as const;

export type SurfaceId3D =
  | 'ground'
  | 'bridge'
  | 'water'
  | 'lava'
  | 'ice'
  | 'swamp'
  | 'sand'
  | 'cliff'
  | 'cliff_stairs'
  | 'obstacle'
  | 'air';

export type LocomotionCapability =
  'terrestrial' | 'flying' | 'hover' | 'aquatic' | 'amphibious' | 'subterranean';

export type LocomotionState3D =
  'grounded' | 'airborne' | 'swimming' | 'hovering' | 'landing' | 'dodging' | 'stunned';

export interface LocomotionProfile3D {
  readonly capability: LocomotionCapability;
  readonly maxSpeed: number;
  readonly sprintMultiplier: number;
  readonly acceleration: number;
  readonly deceleration: number;
  readonly hoverHeight: number;
  readonly swimDepth: number;
  readonly jumpImpulse: number;
  readonly dodgeSpeed: number;
  readonly dodgeDurationSec: number;
  readonly dodgeInvulnSec: number;
  readonly validSurfaces: readonly SurfaceId3D[];
}

export interface CharacterSockets3D {
  readonly groundAnchorY: number;
  readonly visualPivotY: number;
  readonly eyeHeight: number;
  readonly mouthOffset: { readonly x: number; readonly y: number; readonly z: number };
  readonly handOffset: { readonly x: number; readonly y: number; readonly z: number };
}

export interface CharacterConfig3D {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly radius: number;
  readonly halfHeight: number;
  readonly speciesNationalId?: number;
  readonly types?: readonly string[];
  readonly profile?: LocomotionProfile3D;
  readonly eyeHeight?: number;
}

export interface CharacterIntent3D {
  readonly moveX: number;
  readonly moveZ: number;
  readonly sprint?: boolean;
  readonly jump?: boolean;
  readonly dodge?: boolean;
  readonly dodgeDirX?: number;
  readonly dodgeDirZ?: number;
  readonly attacking?: boolean;
}

export interface PhysicsBodyState3D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly vx: number;
  readonly vy: number;
  readonly vz: number;
  readonly grounded: boolean;
  readonly surfaceId: SurfaceId3D;
  readonly locomotionState: LocomotionState3D;
  readonly groundAnchorY: number;
  readonly visualPivotY: number;
  readonly eyeHeight: number;
  readonly invulnerable: boolean;
  readonly speed: number;
  readonly environmentalDamagePerSec?: number;
}

export interface CharacterDebugSnapshot3D {
  readonly id: string;
  readonly state: PhysicsBodyState3D;
  readonly radius: number;
  readonly halfHeight: number;
  readonly groundNormal: { readonly x: number; readonly y: number; readonly z: number };
  readonly capability: LocomotionCapability;
}
