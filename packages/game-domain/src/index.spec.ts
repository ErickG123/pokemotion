import { describe, expect, it } from 'vitest';
import { createNeutralInputIntent } from '@pokemotion/contracts';
import { SeededRng, stepExplorerEntity } from './index';

describe('@pokemotion/game-domain', () => {
  it('produces deterministic sequences from SeededRng', () => {
    const a = new SeededRng(12345);
    const b = new SeededRng(12345);
    expect([a.nextFloat(), a.nextFloat()]).toEqual([b.nextFloat(), b.nextFloat()]);
  });

  it('clamps explorer movement inside world bounds and normalizes diagonal speed', () => {
    const entity = { x: 100, y: 100, facing: 's' as const, speedPxPerSec: 100, tick: 0 };
    const intent = {
      ...createNeutralInputIntent(1, 16),
      source: 'keyboard' as const,
      moveX: 1,
      moveY: 1,
      facing: 'se' as const,
    };
    const next = stepExplorerEntity(entity, intent, 1, { width: 320, height: 240, margin: 16 });
    const dist = Math.hypot(next.x - 100, next.y - 100);
    expect(dist).toBeCloseTo(100, 3);
    expect(next.animState).toBe('walk');
  });

  it('prevents walking through AABB obstacles while allowing axis sliding', () => {
    const entity = { x: 80, y: 100, facing: 'e' as const, speedPxPerSec: 100, tick: 0 };
    const obstacle = { x: 100, y: 80, width: 32, height: 40 };
    const intent = {
      ...createNeutralInputIntent(1, 16),
      source: 'keyboard' as const,
      moveX: 1,
      moveY: 0,
      facing: 'e' as const,
    };
    const next = stepExplorerEntity(
      entity,
      intent,
      0.5,
      { width: 320, height: 240, margin: 16 },
      [obstacle],
      10,
    );
    expect(next.x).toBe(80);
  });
});
