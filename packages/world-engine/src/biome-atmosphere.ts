import type { RegionMapId } from './index';

export type VisualQualityPreset = 'low' | 'medium' | 'high';

export interface BiomeAtmosphereProfile {
  readonly id: string;
  readonly ambientTintHex: number;
  readonly ambientAlpha: number;
  readonly canopyShadowAlpha: number;
  readonly particleKind: 'none' | 'leaves' | 'snow' | 'embers' | 'spores';
  readonly maxParticles: number;
}

const DEFAULT_PROFILE: BiomeAtmosphereProfile = {
  id: 'temperate-day',
  ambientTintHex: 0x0f172a,
  ambientAlpha: 0.04,
  canopyShadowAlpha: 0.24,
  particleKind: 'leaves',
  maxParticles: 10,
};

export const BIOME_ATMOSPHERE_PROFILES: Readonly<
  Partial<Record<RegionMapId, BiomeAtmosphereProfile>>
> = {
  'vila-inicial': {
    id: 'village-sunlit',
    ambientTintHex: 0xfef3c7,
    ambientAlpha: 0.03,
    canopyShadowAlpha: 0.22,
    particleKind: 'leaves',
    maxParticles: 6,
  },
  'floresta-verdejante': DEFAULT_PROFILE,
  'floresta-verdejante-25d-ref': {
    id: 'forest-25d-ref',
    ambientTintHex: 0x052e16,
    ambientAlpha: 0.06,
    canopyShadowAlpha: 0.28,
    particleKind: 'leaves',
    maxParticles: 12,
  },
  'deserto-dourado': {
    id: 'desert-sun',
    ambientTintHex: 0xf59e0b,
    ambientAlpha: 0.06,
    canopyShadowAlpha: 0.2,
    particleKind: 'none',
    maxParticles: 0,
  },
  'vale-nevado': {
    id: 'snow-frost',
    ambientTintHex: 0xbae6fd,
    ambientAlpha: 0.08,
    canopyShadowAlpha: 0.2,
    particleKind: 'snow',
    maxParticles: 16,
  },
  'cratera-vulcanica': {
    id: 'volcano-ember',
    ambientTintHex: 0x7c2d12,
    ambientAlpha: 0.1,
    canopyShadowAlpha: 0.24,
    particleKind: 'embers',
    maxParticles: 14,
  },
  'pantano-nebuloso': {
    id: 'swamp-mist',
    ambientTintHex: 0x1e293b,
    ambientAlpha: 0.12,
    canopyShadowAlpha: 0.26,
    particleKind: 'spores',
    maxParticles: 10,
  },
  'interior-guilda': {
    id: 'interior-warm',
    ambientTintHex: 0x451a03,
    ambientAlpha: 0.06,
    canopyShadowAlpha: 0.18,
    particleKind: 'none',
    maxParticles: 0,
  },
  dungeon_1: {
    id: 'dungeon-moss',
    ambientTintHex: 0x0f172a,
    ambientAlpha: 0.14,
    canopyShadowAlpha: 0.26,
    particleKind: 'spores',
    maxParticles: 8,
  },
  dungeon_2: {
    id: 'dungeon-ember',
    ambientTintHex: 0x450a0a,
    ambientAlpha: 0.14,
    canopyShadowAlpha: 0.26,
    particleKind: 'embers',
    maxParticles: 10,
  },
  dungeon_3: {
    id: 'dungeon-frost',
    ambientTintHex: 0x082f49,
    ambientAlpha: 0.14,
    canopyShadowAlpha: 0.26,
    particleKind: 'snow',
    maxParticles: 10,
  },
};

export function resolveBiomeAtmosphere(
  regionId: RegionMapId,
  preset: VisualQualityPreset = 'medium',
  reducedMotion = false,
): BiomeAtmosphereProfile {
  const base = BIOME_ATMOSPHERE_PROFILES[regionId] ?? DEFAULT_PROFILE;
  if (preset === 'low' || reducedMotion) {
    return {
      ...base,
      ambientAlpha: Math.min(base.ambientAlpha, 0.04),
      particleKind: 'none',
      maxParticles: 0,
    };
  }
  if (preset === 'high') {
    return base;
  }
  return {
    ...base,
    maxParticles: Math.ceil(base.maxParticles * 0.6),
  };
}
