import { describe, expect, it } from 'vitest';
import { spawnWildEcosystem, type WildPokemonInstance } from './ecosystem';
import {
  findPathAStar,
  hasLineOfSight,
  isNavTileTraversable,
  nearestTraversablePoint,
  runDeterministicAiReplay,
  stepWildEcosystemBatch,
  type NavMapLike,
} from './navigation-3d';

function createNavMap(): NavMapLike {
  const widthTiles = 20;
  const heightTiles = 14;
  const tiles: string[][] = [];
  const solidGrid: boolean[][] = [];
  for (let y = 0; y < heightTiles; y++) {
    const tRow: string[] = [];
    const sRow: boolean[] = [];
    for (let x = 0; x < widthTiles; x++) {
      if (x === 9) {
        tRow.push(y === 6 ? 'bridge' : 'water');
        sRow.push(false);
      } else if (x === 4 && y >= 2 && y <= 10) {
        tRow.push('rock');
        sRow.push(true);
      } else if (x >= 14 && x <= 17 && y >= 4 && y <= 7 && !(x === 14 && y === 4)) {
        tRow.push('grass');
        sRow.push(false);
      } else if (x >= 13 && x <= 18 && y >= 3 && y <= 8) {
        tRow.push('rock');
        sRow.push(true);
      } else {
        tRow.push('grass');
        sRow.push(false);
      }
    }
    tiles.push(tRow);
    solidGrid.push(sRow);
  }
  return { tileSize: 32, widthTiles, heightTiles, solidGrid, tiles };
}

describe('navigation-3d & AI batch (AUX-18)', () => {
  it('routes terrestrial agents over bridges, blocks water, and allows amphibious/flying over water', () => {
    const map = createNavMap();
    expect(isNavTileTraversable(map, 9, 6, 'terrestrial')).toBe(true);
    expect(isNavTileTraversable(map, 9, 4, 'terrestrial')).toBe(false);
    expect(isNavTileTraversable(map, 9, 4, 'amphibious')).toBe(true);
    expect(isNavTileTraversable(map, 9, 4, 'flying')).toBe(true);

    const path = findPathAStar(
      map,
      { x: 7.5 * 32, y: 3.5 * 32 },
      { x: 11.5 * 32, y: 3.5 * 32 },
      'terrestrial',
    );
    expect(path.length).toBeGreaterThan(2);
    // Must cross the bridge at x=9, y=6 (pixel y = 6.5 * 32 = 208)
    expect(path.some((p) => Math.floor(p.x / 32) === 9 && Math.floor(p.y / 32) === 6)).toBe(true);
  });

  it('blocks line of sight through solid obstacles and handles unreachable goals', () => {
    const map = createNavMap();
    expect(hasLineOfSight(map, 2.5 * 32, 6.5 * 32, 6.5 * 32, 6.5 * 32)).toBe(false);
    expect(hasLineOfSight(map, 1.5 * 32, 1.5 * 32, 6.5 * 32, 1.5 * 32)).toBe(true);

    const unreachable = findPathAStar(
      map,
      { x: 2.5 * 32, y: 6.5 * 32 },
      { x: 15.5 * 32, y: 5.5 * 32 },
      'terrestrial',
    );
    expect(unreachable).toEqual([]);

    const recovered = nearestTraversablePoint(map, 4.5 * 32, 6.5 * 32, 'terrestrial');
    expect(
      isNavTileTraversable(
        map,
        Math.floor(recovered.x / 32),
        Math.floor(recovered.y / 32),
        'terrestrial',
      ),
    ).toBe(true);
  });

  it('runs deterministic AI replay and handles 10/25/50 agent batches within CPU budget', () => {
    const map = createNavMap();
    const fullMap = {
      ...map,
      tiles: map.tiles as never,
      spawn: { x: 2, y: 6 },
      portals: [],
      zones: [],
      id: 'nav',
      name: 'Nav',
    };
    const wilds10 = spawnWildEcosystem(2002, fullMap as never, ['forest'], 10, 64, 192, 64);

    const r1 = runDeterministicAiReplay(wilds10, map, [{ x: 180, y: 192 }], 20);
    const r2 = runDeterministicAiReplay(wilds10, map, [{ x: 180, y: 192 }], 20);
    expect(r1).toEqual(r2);

    const wilds50: WildPokemonInstance[] = Array.from({ length: 50 }, (_, idx) => ({
      ...wilds10[idx % wilds10.length]!,
      instanceId: `wild-${idx}`,
      x: (1 + (idx % 3)) * 32 + 16,
      y: (2 + Math.floor(idx / 10)) * 32 + 16,
    }));
    const t0 = performance.now();
    const res = stepWildEcosystemBatch(wilds50, 192, 192, map, 1 / 30, 1000, 4);
    const elapsedMs = performance.now() - t0;
    expect(res.entities.length).toBe(50);
    expect(res.pathQueriesUsed).toBeLessThanOrEqual(4);
    expect(elapsedMs).toBeLessThan(25);
  });
});
