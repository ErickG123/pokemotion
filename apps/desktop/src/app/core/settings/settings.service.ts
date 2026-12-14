import { Injectable, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { type AppSettings, DEFAULT_APP_SETTINGS, type ThemeMode } from '@pokemotion/contracts';
import { PlatformService } from '../platform/platform.service';

const STORAGE_KEY = 'pokemotion.settings.v1';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly transloco = inject(TranslocoService);
  private readonly platform = inject(PlatformService);
  private readonly settingsSignal = signal<AppSettings>(this.loadInitial());

  readonly settings = this.settingsSignal.asReadonly();

  constructor() {
    this.applyToDocument(this.settingsSignal());
    if (this.platform.isTauriDesktop()) {
      void this.hydrateFromDesktopDatabase();
    }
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
    const serialized = JSON.stringify(settings);
    if (this.platform.isTauriDesktop()) {
      void this.platform.savePreference('settings.v1', serialized).catch(() => undefined);
    }
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors in restricted webviews
    }
  }

  private async hydrateFromDesktopDatabase(): Promise<void> {
    try {
      const raw = await this.platform.loadPreference('settings.v1');
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      const merged: AppSettings = { ...DEFAULT_APP_SETTINGS, ...parsed };
      this.settingsSignal.set(merged);
      this.applyToDocument(merged);
    } catch {
      // Surface via diagnostics; keep defaults if desktop preference is unreadable.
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
