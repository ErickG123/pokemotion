import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { resolveMoveVfx } from '@pokemotion/battle-engine';
import { MOVES_CATALOG, type MoveDefinition, STARTER_CATALOG } from '@pokemotion/pokemon-domain';
import { SettingsService } from '../../core/settings/settings.service';
import { SpritePreviewComponent } from '../../shared/ui/sprite-preview/sprite-preview.component';

@Component({
  selector: 'pm-move-dex',
  imports: [TranslocoPipe, SpritePreviewComponent],
  templateUrl: './move-dex.component.html',
  styleUrl: './move-dex.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MoveDexComponent {
  private readonly router = inject(Router);
  private readonly settingsService = inject(SettingsService);

  readonly starters = STARTER_CATALOG;
  readonly moves = MOVES_CATALOG;
  readonly selectedStarter = signal(STARTER_CATALOG[0]!);
  readonly selectedMove = signal<MoveDefinition>(MOVES_CATALOG[0]!);
  readonly lang = computed(() => this.settingsService.settings().language);

  moveName(move: MoveDefinition): string {
    return this.lang() === 'pt-BR' ? move.namePt : move.nameEn;
  }

  vfxRow(move: MoveDefinition): number {
    return resolveMoveVfx(move.id, move.type).row;
  }

  goBack(): void {
    void this.router.navigateByUrl('/');
  }
}
