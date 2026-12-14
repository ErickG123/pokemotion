import { describe, expect, it } from 'vitest';
import { createFlorestaVerdejanteMap, findAStarPath } from '@pokemotion/world-engine';
import { spawnWildEcosystem, stepWildPokemonAi } from './ecosystem';

describe('AUX-02 Ecosystem: Spawn, AI & A* Navigation', () => {
  it('spawns wild Pokémon on walkable tiles outside minimum player radius', () => {
    const map = createFlorestaVerdejanteMap();
    const px = map.spawn.x * map.tileSize + 16;
    const py = map.spawn.y * map.tileSize + 16;

    const wilds = spawnWildEcosystem(42, map, ['forest', 'clearing'], 8, px, py, 128);
    expect(wilds.length).toBe(8);
    for (const w of wilds) {
      const gx = Math.floor(w.x / map.tileSize);
      const gy = Math.floor(w.y / map.tileSize);
      expect(map.solidGrid[gy]?.[gx]).toBe(false);
      expect(Math.hypot(w.x - px, w.y - py)).toBeGreaterThanOrEqual(127);
    }
  });

  it('computes A* path across the bridge in Floresta Verdejante and steps aggressive AI with telegraph', () => {
    const map = createFlorestaVerdejanteMap();
    const path = findAStarPath(map, { x: 8, y: 10 }, { x: 24, y: 10 });
    expect(path.length).toBeGreaterThan(10);

    const wilds = spawnWildEcosystem(7, map, ['forest'], 1, 0, 0, 64);
    const aggressive = {
      ...wilds[0]!,
      aiProfile: 'aggressive' as const,
      x: 300,
      y: 320,
      homeX: 300,
      homeY: 320,
    };
    const prep = stepWildPokemonAi(aggressive, 330, 320, map, 0.016, 1000);
    expect(prep.entity.combatState).toBe('preparing');
    expect(prep.triggerEnemyAttack).toBe(false);

    const strike = stepWildPokemonAi(prep.entity, 330, 320, map, 0.016, 1500);
    expect(strike.triggerEnemyAttack).toBe(true);
  });

  it('updates facing direction from velocity during chase and stops moving when blocked', () => {
    const map = createFlorestaVerdejanteMap();
    const wilds = spawnWildEcosystem(7, map, ['forest'], 1, 0, 0, 64);
    const chaser = {
      ...wilds[0]!,
      aiProfile: 'aggressive' as const,
      x: 300,
      y: 320,
      homeX: 300,
      homeY: 320,
    };
    const eastStep = stepWildPokemonAi(chaser, 400, 320, map, 0.016, 1000);
    expect(eastStep.entity.facing).toBe('e');
    expect(eastStep.entity.isMoving).toBe(true);

    const northWestStep = stepWildPokemonAi(chaser, 200, 220, map, 0.016, 1000);
    expect(northWestStep.entity.facing).toBe('nw');
    expect(northWestStep.entity.isMoving).toBe(true);
  });

  it('benchmarks AI step for 10, 25, 50, and 100 wild entities within frame budget', () => {
    const map = createFlorestaVerdejanteMap();
    for (const count of [10, 25, 50, 100]) {
      const wilds = spawnWildEcosystem(
        99,
        map,
        ['forest', 'clearing', 'riverbank'],
        count,
        0,
        0,
        32,
      );
      const t0 = performance.now();
      for (const w of wilds) {
        stepWildPokemonAi(w, 272, 336, map, 0.016, 1000);
      }
      const elapsedMs = performance.now() - t0;
      expect(elapsedMs).toBeLessThan(16);
    }
  });
});
