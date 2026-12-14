export type FootstepSurfaceKind = 'grass' | 'dirt' | 'stone' | 'water' | 'wood' | 'snow';

export const FOOTSTEP_TONES: Readonly<
  Record<FootstepSurfaceKind, { readonly freqHz: number; readonly durationMs: number }>
> = {
  wood: { freqHz: 185, durationMs: 42 },
  water: { freqHz: 310, durationMs: 65 },
  stone: { freqHz: 240, durationMs: 36 },
  snow: { freqHz: 155, durationMs: 52 },
  dirt: { freqHz: 140, durationMs: 40 },
  grass: { freqHz: 125, durationMs: 44 },
};
