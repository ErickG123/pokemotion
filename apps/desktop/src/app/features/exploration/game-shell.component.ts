import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { type PreferredInputMode } from '@pokemotion/contracts';
import { GameSessionService } from '../../core/session/game-session.service';
import { SettingsService } from '../../core/settings/settings.service';
import { VisionRuntimeService } from '../../core/vision/vision-runtime.service';
import { WebcamOverlayComponent } from '../../shared/ui/webcam-overlay/webcam-overlay.component';
import { PhaserHostComponent } from './phaser-host.component';
import { type ExplorationHudState } from './phaser-host.model';

@Component({
  selector: 'pm-game-shell',
  imports: [TranslocoPipe, PhaserHostComponent, WebcamOverlayComponent],
  templateUrl: './game-shell.component.html',
  styleUrl: './game-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameShellComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly session = inject(GameSessionService);
  private readonly settingsService = inject(SettingsService);
  private readonly vision = inject(VisionRuntimeService);

  readonly starter = computed(() => this.session.state().selectedStarter);
  readonly settings = this.settingsService.settings;
  readonly visionState = this.vision.overlay;
  readonly paused = signal(false);
  readonly previewCollapsed = signal(false);
  readonly inspectorOpen = signal(false);
  readonly hud = signal<ExplorationHudState>({
    x: 272,
    y: 336,
    facing: 's',
    tick: 0,
    activeSource: 'neutral',
    playerLevel: 1,
    playerHp: 100,
    playerMaxHp: 100,
    playerXp: 0,
    playerNextXp: 80,
    defeatedCount: 0,
    basicCooldownPct: 0,
    specialCooldownPct: 0,
    target: null,
    paused: false,
  });

  constructor() {
    const onF8 = (event: KeyboardEvent) => {
      if (event.code === 'F8' && !event.repeat) {
        this.inspectorOpen.update((v) => !v);
      }
    };
    window.addEventListener('keydown', onF8);
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('keydown', onF8);
      this.vision.stop();
    });
  }

  onHudChanged(state: ExplorationHudState): void {
    this.hud.set(state);
  }

  pct(value: number, max: number): number {
    if (max <= 0) return 0;
    return Math.max(0, Math.min(100, (value / max) * 100));
  }

  setInputMode(preferredInputMode: PreferredInputMode): void {
    this.settingsService.update({ preferredInputMode });
  }

  async enableWebcam(): Promise<void> {
    await this.vision.start();
  }

  stopWebcam(): void {
    this.vision.stop();
  }

  togglePause(): void {
    this.paused.update((v) => !v);
  }

  openCalibration(): void {
    void this.router.navigateByUrl('/calibration');
  }

  openGuide(): void {
    this.paused.set(true);
    void this.router.navigateByUrl('/guide');
  }

  exitToMenu(): void {
    this.vision.stop();
    void this.router.navigateByUrl('/');
  }
}
