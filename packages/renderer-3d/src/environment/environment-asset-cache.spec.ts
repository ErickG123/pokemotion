import { describe, expect, it } from 'vitest';
import {
  ENVIRONMENT_ASSET_CATALOG,
  cloneEnvironmentModel3D,
  getLoadedEnvironmentAssetCount,
  hasEnvironmentModel3D,
} from './environment-asset-cache';

describe('Environment Asset Catalog (AUX-15.01)', () => {
  it('defines KayKit CC0 entries for core environment categories', () => {
    const ids = new Set(ENVIRONMENT_ASSET_CATALOG.map((e) => e.id));
    expect(ids.has('tree_single_a')).toBe(true);
    expect(ids.has('tree_single_b')).toBe(true);
    expect(ids.has('trees_small')).toBe(true);
    expect(ids.has('rock_single_a')).toBe(true);
    expect(ids.has('chest')).toBe(true);
    expect(ids.has('pillar')).toBe(true);
    expect(ids.has('house_a')).toBe(true);
    for (const entry of ENVIRONMENT_ASSET_CATALOG) {
      expect(entry.source).toBe('KayKitCC0');
      expect(entry.url.startsWith('/assets/3d/environment/kaykit/')).toBe(true);
      expect(entry.targetHeight).toBeGreaterThan(0);
    }
    expect(typeof hasEnvironmentModel3D('tree_single_a')).toBe('boolean');
    expect(cloneEnvironmentModel3D('tree_single_a')).toBeNull();
    expect(getLoadedEnvironmentAssetCount()).toBe(0);
  });
});
