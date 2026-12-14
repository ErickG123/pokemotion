export type CameraProfileId =
  'exploration' | 'third_person' | 'combat' | 'dialogue' | 'evolution' | 'boss_intro' | 'photo';

export type CameraInputPolicy = 'allowed' | 'queued' | 'blocked';

export type CameraTransitionState = 'active' | 'transitioning' | 'cancelled';

export interface CameraPreset3D {
  readonly id: CameraProfileId;
  readonly distance: number;
  readonly pitchDeg: number;
  readonly yawDeg: number;
  readonly fov: number;
  readonly damping: number;
  readonly deadzoneRadius: number;
  readonly minZoom: number;
  readonly maxZoom: number;
  readonly inputPolicy: CameraInputPolicy;
  readonly targetYOffset: number;
}

export interface CameraDebugSnapshot3D {
  readonly profile: CameraProfileId;
  readonly state: CameraTransitionState;
  readonly inputPolicy: CameraInputPolicy;
  readonly target: { readonly x: number; readonly y: number; readonly z: number };
  readonly yawDeg: number;
  readonly pitchDeg: number;
  readonly zoom: number;
  readonly occludedCount: number;
  readonly lastAimHit: { readonly x: number; readonly y: number; readonly z: number } | null;
}

export const CAMERA_PRESETS: Record<CameraProfileId, CameraPreset3D> = {
  exploration: {
    id: 'exploration',
    distance: 13.6,
    pitchDeg: 47,
    yawDeg: 0,
    fov: 42,
    damping: 9.5,
    deadzoneRadius: 0.12,
    minZoom: 0.65,
    maxZoom: 1.6,
    inputPolicy: 'allowed',
    targetYOffset: 0.35,
  },
  third_person: {
    id: 'third_person',
    distance: 8.2,
    pitchDeg: 28,
    yawDeg: 0,
    fov: 50,
    damping: 11,
    deadzoneRadius: 0.08,
    minZoom: 0.8,
    maxZoom: 1.4,
    inputPolicy: 'allowed',
    targetYOffset: 0.6,
  },
  combat: {
    id: 'combat',
    distance: 12.2,
    pitchDeg: 43,
    yawDeg: 0,
    fov: 44,
    damping: 12,
    deadzoneRadius: 0.06,
    minZoom: 0.75,
    maxZoom: 1.5,
    inputPolicy: 'allowed',
    targetYOffset: 0.4,
  },
  dialogue: {
    id: 'dialogue',
    distance: 6.2,
    pitchDeg: 24,
    yawDeg: 18,
    fov: 38,
    damping: 8,
    deadzoneRadius: 0,
    minZoom: 1,
    maxZoom: 1,
    inputPolicy: 'queued',
    targetYOffset: 0.55,
  },
  evolution: {
    id: 'evolution',
    distance: 5.4,
    pitchDeg: 20,
    yawDeg: 22,
    fov: 36,
    damping: 6.5,
    deadzoneRadius: 0,
    minZoom: 1,
    maxZoom: 1,
    inputPolicy: 'blocked',
    targetYOffset: 0.6,
  },
  boss_intro: {
    id: 'boss_intro',
    distance: 9.5,
    pitchDeg: 32,
    yawDeg: -14,
    fov: 44,
    damping: 5.5,
    deadzoneRadius: 0,
    minZoom: 1,
    maxZoom: 1,
    inputPolicy: 'blocked',
    targetYOffset: 0.75,
  },
  photo: {
    id: 'photo',
    distance: 7.5,
    pitchDeg: 26,
    yawDeg: 0,
    fov: 40,
    damping: 10,
    deadzoneRadius: 0,
    minZoom: 0.5,
    maxZoom: 2.0,
    inputPolicy: 'blocked',
    targetYOffset: 0.5,
  },
};
