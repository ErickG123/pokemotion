import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { type PreferredInputMode, type ThemeMode } from '@pokemotion/contracts';
import { SettingsService } from '../../core/settings/settings.service';

@Component({
  selector: 'pm-settings',
  imports: [TranslocoPipe],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  private readonly router = inject(Router);
  private readonly settingsService = inject(SettingsService);

  readonly settings = this.settingsService.settings;

  setLanguage(language: 'pt-BR' | 'en'): void {
    this.settingsService.update({ language });
  }

  setTheme(theme: ThemeMode): void {
    this.settingsService.update({ theme });
  }

  setInputMode(preferredInputMode: PreferredInputMode): void {
    this.settingsService.update({ preferredInputMode });
  }

  toggleReducedMotion(): void {
    this.settingsService.update({ reducedMotion: !this.settings().reducedMotion });
  }

  toggleMirrorCamera(): void {
    this.settingsService.update({ mirrorCamera: !this.settings().mirrorCamera });
  }

  setCameraZoom(cameraZoom: number): void {
    this.settingsService.update({ cameraZoom });
  }

  toggleShowWebcamPreview(): void {
    this.settingsService.update({ showWebcamPreview: !this.settings().showWebcamPreview });
  }

  toggleShowLandmarksOverlay(): void {
    this.settingsService.update({ showLandmarksOverlay: !this.settings().showLandmarksOverlay });
  }

  async toggleFullscreen(): Promise<void> {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.().catch(() => undefined);
      this.settingsService.update({ fullscreen: true });
    } else {
      await document.exitFullscreen?.().catch(() => undefined);
      this.settingsService.update({ fullscreen: false });
    }
  }

  resetDefaults(): void {
    this.settingsService.reset();
  }

  openCalibration(): void {
    void this.router.navigateByUrl('/calibration');
  }

  goBack(): void {
    void this.router.navigateByUrl('/');
  }
}
