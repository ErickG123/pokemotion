import { Injectable, inject } from '@angular/core';
import { SettingsService } from '../settings/settings.service';

@Injectable({ providedIn: 'root' })
export class AudioMixerService {
  private readonly settings = inject(SettingsService);
  private ctx: AudioContext | null = null;

  playSfxTone(freqHz = 520, durationMs = 80): void {
    const s = this.settings.settings();
    const gainValue = s.masterVolume * s.sfxVolume * 0.15;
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
    osc.type = 'triangle';
    osc.frequency.value = freqHz;
    gain.gain.setValueAtTime(gainValue, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + durationMs / 1000);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + durationMs / 1000);
  }
}
