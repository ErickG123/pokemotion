import {
  clampNormalizedAxis,
  type ActionEdges,
  type ActionName,
  type Direction8,
  type NormalizedLandmark,
  type VisionFrame,
} from '@pokemotion/contracts';

export type HandPoseClass =
  | 'neutral'
  | 'fist'
  | 'open_palm'
  | 'pointing_up'
  | 'pinch'
  | 'thumbs_up'
  | 'thumbs_down'
  | 'peace';

export type DynamicGestureKind =
  'none' | 'swipe_left' | 'swipe_right' | 'swipe_up' | 'swipe_down' | 'circle_cw' | 'circle_ccw';

export type GestureFsmState =
  'neutral' | 'candidate' | 'holding' | 'confirmed' | 'triggered' | 'released' | 'cooldown';

export interface CalibrationProfile {
  readonly dominantHand: 'Right' | 'Left';
  readonly mirrorX: boolean;
  readonly neutralX: number;
  readonly neutralY: number;
  readonly amplitudeRadius: number;
  readonly deadZoneRadius: number;
  readonly sensitivity: number;
  readonly smoothingAlpha: number;
  readonly trackingTimeoutMs: number;
  readonly cooldownMs: number;
  readonly stabilityMs: number;
  readonly minConfidence: number;
  readonly oneHandMode: boolean;
  readonly swapHands: boolean;
}

export const DEFAULT_CALIBRATION_PROFILE: CalibrationProfile = {
  dominantHand: 'Right',
  mirrorX: true,
  neutralX: 0.5,
  neutralY: 0.5,
  amplitudeRadius: 0.2,
  deadZoneRadius: 0.14,
  sensitivity: 1.0,
  smoothingAlpha: 0.35,
  trackingTimeoutMs: 250,
  cooldownMs: 320,
  stabilityMs: 80,
  minConfidence: 0.6,
  oneHandMode: false,
  swapHands: false,
};

export interface GestureSample {
  readonly pose: HandPoseClass;
  readonly action: ActionName | null;
  readonly confidence: number;
  readonly frameTimestampMs: number;
}

export class EmaSmoother2D {
  private x = 0;
  private y = 0;
  private initialized = false;

  update(rawX: number, rawY: number, alpha: number): { x: number; y: number } {
    if (!this.initialized) {
      this.x = rawX;
      this.y = rawY;
      this.initialized = true;
    } else {
      const a = Math.min(1, Math.max(0.05, alpha));
      this.x = a * rawX + (1 - a) * this.x;
      this.y = a * rawY + (1 - a) * this.y;
    }
    return { x: this.x, y: this.y };
  }

  reset(): void {
    this.x = 0;
    this.y = 0;
    this.initialized = false;
  }
}

export function computeJoystickVector(
  palmX: number,
  palmY: number,
  profile: CalibrationProfile,
): { moveX: number; moveY: number; facing: Direction8 } {
  const dx =
    ((palmX - profile.neutralX) / Math.max(0.05, profile.amplitudeRadius)) * profile.sensitivity;
  const dy =
    ((palmY - profile.neutralY) / Math.max(0.05, profile.amplitudeRadius)) * profile.sensitivity;
  const mag = Math.hypot(dx, dy);

  if (mag <= profile.deadZoneRadius) {
    return { moveX: 0, moveY: 0, facing: 's' };
  }

  const clampedMag = Math.min(1, (mag - profile.deadZoneRadius) / (1 - profile.deadZoneRadius));
  const moveX = clampNormalizedAxis((dx / mag) * clampedMag);
  const moveY = clampNormalizedAxis((dy / mag) * clampedMag);

  const horiz = moveX > 0.25 ? 'e' : moveX < -0.25 ? 'w' : '';
  const vert = moveY > 0.25 ? 's' : moveY < -0.25 ? 'n' : '';
  const facing = (`${vert}${horiz}` || 's') as Direction8;

  return { moveX, moveY, facing };
}

