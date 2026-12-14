import { describe, expect, it } from 'vitest';
import { computeDeterministicDepth, evaluateCanopyOcclusion } from './depth-sorting';

describe('AUX-12.03 deterministic Y-sorting and canopy occlusion', () => {
  it('breaks depth ties deterministically without flicker', () => {
    const dPlayer = computeDeterministicDepth(320, 2, 0);
    const dWild = computeDeterministicDepth(320, 1, 3);
    const dProp = computeDeterministicDepth(320, 0, 1);
    expect(dPlayer).toBeGreaterThan(dWild);
    expect(dWild).toBeGreaterThan(dProp);
  });

  it('activates occlusion behind canopy and applies hysteresis on exit', () => {
    const trees = [{ id: 't1', baseX: 200, baseY: 200, halfWidth: 22, topHeight: 40 }];
    // In front of tree (y > baseY) -> not occluded
    expect(evaluateCanopyOcclusion(200, 210, trees, new Set()).has('t1')).toBe(false);
    // Behind tree base (y < baseY) -> occluded
    const occ1 = evaluateCanopyOcclusion(200, 180, trees, new Set());
    expect(occ1.has('t1')).toBe(true);
    // Just inside hysteresis exit margin (halfWidth + 4) -> stays occluded
    const occ2 = evaluateCanopyOcclusion(225, 180, trees, occ1);
    expect(occ2.has('t1')).toBe(true);
    // Outside exit margin -> restored
    const occ3 = evaluateCanopyOcclusion(240, 180, trees, occ2);
    expect(occ3.has('t1')).toBe(false);
  });
});
