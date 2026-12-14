import type {
  AnatomicalProfile3D,
  PostureState3D,
  SkeletonCompatibilityReport,
} from './pokemon-anatomy.model';
import type { AnimationState3D } from './pokemon-rig-factory';

const BASE_ANATOMY: Omit<AnatomicalProfile3D, 'speciesId'> = {
  anatomyClass: 'biped',
  supportedPostures: ['standing', 'crouching'],
  defaultPosture: 'standing',
  groundContact: 'biped_feet',
  dodgeStyle: 'side_hop',
  maxTiltRad: 0.22,
  pitchCorrectionRad: 0,
  yawCorrectionRad: 0,
  runForwardLeanRad: 0.1,
  walkSpeedThreshold: 0.28,
  runSpeedThreshold: 3.4,
};

export const ANATOMICAL_SPECIES_PROFILES: Readonly<Record<number, Partial<AnatomicalProfile3D>>> = {
  1: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal', 'crouching'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
    dodgeStyle: 'quick_dash',
    runForwardLeanRad: 0.04,
  },
  2: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
    dodgeStyle: 'quick_dash',
  },
  3: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
    dodgeStyle: 'quick_dash',
  },
  4: { anatomyClass: 'biped', groundContact: 'biped_feet', dodgeStyle: 'side_hop' },
  5: { anatomyClass: 'biped', groundContact: 'biped_feet', dodgeStyle: 'side_hop' },
  6: {
    anatomyClass: 'flying',
    supportedPostures: ['standing', 'airborne', 'hovering'],
    defaultPosture: 'airborne',
    groundContact: 'floating_offset',
    dodgeStyle: 'aerial_evade',
  },
  7: {
    anatomyClass: 'amphibious',
    supportedPostures: ['standing', 'swimming', 'crouching'],
    defaultPosture: 'standing',
    groundContact: 'biped_feet',
    dodgeStyle: 'side_hop',
  },
  8: {
    anatomyClass: 'amphibious',
    supportedPostures: ['standing', 'swimming'],
    defaultPosture: 'standing',
    groundContact: 'biped_feet',
  },
  9: {
    anatomyClass: 'amphibious',
    supportedPostures: ['standing', 'swimming'],
    defaultPosture: 'standing',
    groundContact: 'biped_feet',
  },
  10: {
    anatomyClass: 'larval',
    supportedPostures: ['quadrupedal', 'crouching'],
    defaultPosture: 'quadrupedal',
    groundContact: 'larval_segments',
    dodgeStyle: 'serpentine_coil',
  },
  13: {
    anatomyClass: 'larval',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'larval_segments',
    dodgeStyle: 'serpentine_coil',
    pitchCorrectionRad: -Math.PI / 2,
  },
  15: {
    anatomyClass: 'flying',
    supportedPostures: ['airborne', 'hovering'],
    defaultPosture: 'airborne',
    groundContact: 'floating_offset',
    dodgeStyle: 'aerial_evade',
    pitchCorrectionRad: -Math.PI / 2,
  },
  16: {
    anatomyClass: 'avian',
    supportedPostures: ['standing', 'airborne'],
    defaultPosture: 'standing',
    groundContact: 'biped_feet',
    dodgeStyle: 'aerial_evade',
  },
  21: {
    anatomyClass: 'avian',
    supportedPostures: ['standing', 'airborne'],
    defaultPosture: 'airborne',
    groundContact: 'floating_offset',
    dodgeStyle: 'aerial_evade',
  },
  23: {
    anatomyClass: 'serpentine',
    supportedPostures: ['quadrupedal', 'crouching'],
    defaultPosture: 'quadrupedal',
    groundContact: 'serpentine_belly',
    dodgeStyle: 'serpentine_coil',
  },
  // Pikachu: facultative biped (upright in Idle/Walk, subtle lean in Run/Quick Attack).
  // 25.glb root nodes carry a +90deg X rotation, compensated cleanly before Box3 grounding.
  25: {
    anatomyClass: 'facultative_biped',
    supportedPostures: ['standing', 'quadrupedal', 'crouching'],
    defaultPosture: 'standing',
    groundContact: 'biped_feet',
    dodgeStyle: 'side_hop',
    maxTiltRad: 0.2,
    pitchCorrectionRad: -Math.PI / 2,
    runForwardLeanRad: 0.14,
  },
  26: {
    anatomyClass: 'biped',
    supportedPostures: ['standing', 'crouching'],
    defaultPosture: 'standing',
    groundContact: 'biped_feet',
    dodgeStyle: 'side_hop',
  },
  41: {
    anatomyClass: 'flying',
    supportedPostures: ['airborne', 'hovering'],
    defaultPosture: 'airborne',
    groundContact: 'floating_offset',
    dodgeStyle: 'aerial_evade',
  },
  43: { anatomyClass: 'biped', groundContact: 'biped_feet' },
  50: {
    anatomyClass: 'subterranean',
    supportedPostures: ['burrowing', 'standing'],
    defaultPosture: 'burrowing',
    groundContact: 'subterranean_base',
    dodgeStyle: 'burrow_dip',
    runForwardLeanRad: 0,
  },
  54: {
    anatomyClass: 'amphibious',
    supportedPostures: ['standing', 'swimming'],
    defaultPosture: 'standing',
    groundContact: 'biped_feet',
  },
  60: {
    anatomyClass: 'amphibious',
    supportedPostures: ['standing', 'swimming'],
    defaultPosture: 'standing',
    groundContact: 'biped_feet',
  },
  74: {
    anatomyClass: 'hovering',
    supportedPostures: ['hovering'],
    defaultPosture: 'hovering',
    groundContact: 'floating_offset',
    dodgeStyle: 'aerial_evade',
  },
  92: {
    anatomyClass: 'hovering',
    supportedPostures: ['hovering', 'airborne'],
    defaultPosture: 'hovering',
    groundContact: 'floating_offset',
    dodgeStyle: 'aerial_evade',
  },
  129: {
    anatomyClass: 'aquatic',
    supportedPostures: ['swimming', 'crouching'],
    defaultPosture: 'swimming',
    groundContact: 'aquatic_surface',
    dodgeStyle: 'aquatic_dive',
  },
  133: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal', 'sitting'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
    dodgeStyle: 'quick_dash',
  },
  134: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal', 'swimming'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
  },
  135: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
  },
  136: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
  },
  196: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
  },
  197: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
  },
  470: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
  },
  471: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
  },
  700: {
    anatomyClass: 'quadruped',
    supportedPostures: ['quadrupedal'],
    defaultPosture: 'quadrupedal',
    groundContact: 'quadruped_paws',
  },
};