function dist2d(a: NormalizedLandmark | undefined, b: NormalizedLandmark | undefined): number {
  if (!a || !b) return 1;
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function classifyHandPose(frame: VisionFrame): GestureSample {
  const lm = frame.landmarks;
  if (lm.length < 21) {
    return { pose: 'neutral', action: null, confidence: 0, frameTimestampMs: frame.timestampMs };
  }

  const wrist = lm[0]!;
  const thumbTip = lm[4]!;
  const indexTip = lm[8]!;
  const middleTip = lm[12]!;
  const ringTip = lm[16]!;
  const pinkyTip = lm[20]!;
  const middleMcp = lm[9]!;

  const palmScale = Math.max(0.04, dist2d(wrist, middleMcp));
  const pinchRatio = dist2d(thumbTip, indexTip) / palmScale;
  if (pinchRatio < 0.35) {
    return {
      pose: 'pinch',
      action: 'interact',
      confidence: frame.confidence,
      frameTimestampMs: frame.timestampMs,
    };
  }

  const thumbExt = dist2d(wrist, thumbTip) / palmScale > 1.25;
  const indexExt = dist2d(wrist, indexTip) / palmScale > 1.45;
  const middleExt = dist2d(wrist, middleTip) / palmScale > 1.45;
  const ringExt = dist2d(wrist, ringTip) / palmScale > 1.35;
  const pinkyExt = dist2d(wrist, pinkyTip) / palmScale > 1.3;

  if (thumbExt && !indexExt && !middleExt && !ringExt && !pinkyExt) {
    const isUp = thumbTip.y < wrist.y - palmScale * 0.25;
    return {
      pose: isUp ? 'thumbs_up' : 'thumbs_down',
      action: isUp ? 'interact' : 'menu',
      confidence: frame.confidence,
      frameTimestampMs: frame.timestampMs,
    };
  }

  if (indexExt && !middleExt && !ringExt && !pinkyExt) {
    return {
      pose: 'pointing_up',
      action: 'targetNext',
      confidence: frame.confidence,
      frameTimestampMs: frame.timestampMs,
    };
  }

  if (!indexExt && !middleExt && !ringExt && !pinkyExt) {
    return {
      pose: 'fist',
      action: 'attack',
      confidence: frame.confidence,
      frameTimestampMs: frame.timestampMs,
    };
  }

  if (indexExt && middleExt && !ringExt && !pinkyExt) {
    return {
      pose: 'peace',
      action: 'dash',
      confidence: frame.confidence,
      frameTimestampMs: frame.timestampMs,
    };
  }

  if (indexExt && middleExt && ringExt && pinkyExt) {
    return {
      pose: 'open_palm',
      action: 'special',
      confidence: frame.confidence,
      frameTimestampMs: frame.timestampMs,
    };
  }

  return {
    pose: 'neutral',
    action: null,
    confidence: frame.confidence,
    frameTimestampMs: frame.timestampMs,
  };
}

export class DynamicGestureBuffer {
  private readonly samples: { x: number; y: number; t: number }[] = [];

  push(x: number, y: number, timestampMs: number): DynamicGestureKind {
    this.samples.push({ x, y, t: timestampMs });
    const cutoff = timestampMs - 320;
    while (this.samples.length > 0 && (this.samples[0]?.t ?? 0) < cutoff) {
      this.samples.shift();
    }
    if (this.samples.length < 4) return 'none';

    const first = this.samples[0]!;
    const last = this.samples[this.samples.length - 1]!;
    const dx = last.x - first.x;
    const dy = last.y - first.y;
    const dtSec = Math.max(0.05, (last.t - first.t) / 1000);
    const speed = Math.hypot(dx, dy) / dtSec;

    if (speed < 0.85) return 'none';
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? 'swipe_right' : 'swipe_left';
    }
    return dy > 0 ? 'swipe_down' : 'swipe_up';
  }

  reset(): void {
    this.samples.length = 0;
  }
}

export class GestureStateMachine {
  private fsmState: GestureFsmState = 'neutral';
  private candidatePose: HandPoseClass = 'neutral';
  private candidateSinceMs = 0;
  private lastTriggerMs = -Infinity;
  private lastRejectionReason: string | null = null;

  getFsmState(): GestureFsmState {
    return this.fsmState;
  }

  getLastRejectionReason(): string | null {
    return this.lastRejectionReason;
  }

  evaluate(
    sample: GestureSample,
    options: {
      cooldownMs: number;
      stabilityMs?: number;
      minConfidence?: number;
      inCalibration?: boolean;
    },
  ): ActionEdges {
    const empty: ActionEdges = {
      interact: false,
      attack: false,
      special: false,
      dash: false,
      targetNext: false,
      menu: false,
    };

    const stabilityMs = options.stabilityMs ?? 60;
    const minConfidence = options.minConfidence ?? 0.55;
    this.lastRejectionReason = null;

    if (options.inCalibration) {
      this.fsmState = 'neutral';
      this.candidatePose = sample.pose;
      this.lastRejectionReason = 'calibration_active';
      return empty;
    }

    if (sample.confidence < minConfidence) {
      this.fsmState = 'neutral';
      this.candidatePose = 'neutral';
      this.lastRejectionReason = 'low_confidence';
      return empty;
    }

    if (!sample.action || sample.pose === 'neutral') {
      this.fsmState = this.fsmState === 'triggered' ? 'released' : 'neutral';
      this.candidatePose = 'neutral';
      return empty;
    }

    if (sample.frameTimestampMs - this.lastTriggerMs < options.cooldownMs) {
      this.fsmState = 'cooldown';
      this.lastRejectionReason = 'cooldown_active';
      return empty;
    }

    if (sample.pose !== this.candidatePose) {
      this.candidatePose = sample.pose;
      this.candidateSinceMs = sample.frameTimestampMs;
      if (stabilityMs > 0) {
        this.fsmState = 'candidate';
        return empty;
      }
    }

    if (this.fsmState === 'triggered') {
      return empty;
    }

    if (sample.frameTimestampMs - this.candidateSinceMs < stabilityMs) {
      this.fsmState = 'holding';
      return empty;
    }

    this.fsmState = 'triggered';
    this.lastTriggerMs = sample.frameTimestampMs;

    return {
      interact: sample.action === 'interact',
      attack: sample.action === 'attack',
      special: sample.action === 'special',
      dash: sample.action === 'dash',
      targetNext: sample.action === 'targetNext',
      menu: sample.action === 'menu',
    };
  }

  reset(): void {
    this.fsmState = 'neutral';
    this.candidatePose = 'neutral';
    this.candidateSinceMs = 0;
    this.lastTriggerMs = -Infinity;
    this.lastRejectionReason = null;
  }
}

export class GestureDebouncer {
  private readonly fsm = new GestureStateMachine();

  evaluate(sample: GestureSample, cooldownMs: number, inCalibration = false): ActionEdges {
    return this.fsm.evaluate(sample, {
      cooldownMs,
      stabilityMs: 0,
      minConfidence: 0.4,
      inCalibration,
    });
  }

  reset(): void {
    this.fsm.reset();
  }
}

export * from './knn';
export * from './registry';
