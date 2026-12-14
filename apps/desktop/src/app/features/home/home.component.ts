import {
  ChangeDetectionStrategy,
  Component,
  type OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { PlatformService } from '../../core/platform/platform.service';
import { SaveService } from '../../core/save/save.service';
import { SettingsService } from '../../core/settings/settings.service';
import { SpritePreviewComponent } from '../../shared/ui/sprite-preview/sprite-preview.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';
import { SAVE_3D_STORAGE_KEY } from '../exploration/three-host.utils';
import { MainMenuSceneComponent } from './scene/main-menu-scene.component';

interface Save3dSummary {
  readonly leaderPmdId: string;
  readonly regionId: string;
  readonly level: number;
}

@Component({
  selector: 'pm-home',
  imports: [TranslocoPipe, StatusBadgeComponent, SpritePreviewComponent, MainMenuSceneComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly settingsService = inject(SettingsService);
  private readonly saveService = inject(SaveService);
  private readonly platform = inject(PlatformService);

  readonly settings = this.settingsService.settings;
  readonly isDesktop = computed(() => this.platform.isTauriDesktop());
  readonly save3d = signal<Save3dSummary | null>(null);
  readonly hasSave = computed(() => this.saveService.hasSave() || this.save3d() !== null);
  readonly webglAvailable = signal(true);
  readonly devToolsOpen = signal(false);
  readonly exitNotice = signal(false);

  ngOnInit(): void {
    void this.saveService.refreshAvailability().catch(() => undefined);
    try {
      const raw = localStorage.getItem(SAVE_3D_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          species: string;
          regionId: string;
          level: number;
        }>;
        if (typeof parsed.species === 'string' && typeof parsed.regionId === 'string') {
          this.save3d.set({
            leaderPmdId: parsed.species,
            regionId: parsed.regionId,
            level: typeof parsed.level === 'number' ? parsed.level : 1,
          });
        }
      }
    } catch {
      // ignore invalid save JSON
    }
  }

  navigateTo(path: string): void {
    void this.router.navigateByUrl(path);
  }

  continueAdventure(): void {
    if (this.save3d()) {
      void this.router.navigateByUrl('/exploration?engine=3d');
      return;
    }
    void this.router.navigateByUrl('/play');
  }

  onWebglFailed(): void {
    this.webglAvailable.set(false);
  }

  async exitApplication(): Promise<void> {
    if (this.platform.isTauriDesktop()) {
      await this.platform.exitApp().catch(() => undefined);
      return;
    }
    this.exitNotice.set(true);
  }
}
