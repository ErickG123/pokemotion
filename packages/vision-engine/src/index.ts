import type { Handedness, NormalizedLandmark, VisionFrame } from '@pokemotion/contracts';

export type CameraPortState =
  'idle' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'error' | 'stopped';

export interface CameraDiagnostics {
  readonly state: CameraPortState;
  readonly width: number;
  readonly height: number;
  readonly measuredFps: number;
  readonly droppedFrames: number;
  readonly deviceLabel: string | null;
}

export interface CameraPort {
  getDiagnostics(): CameraDiagnostics;
  start(): Promise<boolean>;
  stop(): void;
}

export class LatestOnlyFrameQueue<TFrame extends { readonly timestampMs: number }> {
  private latest: TFrame | null = null;
  private lastAcceptedTimestamp = -1;
  private droppedCount = 0;

  push(frame: TFrame): boolean {
    if (!Number.isFinite(frame.timestampMs) || frame.timestampMs <= this.lastAcceptedTimestamp) {
      this.droppedCount += 1;
      return false;
    }
    if (this.latest !== null) {
      this.droppedCount += 1;
    }
    this.latest = frame;
    this.lastAcceptedTimestamp = frame.timestampMs;
    return true;
  }

  consume(): TFrame | null {
    const current = this.latest;
    this.latest = null;
    return current;
  }

  getDroppedCount(): number {
    return this.droppedCount;
  }

  reset(): void {
    this.latest = null;
    this.lastAcceptedTimestamp = -1;
    this.droppedCount = 0;
  }
}

export type VisionFrameQueue = LatestOnlyFrameQueue<VisionFrame>;

export interface RawDetectedHand {
  readonly handedness: Handedness;
  readonly confidence: number;
  readonly landmarks: readonly NormalizedLandmark[];
}

export function transformMirrorLandmarks(
  landmarks: readonly NormalizedLandmark[],
  mirrorX: boolean,
): NormalizedLandmark[] {
  if (!mirrorX) {
    return landmarks.map((lm) => ({ ...lm }));
  }
  return landmarks.map((lm) => ({ x: 1 - lm.x, y: lm.y, z: lm.z }));
}

export function computePalmCenter(landmarks: readonly NormalizedLandmark[]): {
  x: number;
  y: number;
} {
  const wrist = landmarks[0];
  const middleMcp = landmarks[9];
  if (!wrist || !middleMcp) {
    return { x: 0.5, y: 0.5 };
  }
  return {
    x: (wrist.x + middleMcp.x) / 2,
    y: (wrist.y + middleMcp.y) / 2,
  };
}

export class HandTracker {
  private nextTrackId = 1;
  private previousTracks: { id: number; x: number; y: number }[] = [];

  update(
    rawHands: readonly RawDetectedHand[],
    timestampMs: number,
    mirrorX: boolean,
    modelVersion: string,
  ): VisionFrame[] {
    const limited = rawHands.slice(0, 2);
    const usedIds = new Set<number>();
    const nextTracks: { id: number; x: number; y: number }[] = [];
    const frames: VisionFrame[] = [];

    for (const hand of limited) {
      const transformed = transformMirrorLandmarks(hand.landmarks, mirrorX);
      const center = computePalmCenter(transformed);

      let matchedId: number | null = null;
      let bestDist = 0.25;
      for (const prev of this.previousTracks) {
        if (usedIds.has(prev.id)) continue;
        const dist = Math.hypot(center.x - prev.x, center.y - prev.y);
        if (dist < bestDist) {
          bestDist = dist;
          matchedId = prev.id;
        }
      }

      const assignedId = matchedId ?? this.nextTrackId++;
      usedIds.add(assignedId);
      nextTracks.push({ id: assignedId, x: center.x, y: center.y });

      frames.push({
        timestampMs,
        trackedId: assignedId,
        handedness: hand.handedness,
        confidence: hand.confidence,
        landmarks: transformed,
        quality: Math.min(1, Math.max(0, hand.confidence)),
        modelVersion,
      });
    }

    this.previousTracks = nextTracks;
    return frames;
  }

  reset(): void {
    this.previousTracks = [];
  }
}

export function computePercentile(samples: readonly number[], percentile: number): number {
  if (samples.length === 0) return 0;
  const sorted = [...samples].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((percentile / 100) * sorted.length));
  return sorted[idx] ?? 0;
}

export * from './observatory';
