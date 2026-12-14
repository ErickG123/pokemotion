import { describe, expect, it } from 'vitest';
import { evaluateEnvironmentalCombatInteraction } from './environmental-combat';

describe('WORLD-03.09.05 Environmental Combat Interactions', () => {
  it('triggers electric conduction on water/swamp and ice frost on water/snow', () => {
    const elecWater = evaluateEnvironmentalCombatInteraction('electric', 'water');
    expect(elecWater.triggered).toBe(true);
    expect(elecWater.interactionId).toBe('electric_water_conduct');
    expect(elecWater.damageMultiplier).toBe(1.25);

    const iceSnow = evaluateEnvironmentalCombatInteraction('ice', 'snow');
    expect(iceSnow.triggered).toBe(true);
    expect(iceSnow.interactionId).toBe('ice_freeze_surface');

    const fireGrass = evaluateEnvironmentalCombatInteraction('fire', 'grass');
    expect(fireGrass.triggered).toBe(true);
    expect(fireGrass.interactionId).toBe('fire_foliage_scorch');

    const neutral = evaluateEnvironmentalCombatInteraction('normal', 'cobble');
    expect(neutral.triggered).toBe(false);
    expect(neutral.damageMultiplier).toBe(1.0);
  });
});
