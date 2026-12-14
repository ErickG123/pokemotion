import { describe, expect, it } from 'vitest';
import { resolveFootstepSurface, resolveFootstepTone, SpatialAudioPlanner } from './spatial-audio';

describe('SpatialAudioPlanner (AUX-24)', () => {
  it('attenuates gain by distance, pans stereo and maps surfaces cleanly', () => {
    const planner = new SpatialAudioPlanner(12, 2.5, 18);
    planner.setListener(10, 0, 10);

    const near = planner.computeSpatialMix(10, 0, 10);
    expect(near.audible).toBe(true);
    expect(near.gain).toBeCloseTo(1, 2);
    expect(near.pan).toBe(0);

    const rightFar = planner.computeSpatialMix(16, 0, 10);
    expect(rightFar.audible).toBe(true);
    expect(rightFar.gain).toBeLessThan(near.gain);
    expect(rightFar.pan).toBeGreaterThan(0.5);

    const outOfRange = planner.computeSpatialMix(40, 0, 10);
    expect(outOfRange.audible).toBe(false);

    expect(resolveFootstepSurface('bridge')).toBe('wood');
    expect(resolveFootstepSurface('water')).toBe('water');
    expect(resolveFootstepSurface('cliff')).toBe('stone');
    expect(resolveFootstepTone('wood').freqHz).toBeGreaterThan(resolveFootstepTone('grass').freqHz);
  });

  it('caps active voices across 20 simultaneous emitters', () => {
    const planner = new SpatialAudioPlanner(12);
    for (let i = 0; i < 20; i++) {
      planner.tryAllocateVoice(
        {
          id: `v-${i}`,
          x: i,
          y: 0,
          z: 0,
          priority: 1,
          expiresAtMs: 1000,
        },
        100,
      );
    }
    expect(planner.activeVoiceCount).toBe(12);
    planner.clear();
    expect(planner.activeVoiceCount).toBe(0);
  });
});
