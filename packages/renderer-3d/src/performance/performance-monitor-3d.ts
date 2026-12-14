import type { GraphicsQuality3D } from '../index';

export interface FrameTelemetrySummary {
  readonly sampleCount: number;
  readonly p50Ms: number;
  readonly p95Ms: number;
  readonly p99Ms: number;
  readonly avgFps: number;
  readonly longTaskCount: number;
}

export interface QualityPresetConfig3D {
  readonly quality: GraphicsQuality3D;
  readonly maxPixelRatio: number;
  readonly shadowMapEnabled: boolean;
  readonly maxVfxSystems: number;
}

export const QUALITY_PRESETS_3D: Readonly<Record<GraphicsQuality3D, QualityPresetConfig3D>> = {
  high: {
    quality: 'high',
    maxPixelRatio: 2,
    shadowMapEnabled: true,
    maxVfxSystems: 24,
  },
  medium: {
    quality: 'medium',
    maxPixelRatio: 1.5,
    shadowMapEnabled: true,
    maxVfxSystems: 16,
  },
  low: {
    quality: 'low',
    maxPixelRatio: 1,
    shadowMapEnabled: false,
    maxVfxSystems: 8,
  },
};

export class FrameTelemetryTracker {
  private readonly samples: Float64Array;
  private readonly sortedScratch: Float64Array;
  private writeIdx = 0;
  private count = 0;
  private longTaskCount = 0;

  constructor(private readonly capacity = 180) {
    this.samples = new Float64Array(capacity);
    this.sortedScratch = new Float64Array(capacity);
  }

  recordFrame(deltaMs: number): void {
    const clamped = Math.max(0.5, Math.min(250, deltaMs));
    this.samples[this.writeIdx] = clamped;
    this.writeIdx = (this.writeIdx + 1) % this.capacity;
    if (this.count < this.capacity) {
      this.count++;
    }
    if (clamped > 50) {
      this.longTaskCount++;
    }
  }

  summarize(): FrameTelemetrySummary {
    if (this.count === 0) {
      return { sampleCount: 0, p50Ms: 0, p95Ms: 0, p99Ms: 0, avgFps: 0, longTaskCount: 0 };
    }
    let sum = 0;
    for (let i = 0; i < this.count; i++) {
      const v = this.samples[i]!;
      this.sortedScratch[i] = v;
      sum += v;
    }
    const view = this.sortedScratch.subarray(0, this.count);
    view.sort();
    const p50Ms = view[Math.min(this.count - 1, Math.floor(this.count * 0.5))]!;
    const p95Ms = view[Math.min(this.count - 1, Math.floor(this.count * 0.95))]!;
    const p99Ms = view[Math.min(this.count - 1, Math.floor(this.count * 0.99))]!;
    const avgMs = sum / this.count;
    return {
      sampleCount: this.count,
      p50Ms: Number(p50Ms.toFixed(2)),
      p95Ms: Number(p95Ms.toFixed(2)),
      p99Ms: Number(p99Ms.toFixed(2)),
      avgFps: Number((1000 / Math.max(1, avgMs)).toFixed(1)),
      longTaskCount: this.longTaskCount,
    };
  }
}

export class AdaptiveQualityController3D {
  private current: GraphicsQuality3D = 'high';
  private lastSwitchAtMs = 0;

  constructor(
    initialQuality: GraphicsQuality3D = 'high',
    private readonly minSwitchIntervalMs = 4000,
  ) {
    this.current = initialQuality;
  }

  get activePreset(): QualityPresetConfig3D {
    return QUALITY_PRESETS_3D[this.current];
  }

  evaluate(
    summary: FrameTelemetrySummary,
    nowMs: number,
  ): { changed: boolean; preset: QualityPresetConfig3D } {
    if (summary.sampleCount < 30 || nowMs - this.lastSwitchAtMs < this.minSwitchIntervalMs) {
      return { changed: false, preset: this.activePreset };
    }
    let next = this.current;
    if (summary.p95Ms > 28) {
      next = this.current === 'high' ? 'medium' : 'low';
    } else if (summary.p95Ms < 14) {
      next = this.current === 'low' ? 'medium' : 'high';
    }
    if (next !== this.current) {
      this.current = next;
      this.lastSwitchAtMs = nowMs;
      return { changed: true, preset: this.activePreset };
    }
    return { changed: false, preset: this.activePreset };
  }
}
