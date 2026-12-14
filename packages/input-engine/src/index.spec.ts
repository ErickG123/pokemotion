import { describe, expect, it } from 'vitest';
import { createNeutralInputIntent } from '@pokemotion/contracts';
import { InputRouter, KeyboardInputAdapter, ReplayInputAdapter } from './index';

describe('@pokemotion/input-engine', () => {
  it('maps WASD and arrow keys to normalized axes and edge-triggered actions', () => {
    const adapter = new KeyboardInputAdapter();
    adapter.setKey('KeyD', true);
    adapter.setKey('Space', true);

    const first = adapter.sample(1, 16);
    expect(first.moveX).toBe(1);
    expect(first.moveY).toBe(0);
    expect(first.facing).toBe('e');
    expect(first.actions.attack).toBe(true);

    const held = adapter.sample(2, 32);
    expect(held.actions.attack).toBe(false);
  });

  it('arbitrates between keyboard and vision without summing vectors and neutralizes stale tracking', () => {
    const router = new InputRouter();
    const kb = { ...createNeutralInputIntent(1, 1000), source: 'keyboard' as const, moveX: 1 };
    const staleVision = {
      ...createNeutralInputIntent(1, 500),
      source: 'vision' as const,
      moveX: -1,
    };

    const webcamNeutral = router.arbitrate({
      mode: 'webcam',
      tick: 2,
      nowMs: 1000,
      paused: false,
      trackingTtlMs: 250,
      keyboardIntent: kb,
      keyboardActive: false,
      visionIntent: staleVision,
    });
    expect(webcamNeutral.source).toBe('neutral');

    const hybridKbWins = router.arbitrate({
      mode: 'hybrid',
      tick: 3,
      nowMs: 1000,
      paused: false,
      trackingTtlMs: 250,
      keyboardIntent: kb,
      keyboardActive: true,
      visionIntent: { ...staleVision, timestampMs: 990 },
    });
    expect(hybridKbWins.moveX).toBe(1);

    const replay = new ReplayInputAdapter([kb]);
    expect(replay.next(10, 2000).moveX).toBe(1);
  });
});
