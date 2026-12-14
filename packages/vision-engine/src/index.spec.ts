import { describe, expect, it } from 'vitest';
import {
  HandTracker,
  LatestOnlyFrameQueue,
  computePercentile,
  transformMirrorLandmarks,
} from './index';

describe('@pokemotion/vision-engine', () => {
  it('retains only the latest monotonic frame and drops stale frames', () => {
    const queue = new LatestOnlyFrameQueue<{ timestampMs: number; seq: number }>();
    expect(queue.push({ timestampMs: 100, seq: 1 })).toBe(true);
    expect(queue.push({ timestampMs: 90, seq: 0 })).toBe(false);
    expect(queue.push({ timestampMs: 120, seq: 2 })).toBe(true);

    const consumed = queue.consume();
    expect(consumed?.seq).toBe(2);
    expect(queue.consume()).toBeNull();
    expect(queue.getDroppedCount()).toBe(2);
  });

  it('tracks up to 2 hands with continuity and single mirror transform', () => {
    const tracker = new HandTracker();
    const makeHand = (x: number) => Array.from({ length: 21 }, () => ({ x, y: 0.5, z: 0 }));

    const f1 = tracker.update(
      [{ handedness: 'Right', confidence: 0.95, landmarks: makeHand(0.2) }],
      100,
      true,
      'hand-v1',
    );
    expect(f1[0]?.landmarks[0]?.x).toBeCloseTo(0.8, 4);

    const f2 = tracker.update(
      [{ handedness: 'Right', confidence: 0.92, landmarks: makeHand(0.22) }],
      133,
      true,
      'hand-v1',
    );
    expect(f2[0]?.trackedId).toBe(f1[0]?.trackedId);
    expect(computePercentile([10, 20, 30, 40], 95)).toBe(40);
    expect(transformMirrorLandmarks([{ x: 0.25, y: 0.5, z: 0 }], false)[0]?.x).toBe(0.25);
  });
});
