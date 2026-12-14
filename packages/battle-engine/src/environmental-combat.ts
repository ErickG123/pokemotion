export interface EnvironmentalCombatResult {
  readonly triggered: boolean;
  readonly interactionId:
    | 'none'
    | 'electric_water_conduct'
    | 'ice_freeze_surface'
    | 'fire_foliage_scorch'
    | 'water_lava_steam'
    | 'ground_volcanic_tremor';
  readonly damageMultiplier: number;
  readonly bonusRadiusWorld: number;
  readonly durationMs: number;
  readonly labelPt: string;
  readonly labelEn: string;
}

const NO_INTERACTION: EnvironmentalCombatResult = {
  triggered: false,
  interactionId: 'none',
  damageMultiplier: 1.0,
  bonusRadiusWorld: 0,
  durationMs: 0,
  labelPt: '',
  labelEn: '',
};

/**
 * PokéMotion-original controlled environmental combat rules (WORLD-03.09.05).
 * Bounded area, duration, and multiplier so balance and performance remain deterministic.
 */
export function evaluateEnvironmentalCombatInteraction(
  moveType: string,
  surfaceId: string,
): EnvironmentalCombatResult {
  const t = moveType.toLowerCase();
  const s = surfaceId.toLowerCase();

  if (
    t === 'electric' &&
    (s === 'water' ||
      s === 'shallow_water' ||
      s === 'deep_water' ||
      s === 'swamp' ||
      s === 'mud_swamp')
  ) {
    return {
      triggered: true,
      interactionId: 'electric_water_conduct',
      damageMultiplier: 1.25,
      bonusRadiusWorld: 1.2,
      durationMs: 1200,
      labelPt: 'CONDUTOR!',
      labelEn: 'CONDUCTED!',
    };
  }
  if (
    t === 'ice' &&
    (s === 'water' || s === 'shallow_water' || s === 'deep_water' || s === 'ice' || s === 'snow')
  ) {
    return {
      triggered: true,
      interactionId: 'ice_freeze_surface',
      damageMultiplier: 1.15,
      bonusRadiusWorld: 0.8,
      durationMs: 2500,
      labelPt: 'CONGELADO!',
      labelEn: 'FROSTED!',
    };
  }
  if (t === 'fire' && (s === 'grass' || s === 'tall_grass' || s === 'flowers')) {
    return {
      triggered: true,
      interactionId: 'fire_foliage_scorch',
      damageMultiplier: 1.15,
      bonusRadiusWorld: 0.6,
      durationMs: 1800,
      labelPt: 'CHAMUSCADO!',
      labelEn: 'SCORCHED!',
    };
  }
  if (t === 'water' && s === 'lava') {
    return {
      triggered: true,
      interactionId: 'water_lava_steam',
      damageMultiplier: 1.2,
      bonusRadiusWorld: 1.0,
      durationMs: 1600,
      labelPt: 'VAPOR!',
      labelEn: 'STEAM!',
    };
  }
  if (t === 'ground' && (s === 'volcanic_rock' || s === 'volcanic_ash')) {
    return {
      triggered: true,
      interactionId: 'ground_volcanic_tremor',
      damageMultiplier: 1.15,
      bonusRadiusWorld: 0.9,
      durationMs: 1400,
      labelPt: 'TREMOR!',
      labelEn: 'TREMOR!',
    };
  }
  return NO_INTERACTION;
}
