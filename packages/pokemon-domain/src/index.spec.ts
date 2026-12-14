import { describe, expect, it } from 'vitest';
import {
  STARTER_CATALOG,
  WILD_CATALOG,
  computeLevelStats,
  filterCatalog,
  findMoveById,
  findPokemonByNationalId,
} from './index';

describe('@pokemotion/pokemon-domain', () => {
  it('provides 5 real starters and 26 wild species mapped to PMD IDs', () => {
    expect(STARTER_CATALOG).toHaveLength(5);
    expect(WILD_CATALOG).toHaveLength(26);
    expect(findPokemonByNationalId(25)?.pmdId).toBe('0025');
    expect(findMoveById('vine_whip')?.type).toBe('grass');
  });

  it('filters catalog by query and element type', () => {
    const fire = filterCatalog(STARTER_CATALOG, '', 'fire');
    expect(fire.map((p) => p.slug)).toEqual(['charmander']);
  });

  it('scales stats deterministically by level', () => {
    const pikachu = findPokemonByNationalId(25)!;
    const lvl1 = computeLevelStats(pikachu.balancedStats, 1);
    const lvl5 = computeLevelStats(pikachu.balancedStats, 5);
    expect(lvl5.hp).toBeGreaterThan(lvl1.hp);
    expect(lvl5.attack).toBeGreaterThan(lvl1.attack);
  });
});
