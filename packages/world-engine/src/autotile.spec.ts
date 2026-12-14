import { describe, expect, it } from 'vitest';
import {
  BLOB_47_MASKS,
  computeBlobMask8,
  computeCardinalMask4,
  getBlob47FrameIndex,
  normalizeBlobMask,
} from './autotile';
import { createRegionMap, generateProceduralDungeon, validateWorldMap } from './index';

describe('autotile & multi-seed connectivity', () => {
  it('normalizes all 256 raw 8-neighbor configurations into the 47 canonical blob masks', () => {
    const unique = new Set<number>();
    for (let raw = 0; raw < 256; raw++) {
      const normalized = normalizeBlobMask(raw);
      unique.add(normalized);
      expect(BLOB_47_MASKS).toContain(normalized);
      expect(getBlob47FrameIndex(normalized)).toBeGreaterThanOrEqual(0);
    }
    expect(unique.size).toBe(47);
  });

  it('computes 4-bit cardinal masks and 8-bit blob masks accurately on borders and islands', () => {
    const grid = [
      ['path', 'path', 'grass'],
      ['grass', 'path', 'grass'],
      ['grass', 'grass', 'grass'],
    ];
    expect(computeCardinalMask4(grid, 1, 0, (t) => t === 'path')).toBe(4 | 8); // S + W
    expect(computeCardinalMask4(grid, 1, 1, (t) => t === 'path')).toBe(1); // N only

    const wallGrid = [
      ['wall', 'wall'],
      ['wall', 'floor'],
    ];
    expect(computeBlobMask8(wallGrid, 0, 0, (t) => t === 'wall', true)).toBe(255 & ~128);
  });

  it('validates connectivity across 20 seeds for procedural dungeons and all 5 regions', () => {
    for (const regionId of [
      'vila-inicial',
      'floresta-verdejante',
      'clareira-dos-ventos',
      'rio-cristalino',
      'caverna-rochosa',
    ] as const) {
      const map = createRegionMap(regionId, 2002);
      const result = validateWorldMap(map);
      expect(result.valid).toBe(true);
    }

    for (let seed = 100; seed < 120; seed++) {
      for (const floor of [1, 2, 3]) {
        const dun = generateProceduralDungeon(seed, floor);
        const result = validateWorldMap(dun);
        expect(result.valid).toBe(true);
      }
    }
  });
});
