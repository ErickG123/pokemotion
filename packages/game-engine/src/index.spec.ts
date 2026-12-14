import { describe, expect, it } from 'vitest';
import { createNeutralInputIntent } from '@pokemotion/contracts';
import { FIXED_STEP_MS, FixedStepExplorerSimulation } from './index';

describe('@pokemotion/game-engine', () => {
  it('executes deterministic fixed steps and clamps excessive frame deltas', () => {
    const sim = new FixedStepExplorerSimulation(
      { x: 100, y: 100, facing: 's', speedPxPerSec: 120, tick: 0 },
      { width: 480, height: 320, margin: 16 },
    );

    const res = sim.advance(FIXED_STEP_MS * 2.5, (tick) => ({
      ...createNeutralInputIntent(tick, tick * FIXED_STEP_MS),
      source: 'keyboard',
      moveX: 1,
      facing: 'e',
    }));

    expect(res.stepsExecuted).toBe(2);
    expect(res.current.tick).toBe(2);
    expect(res.current.x).toBeGreaterThan(100);
    expect(res.interpolationAlpha).toBeCloseTo(0.5, 4);
  });
});