export function resolveAnatomicalProfile3D(speciesId: number): AnatomicalProfile3D {
  return {
    speciesId,
    ...BASE_ANATOMY,
    ...ANATOMICAL_SPECIES_PROFILES[speciesId],
  };
}

export function resolvePostureForState(
  profile: AnatomicalProfile3D,
  animState: AnimationState3D,
  options: { inWater?: boolean; effectiveSpeed?: number } = {},
): PostureState3D {
  if (options.inWater && profile.supportedPostures.includes('swimming')) {
    return 'swimming';
  }
  if (
    profile.anatomyClass === 'facultative_biped' &&
    (options.effectiveSpeed ?? 0) >= profile.runSpeedThreshold &&
    profile.supportedPostures.includes('quadrupedal')
  ) {
    return 'quadrupedal';
  }
  if (animState === 'attack' && profile.supportedPostures.includes('crouching')) {
    return profile.defaultPosture;
  }
  return profile.defaultPosture;
}

export function validateSkeletonCompatibility(
  sourceBones: readonly string[],
  targetBones: readonly string[],
): SkeletonCompatibilityReport {
  if (sourceBones.length === 0 || targetBones.length === 0) {
    return {
      compatible: false,
      matchedBones: 0,
      missingBones: targetBones,
      reason: 'empty_skeleton',
    };
  }
  const sourceSet = new Set(sourceBones.map((b) => b.toLowerCase()));
  const missingBones: string[] = [];
  let matchedBones = 0;
  for (const bone of targetBones) {
    if (sourceSet.has(bone.toLowerCase())) {
      matchedBones += 1;
    } else {
      missingBones.push(bone);
    }
  }
  const ratio = matchedBones / targetBones.length;
  const compatible = ratio >= 0.75;
  return {
    compatible,
    matchedBones,
    missingBones,
    reason: compatible ? 'compatible_hierarchy' : 'incompatible_bone_structure',
  };
}
