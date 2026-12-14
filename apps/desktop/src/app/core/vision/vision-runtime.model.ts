import type { Direction8, InputIntent, NormalizedLandmark } from '@pokemotion/contracts';
import type { HandPoseClass } from '@pokemotion/gesture-engine';

export type VisionPipelineState =
  | 'disabled'
  | 'awaiting_permission'
  | 'initializing'
  | 'loading_model'
  | 'ready'
  | 'tracking'
  | 'no_hand'
  | 'low_confidence'
  | 'error'
  | 'disconnected';

export interface VisionTimelineEvent {
  readonly timestampMs: number;
  readonly kind:
    | 'camera_started'
    | 'model_loaded'
    | 'hand_detected'
    | 'gesture_recognized'
    | 'tracking_lost'
    | 'camera_stopped'
    | 'error';
  readonly detail: string;
}

export interface VisionOverlaySnapshot {
  readonly state: VisionPipelineState;
  readonly delegate: string;
  readonly deviceLabel: string | null;
  readonly errorDetail: string | null;
  readonly captureFps: number;
  readonly inferenceFps: number;
  readonly p50LatencyMs: number;
  readonly p95LatencyMs: number;
  readonly droppedFrames: number;
  readonly inFlight: boolean;
  readonly handsDetected: number;
  readonly trackedHandedness: string;
  readonly confidence: number;
  readonly pose: HandPoseClass;
  readonly moveX: number;
  readonly moveY: number;
  readonly facing: Direction8;
  readonly landmarks: readonly NormalizedLandmark[];
  readonly palmX: number;
  readonly palmY: number;
}

export interface VisionRuntimeHandle {
  getLatestIntent(tick: number, nowMs: number): InputIntent | null;
}
