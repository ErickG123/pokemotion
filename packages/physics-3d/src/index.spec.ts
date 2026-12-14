import { describe, expect, it } from 'vitest';
import { world2dTo3d, world3dTo2d } from './index';

describe('physics-3d coordinate conversions', () => {
  it('converts 2D pixel coordinates (32px/tile) to 3D meters and back cleanly', () => {
    const p3 = world2dTo3d(272, 336, 32);
    expect(p3).toEqual({ x: 8.5, z: 10.5 });
    const p2 = world3dTo2d(p3.x, p3.z, 32);
    expect(p2).toEqual({ worldX: 272, worldY: 336 });
  });
});
