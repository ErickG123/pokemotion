import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  MOVES_CATALOG,
  type MoveDefinition,
  type PokemonCatalogEntry,
  type PokemonElementType,
  STARTER_CATALOG,
  filterCatalog,
} from '@pokemotion/pokemon-domain';
import { GameSessionService } from '../../core/session/game-session.service';
import { SettingsService } from '../../core/settings/settings.service';
import { SpritePreviewComponent } from '../../shared/ui/sprite-preview/sprite-preview.component';

@Component({
  selector: 'pm-starter-select',
  imports: [TranslocoPipe, SpritePreviewComponent],
  templateUrl: './starter-select.component.html',
  styleUrl: './starter-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StarterSelectComponent {
  private readonly router = inject(Router);
  private readonly session = inject(GameSessionService);
  private readonly settingsService = inject(SettingsService);

  readonly query = signal('');
  readonly typeFilter = signal<PokemonElementType | 'all'>('all');
  readonly selectedStarter = signal<PokemonCatalogEntry>(this.session.state().selectedStarter);
  readonly detailAnim = signal<'Idle' | 'Walk'>('Idle');
  readonly showReferenceStats = signal(false);

  readonly lang = computed(() => this.settingsService.settings().language);
  readonly filteredStarters = computed(() =>
    filterCatalog(STARTER_CATALOG, this.query(), this.typeFilter()),
  );

  select(entry: PokemonCatalogEntry): void {
    this.selectedStarter.set(entry);
  }

  onCardKeydown(event: KeyboardEvent): void {
    const list = this.filteredStarters();
    if (list.length === 0) return;
    const idx = list.findIndex((s) => s.nationalId === this.selectedStarter().nationalId);
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = list[(idx + 1) % list.length];
      if (next) this.select(next);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = list[(idx - 1 + list.length) % list.length];
      if (prev) this.select(prev);
    }
  }

  getMoves(entry: PokemonCatalogEntry): MoveDefinition[] {
    return entry.moves
      .map((id) => MOVES_CATALOG.find((m) => m.id === id))
      .filter((m): m is MoveDefinition => Boolean(m));
  }

  moveLabel(move: MoveDefinition): string {
    return this.lang() === 'pt-BR' ? move.namePt : move.nameEn;
  }

  primaryElement(): PokemonElementType {
    return this.selectedStarter().types[0] ?? 'normal';
  }

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  setTypeFilter(type: PokemonElementType | 'all'): void {
    this.typeFilter.set(type);
  }

  startExploration(): void {
    this.session.selectStarter(this.selectedStarter().nationalId);
    void this.router.navigateByUrl('/exploration');
  }

  goBack(): void {
    void this.router.navigateByUrl('/');
  }
}
