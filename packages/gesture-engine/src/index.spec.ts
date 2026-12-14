import { describe, expect, it } from 'vitest';
import { type NormalizedLandmark, type VisionFrame } from '@pokemotion/contracts';
import {
  DEFAULT_CALIBRATION_PROFILE,
  DynamicGestureBuffer,
  GestureDebouncer,
  GestureStateMachine,
  classifyHandPose,
  computeJoystickVector,
} from './index';

function makeFistLandmarks(): NormalizedLandmark[] {
  const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  lm[0] = { x: 0.5, y: 0.7, z: 0 };
  lm[9] = { x: 0.5, y: 0.5, z: 0 };
  lm[4] = { x: 0.42, y: 0.58, z: 0 };
  lm[8] = { x: 0.52, y: 0.58, z: 0 };
  lm[12] = { x: 0.5, y: 0.58, z: 0 };
  lm[16] = { x: 0.48, y: 0.58, z: 0 };
  lm[20] = { x: 0.46, y: 0.58, z: 0 };
  return lm;
}

describe('@pokemotion/gesture-engine', () => {
  it('ignores movement inside deadZone and normalizes diagonal output', () => {
    const dead = computeJoystickVector(0.51, 0.51, DEFAULT_CALIBRATION_PROFILE);
    expect(dead.moveX).toBe(0);
    expect(dead.moveY).toBe(0);

    const diag = computeJoystickVector(0.75, 0.75, DEFAULT_CALIBRATION_PROFILE);
    expect(Math.hypot(diag.moveX, diag.moveY)).toBeLessThanOrEqual(1.0001);
    expect(diag.facing).toBe('se');
  });

  it('triggers attack once per held fist gesture and suppresses during calibration', () => {
    const frame: VisionFrame = {
      timestampMs: 1000,
      trackedId: 1,
      handedness: 'Right',
      confidence: 0.95,
      landmarks: makeFistLandmarks(),
      quality: 0.95,
      modelVersion: 'v1',
    };

    const sample = classifyHandPose(frame);
    expect(sample.pose).toBe('fist');

    const debouncer = new GestureDebouncer();
    expect(debouncer.evaluate(sample, 300, true).attack).toBe(false);
    debouncer.reset();

    expect(debouncer.evaluate(sample, 300, false).attack).toBe(true);
    expect(debouncer.evaluate({ ...sample, frameTimestampMs: 1400 }, 300, false).attack).toBe(
      false,
    );
  });

  it('enforces GestureStateMachine stability window and DynamicGestureBuffer swipes', () => {
    const fsm = new GestureStateMachine();
    const s1 = {
      pose: 'fist' as const,
      action: 'attack' as const,
      confidence: 0.9,
      frameTimestampMs: 100,
    };
    expect(fsm.evaluate(s1, { cooldownMs: 300, stabilityMs: 60 }).attack).toBe(false);
    expect(fsm.getFsmState()).toBe('candidate');

    const s2 = { ...s1, frameTimestampMs: 170 };
    expect(fsm.evaluate(s2, { cooldownMs: 300, stabilityMs: 60 }).attack).toBe(true);
    expect(fsm.getFsmState()).toBe('triggered');

    const dyn = new DynamicGestureBuffer();
    dyn.push(0.2, 0.5, 100);
    dyn.push(0.35, 0.5, 150);
    dyn.push(0.5, 0.5, 200);
    expect(dyn.push(0.7, 0.5, 250)).toBe('swipe_right');
  });
});
