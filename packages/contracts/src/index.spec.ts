import { describe, expect, it } from 'vitest';
import { clampNormalizedAxis, createNeutralInputIntent } from './index';

describe('@pokemotion/contracts', () => {
  it('clamps normalized axis values safely', () => {
    expect(clampNormalizedAxis(-2)).toBe(-1);
    expect(clampNormalizedAxis(2)).toBe(1);
    expect(clampNormalizedAxis(0.5)).toBe(0.5);
    expect(clampNormalizedAxis(Number.NaN)).toBe(0);
  });

  it('creates neutral input intent without active actions', () => {
    const intent = createNeutralInputIntent(42, 1000);
    expect(intent.tick).toBe(42);
    expect(intent.source).toBe('neutral');
    expect(intent.moveX).toBe(0);
    expect(intent.moveY).toBe(0);
    expect(intent.actions.attack).toBe(false);
  });
});
