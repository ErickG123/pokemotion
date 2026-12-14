import { describe, expect, it } from 'vitest';
import { MOVES_CATALOG } from '@pokemotion/pokemon-domain';
import {
  applyMoveHit,
  createProjectile,
  getTypeEffectiveness,
  selectNearestValidTarget,
  stepProjectile,
} from './index';

describe('@pokemotion/battle-engine', () => {
  it('computes 18-type effectiveness including immunities', () => {
    expect(getTypeEffectiveness('fire', ['grass'])).toBe(2);
    expect(getTypeEffectiveness('electric', ['ground'])).toBe(0);
    expect(getTypeEffectiveness('ghost', ['normal'])).toBe(0);
    expect(getTypeEffectiveness('fairy', ['dragon'])).toBe(2);
  });

  it('applies STAB, criticals, status, and faint drops without duplicate hits', () => {
    const ember = MOVES_CATALOG.find((m) => m.id === 'ember')!;
    const res = applyMoveHit(
      {
        id: 'player',
        level: 2,
        hp: 100,
        maxHp: 100,
        attack: 17,
        spAttack: 19,
        defense: 10,
        types: ['fire'],
        x: 100,
        y: 100,
        invulnerableUntilMs: 0,
      },
      {
        id: 'wild-1',
        level: 1,
        hp: 20,
        maxHp: 20,
        attack: 10,
        defense: 8,
        spDefense: 8,
        types: ['grass'],
        x: 130,
        y: 100,
        invulnerableUntilMs: 0,
      },
      ember,
      1000,
      0.05,
    );

    expect(res.hit).toBe(true);
    expect(res.stabApplied).toBe(true);
    expect(res.critical).toBe(true);
    expect(res.effectiveness).toBe(2);
    expect(res.appliedStatus).toBe('burn');
    expect(res.fainted).toBe(true);
  });

  it('selects nearest alive target and advances projectiles', () => {
    const target = selectNearestValidTarget(
      100,
      100,
      [
        { instanceId: 'dead', hp: 0, x: 105, y: 100 },
        { instanceId: 'alive', hp: 30, x: 140, y: 100 },
      ],
      null,
      150,
    );
    expect(target?.instanceId).toBe('alive');

    const razor = MOVES_CATALOG.find((m) => m.id === 'razor_leaf')!;
    const proj = createProjectile('atk-1', 'player', true, razor, 100, 100, 1, 0);
    const moved = stepProjectile(proj, 0.1);
    expect(moved.x).toBeGreaterThan(100);
    expect(moved.remainingRangePx).toBeLessThan(razor.rangePx);
  });
});
