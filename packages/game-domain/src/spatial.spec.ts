import { describe, expect, it } from 'vitest';
import {
  createAttackDirectionSnapshot,
  resolveGroundAnchor,
  tileToWorldCenter,
  vectorToDirection8,
  worldToTile,
} from './spatial';

describe('spatial coordinates, ground anchor & attack direction snapshot', () => {
  it('computes ground anchors separating terrestrial and flying elevation', () => {
    const bulba = resolveGroundAnchor(120, 200, 'terrestrial');
    const zubat = resolveGroundAnchor(120, 200, 'flying');
    expect(bulba.elevationPx).toBe(0);
    expect(zubat.elevationPx).toBeGreaterThan(0);
    expect(bulba.originY).toBe(0.72);
  });

  it('converts world <-> tile coordinates consistently', () => {
    const center = tileToWorldCenter(8, 10, 32);
    expect(center).toEqual({ x: 272, y: 336 });
    expect(worldToTile(center.x, center.y, 32)).toEqual({ x: 8, y: 10 });
  });

  it('resolves all 8 directions and honors mouse aim independently from facing', () => {
    const snap = createAttackDirectionSnapshot('atk-1', 'ember', {
      attackerX: 100,
      attackerY: 100,
      facing: 'n',
      preferredMode: 'mouse',
      mouseWorldX: 200,
      mouseWorldY: 100,
    });
    expect(snap.aimMode).toBe('mouse');
    expect(snap.semanticDirection).toBe('e');
    expect(snap.dirX).toBeCloseTo(1, 3);
    expect(snap.dirY).toBeCloseTo(0, 3);

    expect(vectorToDirection8(1, 1)).toBe('se');
    expect(vectorToDirection8(-1, -1)).toBe('nw');
    expect(vectorToDirection8(0, -1)).toBe('n');
  });
});
