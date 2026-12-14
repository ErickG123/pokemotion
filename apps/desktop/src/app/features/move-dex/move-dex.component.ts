import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { MOVES_CATALOG, type MoveDefinition, STARTER_CATALOG } from '@pokemotion/pokemon-domain';
import { SettingsService } from '../../core/settings/settings.service';
import { SpritePreviewComponent } from '../../shared/ui/sprite-preview/sprite-preview.component';

const VFX_ROW_BY_MOVE: Record<string, number> = {
  tackle: 0,
  scratch: 0,
  quick_attack: 0,
  vine_whip: 1,
  razor_leaf: 2,
  leech_seed: 2,
  ember: 3,
  flamethrower: 3,
  fire_spin: 4,
  water_gun: 5,
  bubble: 6,
  water_pulse: 5,
  thunder_shock: 7,
  thunderbolt: 7,
  electro_ball: 8,
  swift: 9,
  sand_attack: 10,
};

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
    return VFX_ROW_BY_MOVE[move.id] ?? 0;
  }

  goBack(): void {
    void this.router.navigateByUrl('/');
  }
}
