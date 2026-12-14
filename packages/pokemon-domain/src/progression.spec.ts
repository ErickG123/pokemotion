import { describe, expect, it } from 'vitest';
import {
  type PokemonInstanceProgress,
  computeMasteredMoveValues,
  equipMoveInSlot,
  executeTransactionalEvolution,
  getEvolutionCandidates,
  grantMoveMasteryExp,
  grantPokemonExperience,
} from './progression';

function createBulbasaur(): PokemonInstanceProgress {
  return {
    instanceId: 'starter-1',
    speciesNationalId: 1,
    pmdId: '0001',
    displayName: 'Bulbasaur',
    types: ['grass', 'poison'],
    growthRate: 'medium-slow',
    level: 1,
    xp: 0,
    nextLevelXp: 66,
    friendship: 70,
    learnedMoveIds: ['tackle'],
    equippedMoveIds: ['tackle'],
    masteryByMove: {
      tackle: { moveId: 'tackle', level: 1, xp: 0, nextLevelXp: 25, uses: 0, hits: 0 },
    },
    evolutionHistory: [],
  };
}

describe('PokéAPI-based Progression, Evolution & Mastery', () => {
  it('levels up across multiple levels, learns eligible moves, and evolves Bulbasaur -> Ivysaur at Lv 16', () => {
    let bulba = createBulbasaur();
    expect(getEvolutionCandidates(bulba, {})[0]?.eligible).toBe(false);

    const res = grantPokemonExperience(bulba, 25000);
    bulba = res.instance;
    expect(bulba.level).toBeGreaterThanOrEqual(16);
    expect(bulba.learnedMoveIds).toContain('vine_whip');
    expect(bulba.learnedMoveIds).toContain('razor_leaf');

    const evo = executeTransactionalEvolution(bulba, 2, {});
    expect(evo.ok).toBe(true);
    expect(evo.instance.speciesNationalId).toBe(2);
    expect(evo.instance.displayName).toBe('Ivysaur');
    expect(evo.instance.evolutionHistory).toEqual([1]);
    expect(evo.instance.learnedMoveIds).toContain('razor_leaf');
  });

  it('supports branched Eevee evolution by item and friendship without consuming unmet items', () => {
    const eevee: PokemonInstanceProgress = {
      ...createBulbasaur(),
      speciesNationalId: 133,
      pmdId: '0133',
      displayName: 'Eevee',
      types: ['normal'],
      level: 10,
      friendship: 130,
    };

    const failWater = executeTransactionalEvolution(eevee, 134, {});
    expect(failWater.ok).toBe(false);

    const okWater = executeTransactionalEvolution(eevee, 134, { 'water-stone': 1 });
    expect(okWater.ok).toBe(true);
    expect(okWater.consumedItemId).toBe('water-stone');
    expect(okWater.instance.displayName).toBe('Vaporeon');

    const okEspeon = executeTransactionalEvolution(eevee, 196, {});
    expect(okEspeon.ok).toBe(true);
    expect(okEspeon.instance.displayName).toBe('Espeon');
  });

  it('grants move mastery only on valid hits and scales power/cooldown safely', () => {
    let bulba = createBulbasaur();
    bulba = equipMoveInSlot(bulba, 0, 'tackle');
    bulba = grantMoveMasteryExp(bulba, 'tackle', false);
    expect(bulba.masteryByMove['tackle']?.xp).toBe(0);

    for (let i = 0; i < 3; i++) {
      bulba = grantMoveMasteryExp(bulba, 'tackle', true);
    }
    expect(bulba.masteryByMove['tackle']?.level).toBe(2);

    const scaled = computeMasteredMoveValues(40, 600, 2);
    expect(scaled.power).toBeGreaterThan(40);
    expect(scaled.cooldownMs).toBeLessThan(600);
    expect(computeMasteredMoveValues(40, 360, 5).cooldownMs).toBeGreaterThanOrEqual(350);
  });
});
