import { describe, expect, it } from 'vitest';
import {
  createFlorestaVerdejanteMap,
  createForestMap,
  createVillageMap,
  generateProceduralDungeon,
  validateWorldMap,
} from './index';

describe('@pokemotion/world-engine', () => {
  it('validates village, forest, and Floresta Verdejante connectivity across bridge', () => {
    expect(validateWorldMap(createVillageMap()).valid).toBe(true);
    expect(validateWorldMap(createForestMap()).valid).toBe(true);
    const floresta = createFlorestaVerdejanteMap();
    expect(validateWorldMap(floresta).valid).toBe(true);
    expect(floresta.treeTrunks.length).toBeGreaterThan(0);
  });

  it('generates 500 procedural dungeon seeds with 100% reachable stairs and safe spawns', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const dungeon = generateProceduralDungeon(seed, 1);
      const check = validateWorldMap(dungeon);
      expect(check.valid).toBe(true);
    }
  });
});
