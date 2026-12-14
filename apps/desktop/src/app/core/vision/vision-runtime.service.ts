import { Injectable, inject, signal } from '@angular/core';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import {
  type Direction8,
  type Handedness,
  type InputIntent,
  type NormalizedLandmark,
} from '@pokemotion/contracts';
import {
  EmaSmoother2D,
  GestureStateMachine,
  classifyHandPose,
  computeJoystickVector,
} from '@pokemotion/gesture-engine';
import {
  HandTracker,
  MetricsRingBuffer,
  type RawDetectedHand,
  computePalmCenter,
  computePercentile,
} from '@pokemotion/vision-engine';
import { CalibrationService } from '../calibration/calibration.service';
import {
  type VisionOverlaySnapshot,
  type VisionPipelineState,
  type VisionTimelineEvent,
} from './vision-runtime.model';
import { type VisionWorkerInbound, type VisionWorkerOutbound } from './vision-worker.model';

const INITIAL_OVERLAY: VisionOverlaySnapshot = {
  state: 'disabled',
  delegate: 'none',
  deviceLabel: null,
  errorDetail: null,
  captureFps: 0,
  inferenceFps: 0,
  p50LatencyMs: 0,
  p95LatencyMs: 0,
  droppedFrames: 0,
  inFlight: false,
  handsDetected: 0,
  trackedHandedness: 'None',
  confidence: 0,
  pose: 'neutral',
  moveX: 0,
  moveY: 0,
  facing: 's',
  landmarks: [],
  palmX: 0.5,
  palmY: 0.5,
};

interface VideoFrameCallbackCapable {
  requestVideoFrameCallback?: (cb: (now: number) => void) => number;
  cancelVideoFrameCallback?: (id: number) => void;
}

@Injectable({ providedIn: 'root' })
export class VisionRuntimeService {
  private readonly calibration = inject(CalibrationService);

  private stream: MediaStream | null = null;
  private videoEl: HTMLVideoElement | null = null;
  private worker: Worker | null = null;
  private workerReady = false;
  private mainFallbackLandmarker: HandLandmarker | null = null;
  private rafId: number | null = null;
  private rvfcId: number | null = null;
  private lastVideoTime = -1;
  private lastInferenceDispatchMs = 0;
  private lastUiEmitMs = 0;
  private inFlight = false;
  private seq = 0;
  private droppedFrames = 0;
  private captureCount = 0;
  private inferenceCount = 0;
  private fpsWindowStartMs = 0;
  private measuredCaptureFps = 0;
  private measuredInferenceFps = 0;
  private latestVisionIntent: InputIntent | null = null;
  private lastMonotonicMainTs = 0;

  private readonly tracker = new HandTracker();
  private readonly smoother = new EmaSmoother2D();
  private readonly gestureFsm = new GestureStateMachine();
  private readonly latencySamples: number[] = [];
  private readonly metricsRing = new MetricsRingBuffer(300);

  private readonly overlaySignal = signal<VisionOverlaySnapshot>(INITIAL_OVERLAY);
  private readonly timelineSignal = signal<readonly VisionTimelineEvent[]>([]);

  readonly overlay = this.overlaySignal.asReadonly();
  readonly timeline = this.timelineSignal.asReadonly();

  getMetricsBuffer(): MetricsRingBuffer {
    return this.metricsRing;
  }

  getLatestVisionIntent(): InputIntent | null {
    return this.latestVisionIntent;
  }

  async start(deviceId?: string): Promise<boolean> {
    this.stop();
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      this.setState('error', 'navigator.mediaDevices.getUserMedia unavailable');
      this.pushEvent('error', 'getUserMedia unavailable');
      return false;
    }

