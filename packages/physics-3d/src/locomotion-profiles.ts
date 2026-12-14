import type {
  CharacterSockets3D,
  LocomotionCapability,
  LocomotionProfile3D,
  LocomotionState3D,
  SurfaceId3D,
} from './physics-3d.model';

export const LOCOMOTION_PROFILES: Record<LocomotionCapability, LocomotionProfile3D> = {
  terrestrial: {
    capability: 'terrestrial',
    maxSpeed: 4.5,
    sprintMultiplier: 1.35,
    acceleration: 28,
    deceleration: 24,
    hoverHeight: 0,
    swimDepth: 0,
    jumpImpulse: 6.2,
    dodgeSpeed: 9.2,
    dodgeDurationSec: 0.34,
    dodgeInvulnSec: 0.38,
    validSurfaces: ['ground', 'bridge', 'ice', 'swamp', 'sand', 'cliff', 'cliff_stairs'],
  },
  amphibious: {
    capability: 'amphibious',
    maxSpeed: 4.4,
    sprintMultiplier: 1.35,
    acceleration: 26,
    deceleration: 22,
    hoverHeight: 0,
    swimDepth: 0.14,
    jumpImpulse: 6.0,
    dodgeSpeed: 9.0,
    dodgeDurationSec: 0.34,
    dodgeInvulnSec: 0.38,
    validSurfaces: ['ground', 'bridge', 'ice', 'swamp', 'sand', 'cliff', 'cliff_stairs', 'water'],
  },
  aquatic: {
    capability: 'aquatic',
    maxSpeed: 5.0,
    sprintMultiplier: 1.3,
    acceleration: 22,
    deceleration: 16,
    hoverHeight: 0,
    swimDepth: 0.18,
    jumpImpulse: 5.2,
    dodgeSpeed: 8.8,
    dodgeDurationSec: 0.34,
    dodgeInvulnSec: 0.36,
    validSurfaces: ['water', 'ground', 'bridge', 'ice', 'swamp', 'sand'],
  },
  flying: {
    capability: 'flying',
    maxSpeed: 5.1,
    sprintMultiplier: 1.4,
    acceleration: 24,
    deceleration: 18,
    hoverHeight: 0.42,
    swimDepth: 0,
    jumpImpulse: 6.8,
    dodgeSpeed: 10.2,
    dodgeDurationSec: 0.32,
    dodgeInvulnSec: 0.38,
    validSurfaces: [
      'ground',
      'bridge',
      'ice',
      'swamp',
      'sand',
      'cliff',
      'cliff_stairs',
      'water',
      'air',
    ],
  },
  hover: {
    capability: 'hover',
    maxSpeed: 4.6,
    sprintMultiplier: 1.32,
    acceleration: 22,
    deceleration: 18,
    hoverHeight: 0.34,
    swimDepth: 0,
    jumpImpulse: 5.6,
    dodgeSpeed: 9.4,
    dodgeDurationSec: 0.32,
    dodgeInvulnSec: 0.36,
    validSurfaces: [
      'ground',
      'bridge',
      'ice',
      'swamp',
      'sand',
      'cliff',
      'cliff_stairs',
      'water',
      'lava',
      'air',
    ],
  },
  subterranean: {
    capability: 'subterranean',
    maxSpeed: 4.3,
    sprintMultiplier: 1.35,
    acceleration: 30,
    deceleration: 26,
    hoverHeight: 0,
    swimDepth: 0,
    jumpImpulse: 4.5,
    dodgeSpeed: 9.8,
    dodgeDurationSec: 0.36,
    dodgeInvulnSec: 0.42,
    validSurfaces: ['ground', 'bridge', 'ice', 'swamp', 'sand', 'cliff', 'cliff_stairs'],
  },
};

const SPECIES_CAPABILITY_TABLE: Readonly<Record<number, LocomotionCapability>> = {
  1: 'terrestrial', // Bulbasaur
  2: 'terrestrial', // Ivysaur
  3: 'terrestrial', // Venusaur
  4: 'terrestrial', // Charmander
  5: 'terrestrial', // Charmeleon
  6: 'flying', // Charizard
  7: 'amphibious', // Squirtle
  8: 'amphibious', // Wartortle
  9: 'amphibious', // Blastoise
  10: 'terrestrial', // Caterpie
  11: 'terrestrial', // Metapod
  12: 'flying', // Butterfree
  13: 'terrestrial', // Weedle
  14: 'terrestrial', // Kakuna
  15: 'flying', // Beedrill
  16: 'flying', // Pidgey
  17: 'flying', // Pidgeotto
  18: 'flying', // Pidgeot
  19: 'terrestrial', // Rattata
  20: 'terrestrial', // Raticate
  21: 'flying', // Spearow
  25: 'terrestrial', // Pikachu
  26: 'terrestrial', // Raichu
  27: 'subterranean', // Sandshrew
  29: 'terrestrial', // Nidoran-F
  32: 'terrestrial', // Nidoran-M
  41: 'flying', // Zubat
  43: 'terrestrial', // Oddish
  44: 'terrestrial', // Gloom
  46: 'terrestrial', // Paras
  47: 'terrestrial', // Parasect
  50: 'subterranean', // Diglett
  54: 'amphibious', // Psyduck
  60: 'amphibious', // Poliwag
  69: 'terrestrial', // Bellsprout
  74: 'hover', // Geodude
  92: 'hover', // Gastly
  129: 'aquatic', // Magikarp
  133: 'terrestrial', // Eevee
};

export function resolveSpeciesLocomotionProfile(
  speciesNationalId?: number,
  types: readonly string[] = [],
): LocomotionProfile3D {
  if (speciesNationalId !== undefined) {
    const mapped = SPECIES_CAPABILITY_TABLE[speciesNationalId];
    if (mapped) {
      return LOCOMOTION_PROFILES[mapped];
    }
  }
  if (types.includes('ghost')) {
    return LOCOMOTION_PROFILES.hover;
  }
  return LOCOMOTION_PROFILES.terrestrial;
}

export function canTraverseSurface(profile: LocomotionProfile3D, surfaceId: SurfaceId3D): boolean {
  return profile.validSurfaces.includes(surfaceId);
}

export function computeCharacterSockets(
  profile: LocomotionProfile3D,
  locomotionState: LocomotionState3D,
  groundAnchorY: number,
  radius: number,
  halfHeight: number,
  customEyeHeight?: number,
): CharacterSockets3D {
  let offset = 0;
  if (locomotionState === 'hovering') {
    offset = profile.hoverHeight;
  } else if (locomotionState === 'swimming') {
    offset = -profile.swimDepth;
  }
  const visualPivotY = groundAnchorY + offset;
  const bodyHeight = (halfHeight + radius) * 2;
  const eyeHeight = customEyeHeight ?? bodyHeight * 0.78;
  return {
    groundAnchorY,
    visualPivotY,
    eyeHeight,
    mouthOffset: { x: 0, y: eyeHeight * 0.85, z: radius + 0.14 },
    handOffset: { x: radius + 0.1, y: bodyHeight * 0.55, z: radius * 0.7 },
  };
}
