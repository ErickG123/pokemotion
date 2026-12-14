import { computePercentile } from './index';

export interface ObservatorySample {
  readonly timestampMs: number;
  readonly gameFps: number;
  readonly captureFps: number;
  readonly inferenceLatencyMs: number;
  readonly droppedFrames: number;
  readonly entityCount: number;
}

export interface ObservatorySummary {
  readonly sampleCount: number;
  readonly p50LatencyMs: number;
  readonly p95LatencyMs: number;
  readonly avgGameFps: number;
  readonly totalDroppedFrames: number;
}

export class MetricsRingBuffer {
  private readonly buffer: ObservatorySample[] = [];

  constructor(private readonly maxCapacity = 300) {}

  push(sample: ObservatorySample): void {
    if (this.buffer.length >= this.maxCapacity) {
      this.buffer.shift();
    }
    this.buffer.push(sample);
  }

  getSamples(): readonly ObservatorySample[] {
    return this.buffer;
  }

  summarize(): ObservatorySummary {
    if (this.buffer.length === 0) {
      return {
        sampleCount: 0,
        p50LatencyMs: 0,
        p95LatencyMs: 0,
        avgGameFps: 0,
        totalDroppedFrames: 0,
      };
    }
    const latencies = this.buffer.map((s) => s.inferenceLatencyMs);
    const fpsSum = this.buffer.reduce((acc, s) => acc + s.gameFps, 0);
    const dropped = this.buffer[this.buffer.length - 1]?.droppedFrames ?? 0;

    return {
      sampleCount: this.buffer.length,
      p50LatencyMs: computePercentile(latencies, 50),
      p95LatencyMs: computePercentile(latencies, 95),
      avgGameFps: Math.round((fpsSum / this.buffer.length) * 10) / 10,
      totalDroppedFrames: dropped,
    };
  }

  exportSanitizedJson(): string {
    return JSON.stringify(
      {
        schemaVersion: '1.0.0',
        summary: this.summarize(),
        samples: this.buffer,
      },
      null,
      2,
    );
  }

  clear(): void {
    this.buffer.length = 0;
  }
}
