import { describe, expect, it } from 'vitest';
import {
  REGION_CATALOG,
  SEMANTIC_TERRAIN_CATALOG,
  createRegionMap,
  getSemanticTerrainForTile,
  validateWorldMap,
} from './index';

describe('AUX-11 Semantic Terrain Catalog & Multi-Biome Connectivity', () => {
  it('defines unique semantic IDs and valid 16x16 atlas frame indices', () => {
    const ids = new Set<string>();
    for (const entry of SEMANTIC_TERRAIN_CATALOG) {
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);
      expect(entry.frameIndex).toBeGreaterThanOrEqual(0);
      expect(entry.frameIndex).toBeLessThan(256);
    }
  });

  it('validates walkability and portal reachability for all biomes, interiors, and dungeons', () => {
    expect(REGION_CATALOG.length).toBeGreaterThanOrEqual(14);
    for (const region of REGION_CATALOG) {
      const map = createRegionMap(region.id, 2002);
      const validation = validateWorldMap(map);
      expect(
        validation.errors,
        `Region ${region.id} failed: ${validation.errors.join('; ')}`,
      ).toEqual([]);
      expect(validation.valid).toBe(true);

      for (const row of map.tiles) {
        for (const tile of row) {
          const semantic = getSemanticTerrainForTile(tile);
          expect(semantic.tileKind).toBe(tile);
        }
      }
    }
  });

  it('validates 30 deterministic seeds across procedural dungeon floors 1..3 (AUX-12.07)', () => {
    for (let seed = 1001; seed <= 1030; seed++) {
      for (const floorId of ['dungeon_1', 'dungeon_2', 'dungeon_3'] as const) {
        const map = createRegionMap(floorId, seed);
        const validation = validateWorldMap(map);
        expect(
          validation.valid,
          `${floorId} seed=${seed} failed: ${validation.errors.join('; ')}`,
        ).toBe(true);
      }
    }
  });
});
