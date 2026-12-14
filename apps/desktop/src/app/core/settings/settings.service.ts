import { Injectable, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { type AppSettings, DEFAULT_APP_SETTINGS, type ThemeMode } from '@pokemotion/contracts';

const STORAGE_KEY = 'pokemotion.settings.v1';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly transloco = inject(TranslocoService);
  private readonly settingsSignal = signal<AppSettings>(this.loadInitial());

  readonly settings = this.settingsSignal.asReadonly();

  constructor() {
    this.applyToDocument(this.settingsSignal());
  }

  update(patch: Partial<AppSettings>): void {
    const next: AppSettings = { ...this.settingsSignal(), ...patch };
    this.settingsSignal.set(next);
    this.save(next);
    this.applyToDocument(next);
  }

  reset(): void {
    this.settingsSignal.set(DEFAULT_APP_SETTINGS);
    this.save(DEFAULT_APP_SETTINGS);
    this.applyToDocument(DEFAULT_APP_SETTINGS);
  }

  private loadInitial(): AppSettings {
    if (typeof localStorage === 'undefined') {
      return DEFAULT_APP_SETTINGS;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_APP_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return { ...DEFAULT_APP_SETTINGS, ...parsed };
    } catch {
      return DEFAULT_APP_SETTINGS;
    }
  }

  private save(settings: AppSettings): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors in restricted webviews
    }
  }

  private applyToDocument(settings: AppSettings): void {
    this.transloco.setActiveLang(settings.language);
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      const theme: ThemeMode = settings.theme;
      root.setAttribute('data-theme', theme);
      root.setAttribute('data-reduced-motion', String(settings.reducedMotion));
    }
  }
}
