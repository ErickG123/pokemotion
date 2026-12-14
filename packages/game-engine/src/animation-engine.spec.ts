import { describe, expect, it } from 'vitest';
import { AnimationPriorityController, resolvePmdAnimationForState } from './animation-engine';

describe('@pokemotion/game-engine AnimationEngine (AUX-03.11..13)', () => {
  it('enforces animation priority so walk cannot overwrite attack and faint cannot be interrupted', () => {
    const ctrl = new AnimationPriorityController();
    expect(ctrl.request('basic_attack', 1000, 260)).toBe('basic_attack');
    expect(ctrl.request('walk', 1100, 0)).toBe('basic_attack');
    expect(ctrl.request('faint', 1120, 1000)).toBe('faint');
    expect(ctrl.request('hurt', 1200, 200)).toBe('faint');
    expect(ctrl.request('idle', 2200, 0)).toBe('idle');
  });

  it('resolves PMD animations with explicit fallback without defaulting everything to Walk', () => {
    const res = resolvePmdAnimationForState('special_attack', ['Idle', 'Walk', 'Attack']);
    expect(res.pmdAnim).toBe('Attack');
    expect(res.usedFallback).toBe(true);
  });
});
