export type AnatomicalClass3D =
  | 'biped'
  | 'quadruped'
  | 'facultative_biped'
  | 'facultative_quadruped'
  | 'avian'
  | 'flying'
  | 'hovering'
  | 'aquatic'
  | 'amphibious'
  | 'serpentine'
  | 'larval'
  | 'subterranean'
  | 'limbless'
  | 'custom';

export type PostureState3D =
  | 'standing'
  | 'quadrupedal'
  | 'crouching'
  | 'sitting'
  | 'sleeping'
  | 'airborne'
  | 'swimming'
  | 'hovering'
  | 'burrowing';

export type GroundContactStrategy3D =
  | 'biped_feet'
  | 'quadruped_paws'
  | 'serpentine_belly'
  | 'larval_segments'
  | 'floating_offset'
  | 'aquatic_surface'
  | 'subterranean_base';

export type DodgeStyle3D =
  'side_hop' | 'quick_dash' | 'aerial_evade' | 'serpentine_coil' | 'aquatic_dive' | 'burrow_dip';

export interface AnatomicalProfile3D {
  readonly speciesId: number;
  readonly anatomyClass: AnatomicalClass3D;
  readonly supportedPostures: readonly PostureState3D[];
  readonly defaultPosture: PostureState3D;
  readonly groundContact: GroundContactStrategy3D;
  readonly dodgeStyle: DodgeStyle3D;
  readonly maxTiltRad: number;
  readonly pitchCorrectionRad: number;
  readonly yawCorrectionRad: number;
  readonly runForwardLeanRad: number;
  readonly walkSpeedThreshold: number;
  readonly runSpeedThreshold: number;
}

export interface SkeletonCompatibilityReport {
  readonly compatible: boolean;
  readonly matchedBones: number;
  readonly missingBones: readonly string[];
  readonly reason: string;
}
