import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { invoke } from '@tauri-apps/api/core';
import { EnvironmentService } from '../../core/runtime/environment.service';
import { SettingsService } from '../../core/settings/settings.service';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';

@Component({
  selector: 'pm-home',
  imports: [TranslocoPipe, StatusBadgeComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly router = inject(Router);
  private readonly envService = inject(EnvironmentService);
  private readonly settingsService = inject(SettingsService);

  readonly env = this.envService.snapshot;
  readonly settings = this.settingsService.settings;
  readonly hasSave = signal(false);
  readonly exitNotice = signal(false);

  navigateTo(path: string): void {
    void this.router.navigateByUrl(path);
  }

  async exitApplication(): Promise<void> {
    if (this.env().runtime === 'tauri') {
      await invoke('exit_app').catch(() => undefined);
      return;
    }
    this.exitNotice.set(true);
  }
}
