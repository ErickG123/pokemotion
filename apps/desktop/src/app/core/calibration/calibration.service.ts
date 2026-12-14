import { Injectable, signal } from '@angular/core';
import { type CalibrationProfile, DEFAULT_CALIBRATION_PROFILE } from '@pokemotion/gesture-engine';

const STORAGE_KEY = 'pokemotion.calibration.v1';

@Injectable({ providedIn: 'root' })
export class CalibrationService {
  private readonly profileSignal = signal<CalibrationProfile>(this.load());

  readonly profile = this.profileSignal.asReadonly();

  update(patch: Partial<CalibrationProfile>): void {
    const next = { ...this.profileSignal(), ...patch };
    this.profileSignal.set(next);
    this.save(next);
  }

  reset(): void {
    this.profileSignal.set(DEFAULT_CALIBRATION_PROFILE);
    this.save(DEFAULT_CALIBRATION_PROFILE);
  }

  private load(): CalibrationProfile {
    if (typeof localStorage === 'undefined') return DEFAULT_CALIBRATION_PROFILE;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_CALIBRATION_PROFILE;
      return {
        ...DEFAULT_CALIBRATION_PROFILE,
        ...(JSON.parse(raw) as Partial<CalibrationProfile>),
      };
    } catch {
      return DEFAULT_CALIBRATION_PROFILE;
    }
  }

  private save(profile: CalibrationProfile): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }
}
