/// <reference lib="webworker" />
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import type { Handedness, NormalizedLandmark } from '@pokemotion/contracts';
import type {
  VisionWorkerInbound,
  VisionWorkerOutbound,
  WorkerDetectedHand,
} from './vision-worker.model';

let handLandmarker: HandLandmarker | null = null;
let lastTimestampMs = 0;

function post(msg: VisionWorkerOutbound): void {
  postMessage(msg);
}

addEventListener('message', async (event: MessageEvent<VisionWorkerInbound>) => {
  const msg = event.data;

  if (msg.type === 'InitializeVision') {
    try {
      const vision = await FilesetResolver.forVisionTasks(msg.wasmBasePath);
      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: msg.modelAssetPath,
          delegate: msg.delegate,
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      post({ type: 'VisionInitialized', delegate: msg.delegate });
    } catch (err) {
      post({
        type: 'VisionError',
        message: err instanceof Error ? err.message : 'Worker MediaPipe init failed',
      });
    }
    return;
  }

  if (msg.type === 'ProcessFrame') {
    try {
      if (!handLandmarker) {
        return;
      }
      const monotonicTs = Math.max(lastTimestampMs + 1, Math.round(msg.timestampMs));
      lastTimestampMs = monotonicTs;

      const t0 = performance.now();
      const result = handLandmarker.detectForVideo(msg.bitmap, monotonicTs);
      const latency = Math.round((performance.now() - t0) * 10) / 10;

      const hands: WorkerDetectedHand[] = (result.landmarks ?? []).map((lm, idx) => {
        const cat = result.handedness?.[idx]?.[0]?.categoryName;
        const handedness: Handedness = cat === 'Left' || cat === 'Right' ? cat : 'Unknown';
        return {
          handedness,
          confidence: result.handedness?.[idx]?.[0]?.score ?? 0.8,
          landmarks: lm as NormalizedLandmark[],
        };
      });

      post({
        type: 'VisionResult',
        seq: msg.seq,
        timestampMs: msg.timestampMs,
        inferenceLatencyMs: latency,
        hands,
      });
    } catch (err) {
      post({
        type: 'VisionError',
        message: err instanceof Error ? err.message : 'Worker detectForVideo failed',
      });
    } finally {
      msg.bitmap.close();
    }
    return;
  }

  if (msg.type === 'ShutdownVision') {
    handLandmarker?.close();
    handLandmarker = null;
  }
});
