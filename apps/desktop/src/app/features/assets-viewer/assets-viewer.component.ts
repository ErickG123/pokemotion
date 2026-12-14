import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { type Direction8 } from '@pokemotion/contracts';
import { parseAnimDataXml } from '@pokemotion/asset-engine';
import { ALL_POKEMON_CATALOG, type PokemonCatalogEntry } from '@pokemotion/pokemon-domain';
import { SpritePreviewComponent } from '../../shared/ui/sprite-preview/sprite-preview.component';
import {
  DEFAULT_SPRITE_DEBUG,
  type SpriteFrameInfo,
  type SpritePreviewDebugOptions,
} from '../../shared/ui/sprite-preview/sprite-preview.model';

interface LoadedManifestView {
  readonly speciesId: string;
  readonly license: string;
  readonly credit: string;
  readonly animations: readonly string[];
  readonly idleSheetUrl: string | null;
}

@Component({
  selector: 'pm-assets-viewer',
  imports: [TranslocoPipe, SpritePreviewComponent],
  templateUrl: './assets-viewer.component.html',
  styleUrl: './assets-viewer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetsViewerComponent {
  private readonly router = inject(Router);

  readonly catalog = ALL_POKEMON_CATALOG;
  readonly directions: readonly Direction8[] = ['s', 'se', 'e', 'ne', 'n', 'nw', 'w', 'sw'];
  readonly query = signal('');
  readonly selected = signal<PokemonCatalogEntry>(ALL_POKEMON_CATALOG[0]!);
  readonly selectedAnim = signal<string>('Idle');
  readonly selectedDirection = signal<Direction8>('s');
  readonly paused = signal(false);
  readonly speedMultiplier = signal<number>(1);
  readonly stepTrigger = signal<number>(0);
  readonly showRawSheet = signal(false);
  readonly debugOptions = signal<SpritePreviewDebugOptions>({
    ...DEFAULT_SPRITE_DEBUG,
    showBoundingBox: true,
    showOrigin: true,
  });
  readonly frameInfo = signal<SpriteFrameInfo | null>(null);
  readonly loadedView = signal<LoadedManifestView | null>(null);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    void this.loadSpecies(this.selected());
  }

  filteredCatalog(): PokemonCatalogEntry[] {
    const q = this.query().trim().toLowerCase();
    if (!q) return [...this.catalog];
    return this.catalog.filter(
      (c) => c.displayName.toLowerCase().includes(q) || c.pmdId.includes(q),
    );
  }

  async loadSpecies(entry: PokemonCatalogEntry): Promise<void> {
    this.selected.set(entry);
    this.errorMessage.set(null);
    try {
      const [manifestRes, xmlRes] = await Promise.all([
        fetch(`/assets/manifests/spritecollab/${entry.pmdId}.json`),
        fetch(`/assets/sprites/spritecollab/${entry.pmdId}/AnimData.xml`),
      ]);
      if (!manifestRes.ok || !xmlRes.ok) {
        this.loadedView.set(null);
        this.errorMessage.set(`Missing local manifest/AnimData for ${entry.pmdId}`);
        return;
      }
      const manifest = (await manifestRes.json()) as {
        license: string;
        credits: { author: string }[];
        files: { idleSheet: string | null };
      };
      const xmlText = await xmlRes.text();
      const parsed = parseAnimDataXml(xmlText);
      const animNames = parsed.animations.map((a) => a.name);
      this.loadedView.set({
        speciesId: entry.pmdId,
        license: manifest.license,
        credit: manifest.credits[0]?.author ?? 'PMDCollab',
        animations: animNames,
        idleSheetUrl: manifest.files.idleSheet
          ? `/assets/sprites/${manifest.files.idleSheet}`
          : null,
      });
      if (!animNames.includes(this.selectedAnim())) {
        this.selectedAnim.set(animNames[0] ?? 'Idle');
      }
    } catch (err) {
      this.loadedView.set(null);
      this.errorMessage.set(err instanceof Error ? err.message : 'Failed to load asset');
    }
  }

  togglePause(): void {
    this.paused.update((p) => !p);
  }

  stepFrame(): void {
    this.paused.set(true);
    this.stepTrigger.update((n) => n + 1);
  }

  toggleDebugKey(key: keyof SpritePreviewDebugOptions): void {
    this.debugOptions.update((d) => ({ ...d, [key]: !d[key] }));
  }

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  goBack(): void {
    void this.router.navigateByUrl('/');
  }
}
