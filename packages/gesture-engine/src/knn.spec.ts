import { describe, expect, it } from 'vitest';
import { KnnGestureModel, type LabeledGestureExample } from './knn';
import { MetricsRingBuffer } from '../../vision-engine/src/observatory';

describe('EXP-17 Observatory & EXP-18 KnnGestureModel', () => {
  it('computes Observatory summary and exports sanitized JSON', () => {
    const ring = new MetricsRingBuffer(10);
    ring.push({
      timestampMs: 100,
      gameFps: 60,
      captureFps: 30,
      inferenceLatencyMs: 12,
      droppedFrames: 1,
      entityCount: 5,
    });
    ring.push({
      timestampMs: 200,
      gameFps: 60,
      captureFps: 30,
      inferenceLatencyMs: 24,
      droppedFrames: 2,
      entityCount: 5,
    });
    const summary = ring.summarize();
    expect(summary.avgGameFps).toBe(60);
    expect(summary.p95LatencyMs).toBe(24);
    expect(ring.exportSanitizedJson()).toContain('"schemaVersion": "1.0.0"');
  });

  it('trains KnnGestureModel with sample gate, round-trips JSON, and rejects invalid JSON', () => {
    const examples: LabeledGestureExample[] = [
      ...Array.from({ length: 5 }, (_, i) => ({
        sessionId: 's1',
        label: 'fist' as const,
        features: [0.1 + i * 0.01, 0.1],
      })),
      ...Array.from({ length: 5 }, (_, i) => ({
        sessionId: 's2',
        label: 'open_palm' as const,
        features: [0.9 + i * 0.01, 0.9],
      })),
    ];

    const model = KnnGestureModel.trainWithGate(examples, 3, 5);
    expect(model.predict([0.12, 0.1]).label).toBe('fist');

    const reloaded = KnnGestureModel.fromJson(model.toJson());
    expect(reloaded.predict([0.92, 0.9]).label).toBe('open_palm');

    expect(() => KnnGestureModel.trainWithGate(examples.slice(0, 2), 3, 5)).toThrow(/Insufficient/);
    expect(() => KnnGestureModel.fromJson('{"schemaVersion":99}')).toThrow(/Invalid/);
  });
});
