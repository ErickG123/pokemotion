import { describe, expect, it } from 'vitest';
import { createRegionMap, REGION_CATALOG } from '@pokemotion/world-engine';
import { buildWorld3D } from '../environment/world-3d-builder';
import { AdaptiveQualityController3D, FrameTelemetryTracker } from './performance-monitor-3d';

describe('performance-monitor-3d & lifecycle (AUX-27)', () => {
  it('computes p50/p95/p99 frame times and switches quality with hysteresis', () => {
    const tracker = new FrameTelemetryTracker(60);
    for (let i = 0; i < 55; i++) tracker.recordFrame(16);
    for (let i = 0; i < 5; i++) tracker.recordFrame(36);
    const summary = tracker.summarize();
    expect(summary.p50Ms).toBe(16);
    expect(summary.p95Ms).toBe(36);
    expect(summary.avgFps).toBeGreaterThan(45);

    const ctrl = new AdaptiveQualityController3D('high', 4000);
    // Too early -> hysteresis blocks immediate switch
    expect(ctrl.evaluate(summary, 1000).changed).toBe(false);
    // After cooldown -> downgrades high -> medium
    const down = ctrl.evaluate(summary, 5000);
    expect(down.changed).toBe(true);
    expect(down.preset.quality).toBe('medium');
    // Immediate next frame blocked by hysteresis
    expect(ctrl.evaluate(summary, 5500).changed).toBe(false);
  });

  it('builds and disposes 20 world scenes cleanly without throwing', () => {
    const meta = REGION_CATALOG[1]!;
    const map = createRegionMap(meta.id, 2002);
    for (let i = 0; i < 20; i++) {
      const built = buildWorld3D(map, meta, 2002 + i);
      expect(built.group.children.length).toBeGreaterThan(0);
      built.dispose();
    }
  });
});
