import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { EnvironmentService } from '../../core/runtime/environment.service';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';
import { PhaserSpikeComponent } from '../spikes/phaser-spike.component';
import { CameraVisionSpikeComponent } from '../spikes/camera-vision-spike.component';
import { type SupportedLanguage } from './shell.model';

@Component({
  selector: 'pm-shell',
  imports: [TranslocoPipe, StatusBadgeComponent, PhaserSpikeComponent, CameraVisionSpikeComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellComponent {
  private readonly router = inject(Router);
  private readonly envService = inject(EnvironmentService);
  private readonly transloco = inject(TranslocoService);

  readonly env = this.envService.snapshot;
  readonly activeLang = signal<SupportedLanguage>('pt-BR');

  constructor() {
    void this.envService.initialize();
  }

  setLanguage(lang: SupportedLanguage): void {
    this.activeLang.set(lang);
    this.transloco.setActiveLang(lang);
  }

  goBack(): void {
    void this.router.navigateByUrl('/');
  }
}
