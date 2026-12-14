import { ChangeDetectionStrategy, Component, type OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { PlatformService } from '../../core/platform/platform.service';
import { EnvironmentService } from '../../core/runtime/environment.service';
import { SaveService } from '../../core/save/save.service';
import { SettingsService } from '../../core/settings/settings.service';
import { SpritePreviewComponent } from '../../shared/ui/sprite-preview/sprite-preview.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';

@Component({
  selector: 'pm-home',
  imports: [TranslocoPipe, StatusBadgeComponent, SpritePreviewComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly envService = inject(EnvironmentService);
  private readonly settingsService = inject(SettingsService);
  private readonly saveService = inject(SaveService);
  private readonly platform = inject(PlatformService);

  readonly env = this.envService.snapshot;
  readonly settings = this.settingsService.settings;
  readonly hasSave = this.saveService.hasSave;
  readonly exitNotice = signal(false);

  ngOnInit(): void {
    void this.saveService.refreshAvailability().catch(() => undefined);
  }

  navigateTo(path: string): void {
    void this.router.navigateByUrl(path);
  }

  async exitApplication(): Promise<void> {
    if (this.platform.isTauriDesktop()) {
      await this.platform.exitApp().catch(() => undefined);
      return;
    }
    this.exitNotice.set(true);
  }
}
