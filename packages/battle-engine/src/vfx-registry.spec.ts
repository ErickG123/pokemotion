import { describe, expect, it } from 'vitest';
import { ELEMENT_DEFAULT_VFX_ROW, MOVE_VFX_REGISTRY, resolveMoveVfx } from './vfx-registry';

describe('VFX Registry', () => {
  it('resolves distinct VFX rows for all starter signature moves', () => {
    const tackle = resolveMoveVfx('tackle');
    const vineWhip = resolveMoveVfx('vine-whip');
    const scratch = resolveMoveVfx('scratch');
    const ember = resolveMoveVfx('ember');
    const flamethrower = resolveMoveVfx('flamethrower');

    expect(tackle.row).not.toBe(scratch.row);
    expect(vineWhip.directional).toBe(true);
    expect(ember.row).not.toBe(flamethrower.row);
    expect(MOVE_VFX_REGISTRY.size).toBeGreaterThanOrEqual(25);
  });

  it('covers all 18 elemental types with base fallback rows', () => {
    const types = [
      'normal',
      'grass',
      'fire',
      'water',
      'electric',
      'ground',
      'poison',
      'flying',
      'rock',
      'ice',
      'psychic',
      'ghost',
      'fairy',
      'dark',
      'dragon',
      'fighting',
      'steel',
      'bug',
    ];
    for (const type of types) {
      expect(ELEMENT_DEFAULT_VFX_ROW[type]).toBeDefined();
      expect(resolveMoveVfx('unknown-move', type).row).toBe(ELEMENT_DEFAULT_VFX_ROW[type]);
    }
  });
});
