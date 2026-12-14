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
  GestureDebouncer,
  classifyHandPose,
  computeJoystickVector,
} from '@pokemotion/gesture-engine';
import {
  HandTracker,
  MetricsRingBuffer,
  computePalmCenter,
  computePercentile,
} from '@pokemotion/vision-engine';
import { CalibrationService } from '../calibration/calibration.service';
import {
  type VisionOverlaySnapshot,
  type VisionPipelineState,
  type VisionTimelineEvent,
} from './vision-runtime.model';

const INITIAL_OVERLAY: VisionOverlaySnapshot = {
  state: 'disabled',
  deviceLabel: null,
  errorDetail: null,
  captureFps: 0,
  inferenceFps: 0,
  p50LatencyMs: 0,
  p95LatencyMs: 0,
  droppedFrames: 0,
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

@Injectable({ providedIn: 'root' })
export class VisionRuntimeService {
  private readonly calibration = inject(CalibrationService);

  private stream: MediaStream | null = null;
  private videoEl: HTMLVideoElement | null = null;
  private handLandmarker: HandLandmarker | null = null;
  private rafId: number | null = null;
  private lastVideoTime = -1;
  private lastInferenceMs = 0;
  private latestVisionIntent: InputIntent | null = null;

  private readonly tracker = new HandTracker();
  private readonly smoother = new EmaSmoother2D();
  private readonly debouncer = new GestureDebouncer();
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
      if (!this.handLandmarker) {
        const vision = await FilesetResolver.forVisionTasks('/assets/wasm/mediapipe');
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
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
        this.pushEvent('model_loaded', 'hand_landmarker.task (CPU)');
      }

      this.setState('ready', null, track?.label ?? 'Webcam');
      this.startLoop();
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
    this.releaseStream();
    this.tracker.reset();
    this.smoother.reset();
    this.debouncer.reset();
    this.latestVisionIntent = null;
    this.overlaySignal.set({ ...INITIAL_OVERLAY, state: finalState });
  }

  getStream(): MediaStream | null {
    return this.stream;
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

  private startLoop(): void {
    const step = (nowMs: number) => {
      if (!this.videoEl || !this.handLandmarker) return;

      if (
        this.videoEl.readyState >= 2 &&
        this.videoEl.currentTime !== this.lastVideoTime &&
        nowMs - this.lastInferenceMs >= 30
      ) {
        this.lastVideoTime = this.videoEl.currentTime;
        this.lastInferenceMs = nowMs;
        this.processFrame(nowMs);
      }
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  private processFrame(nowMs: number): void {
    if (!this.videoEl || !this.handLandmarker) return;

    const t0 = performance.now();
    const result = this.handLandmarker.detectForVideo(this.videoEl, Math.round(nowMs));
    const latency = Math.round((performance.now() - t0) * 10) / 10;

    this.latencySamples.push(latency);
    if (this.latencySamples.length > 120) {
      this.latencySamples.shift();
    }

    const rawHands = (result.landmarks ?? []).map((lm, idx) => {
      const cat = result.handedness?.[idx]?.[0]?.categoryName;
      const handedness: Handedness = cat === 'Left' || cat === 'Right' ? cat : 'Unknown';
      return {
        handedness,
        confidence: result.handedness?.[idx]?.[0]?.score ?? 0.8,
        landmarks: lm as NormalizedLandmark[],
      };
    });

    const cal = this.calibration.profile();
    const frames = this.tracker.update(rawHands, nowMs, cal.mirrorX, 'hand_landmarker_v1');

    if (frames.length === 0) {
      this.latestVisionIntent = null;
      this.overlaySignal.update((o) => ({
        ...o,
        state: 'no_hand',
        handsDetected: 0,
        landmarks: [],
        moveX: 0,
        moveY: 0,
        pose: 'neutral',
        p50LatencyMs: computePercentile(this.latencySamples, 50),
        p95LatencyMs: computePercentile(this.latencySamples, 95),
      }));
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
    const actions = this.debouncer.evaluate(poseSample, cal.cooldownMs, false);

    const lowConf = moveHand.confidence < 0.45;
    const state: VisionPipelineState = lowConf ? 'low_confidence' : 'tracking';

    this.latestVisionIntent = lowConf
      ? null
      : {
          tick: Math.round(nowMs),
          timestampMs: nowMs,
          source: 'vision',
          moveX: joy.moveX,
          moveY: joy.moveY,
          facing: joy.facing,
          actions,
          confidence: moveHand.confidence,
          quality: moveHand.quality,
        };

    this.metricsRing.push({
      timestampMs: nowMs,
      gameFps: 60,
      captureFps: 30,
      inferenceLatencyMs: latency,
      droppedFrames: 0,
      entityCount: frames.length,
    });

    this.overlaySignal.update((o) => ({
      ...o,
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
    }));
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
