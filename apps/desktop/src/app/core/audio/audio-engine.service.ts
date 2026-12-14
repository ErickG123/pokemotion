import { Injectable, inject } from '@angular/core';
import { SettingsService } from '../settings/settings.service';

export type SoundEffectKind = 'attack' | 'hit' | 'collect' | 'quest' | 'levelup' | 'ui';

@Injectable({ providedIn: 'root' })
export class AudioEngineService {
  private readonly settings = inject(SettingsService);
  private ctx: AudioContext | null = null;

  playEffect(kind: SoundEffectKind): void {
    const prefs = this.settings.settings();
    if (prefs.masterVolume <= 0 || typeof window === 'undefined') {
      return;
    }
    try {
      const audioCtx = this.ensureContext();
      if (!audioCtx || audioCtx.state === 'suspended') {
        void audioCtx?.resume().catch(() => undefined);
        return;
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const volume = Math.min(0.25, Math.max(0.01, (prefs.masterVolume / 100) * 0.16));

      const spec = this.resolveToneSpec(kind);
      osc.type = spec.type;
      osc.frequency.setValueAtTime(spec.startHz, now);
      osc.frequency.exponentialRampToValueAtTime(spec.endHz, now + spec.durationSec);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + spec.durationSec);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + spec.durationSec);
    } catch {
      // Ignore browser autoplay or WebAudio unavailability without blocking gameplay.
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      return this.ctx;
    }
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) {
      return null;
    }
    this.ctx = new AudioCtor();
    return this.ctx;
  }

  private resolveToneSpec(kind: SoundEffectKind): {
    type: OscillatorType;
    startHz: number;
    endHz: number;
    durationSec: number;
  } {
    switch (kind) {
      case 'attack':
        return { type: 'triangle', startHz: 320, endHz: 140, durationSec: 0.12 };
      case 'hit':
        return { type: 'square', startHz: 180, endHz: 70, durationSec: 0.14 };
      case 'collect':
        return { type: 'sine', startHz: 520, endHz: 780, durationSec: 0.14 };
      case 'quest':
        return { type: 'triangle', startHz: 440, endHz: 880, durationSec: 0.25 };
      case 'levelup':
        return { type: 'sine', startHz: 523, endHz: 1046, durationSec: 0.3 };
      case 'ui':
        return { type: 'sine', startHz: 420, endHz: 480, durationSec: 0.06 };
    }
  }
}
