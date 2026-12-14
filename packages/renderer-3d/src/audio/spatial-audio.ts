export type AudioBusId = 'master' | 'music' | 'ambient' | 'sfx' | 'ui';
export type SurfaceFootstepKind = 'grass' | 'dirt' | 'stone' | 'water' | 'wood' | 'snow';

export interface SpatialVoiceRequest {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly priority: number;
  readonly expiresAtMs: number;
}

export interface SpatialMixResult {
  readonly audible: boolean;
  readonly gain: number;
  readonly pan: number; // -1 .. +1
  readonly distance: number;
}

export function resolveFootstepSurface(surfaceId: string, tileKind?: string): SurfaceFootstepKind {
  if (surfaceId === 'bridge' || tileKind === 'wood_floor') return 'wood';
  if (surfaceId === 'water') return 'water';
  if (surfaceId === 'cliff' || surfaceId === 'cliff_stairs' || tileKind === 'cobble') {
    return 'stone';
  }
  if (tileKind === 'snow' || tileKind === 'ice') return 'snow';
  if (tileKind === 'path' || tileKind === 'sand') return 'dirt';
  return 'grass';
}

export function resolveFootstepTone(kind: SurfaceFootstepKind): {
  readonly freqHz: number;
  readonly durationMs: number;
} {
  switch (kind) {
    case 'wood':
      return { freqHz: 185, durationMs: 42 };
    case 'water':
      return { freqHz: 310, durationMs: 65 };
    case 'stone':
      return { freqHz: 240, durationMs: 36 };
    case 'snow':
      return { freqHz: 155, durationMs: 52 };
    case 'dirt':
      return { freqHz: 140, durationMs: 40 };
    case 'grass':
    default:
      return { freqHz: 125, durationMs: 44 };
  }
}

export class SpatialAudioPlanner {
  private listenerX = 0;
  private listenerY = 0;
  private listenerZ = 0;
  private readonly activeVoices: SpatialVoiceRequest[] = [];

  constructor(
    private readonly maxActiveVoices = 12,
    private readonly refDistance = 2.5,
    private readonly maxDistance = 18,
  ) {}

  setListener(x: number, y: number, z: number): void {
    this.listenerX = x;
    this.listenerY = y;
    this.listenerZ = z;
  }

  computeSpatialMix(x: number, y: number, z: number): SpatialMixResult {
    const dx = x - this.listenerX;
    const dy = y - this.listenerY;
    const dz = z - this.listenerZ;
    const distance = Math.hypot(dx, dy, dz);
    if (distance >= this.maxDistance) {
      return { audible: false, gain: 0, pan: 0, distance };
    }
    const clampedDist = Math.max(this.refDistance, distance);
    const gain = Math.min(1, this.refDistance / clampedDist);
    const pan = Math.max(-1, Math.min(1, dx / 8));
    return { audible: gain > 0.02, gain, pan, distance };
  }

  tryAllocateVoice(req: SpatialVoiceRequest, nowMs: number): boolean {
    for (let i = this.activeVoices.length - 1; i >= 0; i--) {
      if (nowMs >= this.activeVoices[i]!.expiresAtMs) {
        this.activeVoices.splice(i, 1);
      }
    }
    if (this.activeVoices.length < this.maxActiveVoices) {
      this.activeVoices.push(req);
      return true;
    }
    // Evict lowest-priority voice if incoming has higher priority
    let lowestIdx = -1;
    let lowestPrio = req.priority;
    for (let i = 0; i < this.activeVoices.length; i++) {
      if (this.activeVoices[i]!.priority < lowestPrio) {
        lowestPrio = this.activeVoices[i]!.priority;
        lowestIdx = i;
      }
    }
    if (lowestIdx >= 0) {
      this.activeVoices.splice(lowestIdx, 1, req);
      return true;
    }
    return false;
  }

  get activeVoiceCount(): number {
    return this.activeVoices.length;
  }

  clear(): void {
    this.activeVoices.length = 0;
  }
}