    this.setState('awaiting_permission', null);

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 },
          facingMode: deviceId ? undefined : 'user',
        },
        audio: false,
      });

      const track = this.stream.getVideoTracks()[0];
      if (track) {
        track.addEventListener('ended', () => {
          this.pushEvent('camera_stopped', 'Video track ended');
          this.stop('disconnected');
        });
      }

      this.setState('initializing', null, track?.label ?? 'Webcam');
      this.pushEvent('camera_started', track?.label ?? 'Webcam');

      this.videoEl = document.createElement('video');
      this.videoEl.playsInline = true;
      this.videoEl.muted = true;
      this.videoEl.srcObject = this.stream;
      await this.videoEl.play();

      this.setState('loading_model', null, track?.label ?? 'Webcam');
      await this.initializeInferenceBackend();

      this.fpsWindowStartMs = performance.now();
      this.setState('ready', null, track?.label ?? 'Webcam');
      this.scheduleNextFrame();
      return true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Camera or model initialization failed';
      this.setState('error', msg);
      this.pushEvent('error', msg);
      this.releaseStream();
      return false;
    }
  }

  stop(finalState: VisionPipelineState = 'disabled'): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.rvfcId !== null && this.videoEl) {
      const rvfc = this.videoEl as unknown as VideoFrameCallbackCapable;
      rvfc.cancelVideoFrameCallback?.(this.rvfcId);
      this.rvfcId = null;
    }
    if (this.worker) {
      const shutdown: VisionWorkerInbound = { type: 'ShutdownVision' };
      this.worker.postMessage(shutdown);
      this.worker.terminate();
      this.worker = null;
      this.workerReady = false;
    }
    this.releaseStream();
    this.inFlight = false;
    this.droppedFrames = 0;
    this.tracker.reset();
    this.smoother.reset();
    this.gestureFsm.reset();
    this.latestVisionIntent = null;
    this.overlaySignal.set({ ...INITIAL_OVERLAY, state: finalState });
  }

  getStream(): MediaStream | null {
    return this.stream;
  }

  private async initializeInferenceBackend(): Promise<void> {
    if (typeof Worker !== 'undefined' && typeof createImageBitmap === 'function') {
      try {
        const ok = await this.initWorker();
        if (ok) {
          this.overlaySignal.update((o) => ({ ...o, delegate: 'worker-cpu' }));
          this.pushEvent('model_loaded', 'hand_landmarker.task (WebWorker CPU)');
          return;
        }
      } catch {
        // Fall through to main-thread MediaPipe fallback
      }
    }

    if (!this.mainFallbackLandmarker) {
      const vision = await FilesetResolver.forVisionTasks('/assets/wasm/mediapipe');
      this.mainFallbackLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/assets/models/hand_landmarker.task',
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    }
    this.overlaySignal.update((o) => ({ ...o, delegate: 'main-cpu' }));
    this.pushEvent('model_loaded', 'hand_landmarker.task (MainThread CPU Fallback)');
  }

  private initWorker(): Promise<boolean> {
    return new Promise((resolve) => {
      const worker = new Worker(new URL('./vision.worker', import.meta.url), { type: 'module' });
      const timeout = setTimeout(() => {
        worker.terminate();
        resolve(false);
      }, 6000);

      worker.onmessage = (ev: MessageEvent<VisionWorkerOutbound>) => {
        const data = ev.data;
        if (data.type === 'VisionInitialized') {
          clearTimeout(timeout);
          this.worker = worker;
          this.workerReady = true;
          resolve(true);
        } else if (data.type === 'VisionResult') {
          this.inFlight = false;
          this.handleDetectionResult(data.hands, data.timestampMs, data.inferenceLatencyMs);
        } else if (data.type === 'VisionError') {
          this.inFlight = false;
          if (!this.workerReady) {
            clearTimeout(timeout);
            worker.terminate();
            resolve(false);
          } else {
            this.pushEvent('error', data.message);
          }
        }
      };

      worker.onerror = () => {
        clearTimeout(timeout);
        this.inFlight = false;
        worker.terminate();
        resolve(false);
      };

      const initMsg: VisionWorkerInbound = {
        type: 'InitializeVision',
        wasmBasePath: `${location.origin}/assets/wasm/mediapipe`,
        modelAssetPath: `${location.origin}/assets/models/hand_landmarker.task`,
        delegate: 'CPU',
      };
      worker.postMessage(initMsg);
    });
  }

  private scheduleNextFrame(): void {
    if (!this.videoEl) return;
    const rvfc = this.videoEl as unknown as VideoFrameCallbackCapable;
    if (typeof rvfc.requestVideoFrameCallback === 'function') {
      this.rvfcId = rvfc.requestVideoFrameCallback((now) => {
        this.onVideoFrame(now);
        this.scheduleNextFrame();
      });
      return;
    }

    const step = (now: number) => {
      this.onVideoFrame(now);
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  private onVideoFrame(nowMs: number): void {
    if (!this.videoEl || this.videoEl.readyState < 2) return;
    if (this.videoEl.currentTime === this.lastVideoTime) return;
    this.lastVideoTime = this.videoEl.currentTime;
    this.captureCount += 1;

    if (nowMs - this.fpsWindowStartMs >= 1000) {
      this.measuredCaptureFps = this.captureCount;
      this.measuredInferenceFps = this.inferenceCount;
      this.captureCount = 0;
      this.inferenceCount = 0;
      this.fpsWindowStartMs = nowMs;
    }

    // Backpressure: max 1 inference in flight and adaptive ~24-30 FPS cap
    if (this.inFlight || nowMs - this.lastInferenceDispatchMs < 33) {
      this.droppedFrames += 1;
      return;
    }
    this.lastInferenceDispatchMs = nowMs;

    if (this.worker && this.workerReady) {
      this.inFlight = true;
      const video = this.videoEl;
      createImageBitmap(video)
        .then((bitmap) => {
          if (!this.worker || !this.workerReady) {
            bitmap.close();
            this.inFlight = false;
            return;
          }
          this.seq += 1;
          const msg: VisionWorkerInbound = {
            type: 'ProcessFrame',
            seq: this.seq,
            timestampMs: nowMs,
            bitmap,
          };
          this.worker.postMessage(msg, [bitmap]);
        })
        .catch(() => {
          this.inFlight = false;
        });
      return;
    }

    if (this.mainFallbackLandmarker) {
      this.inFlight = true;
      try {
        const monotonicTs = Math.max(this.lastMonotonicMainTs + 1, Math.round(nowMs));
        this.lastMonotonicMainTs = monotonicTs;
        const t0 = performance.now();
        const result = this.mainFallbackLandmarker.detectForVideo(this.videoEl, monotonicTs);
        const latency = Math.round((performance.now() - t0) * 10) / 10;
        const hands: RawDetectedHand[] = (result.landmarks ?? []).map((lm, idx) => {
          const cat = result.handedness?.[idx]?.[0]?.categoryName;
          const handedness: Handedness = cat === 'Left' || cat === 'Right' ? cat : 'Unknown';
          return {
            handedness,
            confidence: result.handedness?.[idx]?.[0]?.score ?? 0.8,
            landmarks: lm as NormalizedLandmark[],
          };
        });
        this.handleDetectionResult(hands, nowMs, latency);
      } finally {
        this.inFlight = false;
      }
    }
  }

  private handleDetectionResult(
    rawHands: readonly RawDetectedHand[],
    timestampMs: number,
    latency: number,
  ): void {
    this.inferenceCount += 1;
    this.latencySamples.push(latency);
    if (this.latencySamples.length > 120) {
      this.latencySamples.shift();
    }

    const cal = this.calibration.profile();
    const frames = this.tracker.update(rawHands, timestampMs, cal.mirrorX, 'hand_landmarker_v1');

    if (frames.length === 0) {
      this.latestVisionIntent = null;
      this.emitThrottledOverlay(timestampMs, {
        state: 'no_hand',
        handsDetected: 0,
        landmarks: [],
        moveX: 0,
        moveY: 0,
        pose: 'neutral',
        p50LatencyMs: computePercentile(this.latencySamples, 50),
        p95LatencyMs: computePercentile(this.latencySamples, 95),
        captureFps: this.measuredCaptureFps,
        inferenceFps: this.measuredInferenceFps,
        droppedFrames: this.droppedFrames,
        inFlight: this.inFlight,
      });
      return;
    }

    const moveHand = frames.find((f) => f.handedness === cal.dominantHand) ?? frames[0]!;
    const actionHand =
      cal.oneHandMode || frames.length === 1
        ? moveHand
        : (frames.find((f) => f.trackedId !== moveHand.trackedId) ?? moveHand);

    const rawPalm = computePalmCenter(moveHand.landmarks);
    const smoothed = this.smoother.update(rawPalm.x, rawPalm.y, cal.smoothingAlpha);
    const joy = computeJoystickVector(smoothed.x, smoothed.y, cal);
    const poseSample = classifyHandPose(actionHand);
    const actions = this.gestureFsm.evaluate(poseSample, {
      cooldownMs: cal.cooldownMs,
      stabilityMs: cal.stabilityMs,
      minConfidence: cal.minConfidence,
    });

    const lowConf = moveHand.confidence < 0.45;
    const state: VisionPipelineState = lowConf ? 'low_confidence' : 'tracking';

    this.latestVisionIntent = lowConf
      ? null
      : {
          tick: Math.round(timestampMs),
          timestampMs: performance.now(),
          source: 'vision',
          moveX: joy.moveX,
          moveY: joy.moveY,
          facing: joy.facing,
          actions,
          confidence: moveHand.confidence,
          quality: moveHand.quality,
        };

    this.metricsRing.push({
      timestampMs,
      gameFps: 60,
      captureFps: this.measuredCaptureFps,
      inferenceLatencyMs: latency,
      droppedFrames: this.droppedFrames,
      entityCount: frames.length,
    });

    this.emitThrottledOverlay(timestampMs, {
      state,
      handsDetected: frames.length,
      trackedHandedness: moveHand.handedness,
      confidence: Math.round(moveHand.confidence * 100) / 100,
      pose: poseSample.pose,
      moveX: Math.round(joy.moveX * 100) / 100,
      moveY: Math.round(joy.moveY * 100) / 100,
      facing: joy.facing as Direction8,
      landmarks: moveHand.landmarks,
      palmX: smoothed.x,
      palmY: smoothed.y,
      p50LatencyMs: computePercentile(this.latencySamples, 50),
      p95LatencyMs: computePercentile(this.latencySamples, 95),
      captureFps: this.measuredCaptureFps,
      inferenceFps: this.measuredInferenceFps,
      droppedFrames: this.droppedFrames,
      inFlight: this.inFlight,
    });
  }

  private emitThrottledOverlay(nowMs: number, patch: Partial<VisionOverlaySnapshot>): void {
    if (nowMs - this.lastUiEmitMs < 65) return;
    this.lastUiEmitMs = nowMs;
    this.overlaySignal.update((o) => ({ ...o, ...patch }));
  }

  private releaseStream(): void {
    if (this.videoEl) {
      this.videoEl.srcObject = null;
      this.videoEl = null;
    }
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    this.lastVideoTime = -1;
  }

  private setState(
    state: VisionPipelineState,
    errorDetail: string | null,
    deviceLabel?: string,
  ): void {
    this.overlaySignal.update((o) => ({
      ...o,
      state,
      errorDetail,
      deviceLabel: deviceLabel ?? o.deviceLabel,
    }));
  }

  private pushEvent(kind: VisionTimelineEvent['kind'], detail: string): void {
    this.timelineSignal.update((list) =>
      [{ timestampMs: Date.now(), kind, detail }, ...list].slice(0, 60),
    );
  }
}
