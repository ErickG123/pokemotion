import { Injectable, inject } from '@angular/core';
import { SettingsService } from '../settings/settings.service';
import { FOOTSTEP_TONES, type FootstepSurfaceKind } from './audio-mixer.model';

@Injectable({ providedIn: 'root' })
export class AudioMixerService {
  private readonly settings = inject(SettingsService);
  private ctx: AudioContext | null = null;

  playSfxTone(freqHz = 520, durationMs = 80): void {
    this.playSpatialSfx(freqHz, durationMs, 0, 1, 'triangle');
  }

  playFootstep(surface: FootstepSurfaceKind, pan = 0, distanceGain = 1): void {
    const tone = FOOTSTEP_TONES[surface] ?? FOOTSTEP_TONES.grass;
    this.playSpatialSfx(tone.freqHz, tone.durationMs, pan, distanceGain * 0.45, 'sine');
  }

  playSpatialSfx(
    freqHz = 520,
    durationMs = 80,
    pan = 0,
    distanceGain = 1,
    waveType: OscillatorType = 'triangle',
  ): void {
    const s = this.settings.settings();
    const gainValue = s.masterVolume * s.sfxVolume * 0.15 * Math.max(0, Math.min(1, distanceGain));
    if (
      gainValue <= 0.001 ||
      typeof window === 'undefined' ||
      typeof AudioContext === 'undefined'
    ) {
      return;
    }
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = waveType;
    osc.frequency.value = freqHz;
    gain.gain.setValueAtTime(gainValue, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + durationMs / 1000);

    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      osc.connect(gain);
      gain.connect(panner);
      panner.connect(this.ctx.destination);
    } else {
      osc.connect(gain);
      gain.connect(this.ctx.destination);
    }

    osc.start();
    osc.stop(this.ctx.currentTime + durationMs / 1000);
  }
}
