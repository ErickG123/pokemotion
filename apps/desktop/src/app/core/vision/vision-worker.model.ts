import type { Handedness, NormalizedLandmark } from '@pokemotion/contracts';

export type VisionWorkerInbound =
  | {
      readonly type: 'InitializeVision';
      readonly wasmBasePath: string;
      readonly modelAssetPath: string;
      readonly delegate: 'CPU' | 'GPU';
    }
  | {
      readonly type: 'ProcessFrame';
      readonly seq: number;
      readonly timestampMs: number;
      readonly bitmap: ImageBitmap;
    }
  | {
      readonly type: 'ShutdownVision';
    };

export interface WorkerDetectedHand {
  readonly handedness: Handedness;
  readonly confidence: number;
  readonly landmarks: readonly NormalizedLandmark[];
}

export type VisionWorkerOutbound =
  | {
      readonly type: 'VisionInitialized';
      readonly delegate: 'CPU' | 'GPU';
    }
  | {
      readonly type: 'VisionResult';
      readonly seq: number;
      readonly timestampMs: number;
      readonly inferenceLatencyMs: number;
      readonly hands: readonly WorkerDetectedHand[];
    }
  | {
      readonly type: 'VisionError';
      readonly message: string;
    };
