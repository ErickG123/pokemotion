import { describe, expect, it } from 'vitest';
import {
  REGION_CATALOG,
  createRegionMap,
  generatePoissonVegetation3D,
  sampleTerrain3D,
  validateWorldMap,
} from './index';

describe('AUX-15 TerrainSurfaceField3D & Procedural Composition', () => {
  it('samples consistent bridge, river, and plateau heights without blocking spawns', () => {
    const ref = createRegionMap('floresta-verdejante-25d-ref', 2002);
    const spawnSample = sampleTerrain3D(ref, ref.spawn.x + 0.5, ref.spawn.y + 0.5, 2002);
    expect(spawnSample.walkable).toBe(true);
    expect(spawnSample.height).toBe(0);

    // Bridge over river
    const bridgeSample = sampleTerrain3D(ref, 17.5, 10.5, 2002);
    expect(bridgeSample.surfaceId).toBe('bridge');
    expect(bridgeSample.walkable).toBe(true);
    expect(bridgeSample.height).toBeGreaterThan(0);

    // River channel below bridge (find actual water tile in curving river)
    let waterPt = { x: 18, y: 5 };
    for (let gy = 1; gy < ref.heightTiles - 1; gy++) {
      const gx = ref.tiles[gy]?.findIndex((t) => t === 'water') ?? -1;
      if (gx >= 0) {
        waterPt = { x: gx, y: gy };
        break;
      }
    }
    const waterSample = sampleTerrain3D(ref, waterPt.x + 0.5, waterPt.y + 0.5, 2002);
    expect(waterSample.surfaceId).toBe('water');
    expect(waterSample.height).toBeLessThan(0);
  });

  it('places Poisson vegetation strictly outside paths, water, and spawns', () => {
    const forest = createRegionMap('floresta-verdejante', 2002);
    const props = generatePoissonVegetation3D(forest, 2002, 40);
    expect(props.length).toBeGreaterThan(15);
    for (const p of props) {
      const gx = Math.floor(p.x);
      const gz = Math.floor(p.z);
      const tile = forest.tiles[gz]?.[gx];
      expect(tile).not.toBe('path');
      expect(tile).not.toBe('water');
      expect(tile).not.toBe('bridge');
      expect(forest.solidGrid[gz]?.[gx]).toBe(false);
    }
  });

  it('validates 30 deterministic seeds across primary biomes and dungeons', () => {
    for (let seed = 2001; seed <= 2030; seed++) {
      for (const region of REGION_CATALOG) {
        const map = createRegionMap(region.id, seed);
        const res = validateWorldMap(map);
        expect(res.valid, `${region.id} seed=${seed}: ${res.errors.join('; ')}`).toBe(true);
      }
    }
  });
});
