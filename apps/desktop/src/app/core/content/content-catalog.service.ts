import { Injectable, computed, signal } from '@angular/core';
import {
  type ContentAchievementDefinition,
  type ContentBalancingPreset,
  type ContentBundle,
  type ContentCatalogManifest,
  type ContentDialogueDefinition,
  type ContentDungeonDefinition,
  type ContentEncounterTable,
  type ContentItemDefinition,
  type ContentMoveDefinition,
  type ContentNpcDefinition,
  type ContentQuestDefinition,
  type ContentValidationResult,
  type ContentWorldRegion,
  validateContentBundle,
} from '@pokemotion/content-engine';

interface WorldsFile {
  readonly biomes: ContentBundle['biomes'];
  readonly regions: ContentBundle['regions'];
  readonly dungeons: ContentBundle['dungeons'];
}

interface DialoguesNpcsFile {
  readonly dialogues: readonly ContentDialogueDefinition[];
  readonly npcs: readonly ContentNpcDefinition[];
}

interface VfxManifestFile {
  readonly categories?: readonly { readonly id: string }[];
}

@Injectable({ providedIn: 'root' })
export class ContentCatalogService {
  private readonly bundleSignal = signal<ContentBundle | null>(null);
  private readonly validationSignal = signal<ContentValidationResult | null>(null);
  private readonly loadingSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);
  private loadPromise: Promise<void> | null = null;

  readonly bundle = this.bundleSignal.asReadonly();
  readonly validation = this.validationSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();
  readonly coverage = computed(() => this.validationSignal()?.coverage ?? null);

  async ensureLoaded(): Promise<ContentBundle | null> {
    if (this.bundleSignal()) {
      return this.bundleSignal();
    }
    if (!this.loadPromise) {
      this.loadPromise = this.loadFromRuntimeAssets();
    }
    await this.loadPromise;
    return this.bundleSignal();
  }

  getRegions(): readonly ContentWorldRegion[] {
    return this.bundleSignal()?.regions ?? [];
  }

  getDungeons(): readonly ContentDungeonDefinition[] {
    return this.bundleSignal()?.dungeons ?? [];
  }

  getEncounters(): readonly ContentEncounterTable[] {
    return this.bundleSignal()?.encounters ?? [];
  }

  getMoves(): readonly ContentMoveDefinition[] {
    return this.bundleSignal()?.moves ?? [];
  }

  getItems(): readonly ContentItemDefinition[] {
    return this.bundleSignal()?.items ?? [];
  }

  getQuests(): readonly ContentQuestDefinition[] {
    return this.bundleSignal()?.quests ?? [];
  }

  getNpcs(): readonly ContentNpcDefinition[] {
    return this.bundleSignal()?.npcs ?? [];
  }

  getDialogues(): readonly ContentDialogueDefinition[] {
    return this.bundleSignal()?.dialogues ?? [];
  }

  getAchievements(): readonly ContentAchievementDefinition[] {
    return this.bundleSignal()?.achievements ?? [];
  }

  getBalancingPresets(): readonly ContentBalancingPreset[] {
    return this.bundleSignal()?.balancing ?? [];
  }

  private async loadFromRuntimeAssets(): Promise<void> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    try {
      const [
        manifest,
        moves,
        encounters,
        worlds,
        items,
        quests,
        dialoguesNpcs,
        achievements,
        balancing,
        vfxManifest,
      ] = await Promise.all([
        this.fetchJson<ContentCatalogManifest>('/assets/content/catalog.manifest.json'),
        this.fetchJson<ContentMoveDefinition[]>('/assets/content/moves/moves.json'),
        this.fetchJson<ContentEncounterTable[]>('/assets/content/encounters/encounters.json'),
        this.fetchJson<WorldsFile>('/assets/content/worlds/worlds.json'),
        this.fetchJson<ContentItemDefinition[]>('/assets/content/items/items.json'),
        this.fetchJson<ContentQuestDefinition[]>('/assets/content/quests/quests.json'),
        this.fetchJson<DialoguesNpcsFile>('/assets/content/dialogues/npcs-dialogues.json'),
        this.fetchJson<ContentAchievementDefinition[]>(
          '/assets/content/achievements/achievements.json',
        ),
        this.fetchJson<ContentBalancingPreset[]>('/assets/content/balancing/balancing.json'),
        this.fetchJson<VfxManifestFile>('/assets/content/worlds/vfx-manifest.json'),
      ]);

      const bundle: ContentBundle = {
        manifest,
        moves,
        biomes: worlds.biomes,
        encounters,
        regions: worlds.regions,
        dungeons: worlds.dungeons,
        items,
        quests,
        dialogues: dialoguesNpcs.dialogues,
        npcs: dialoguesNpcs.npcs,
        achievements,
        balancing,
      };
      const vfxIds = new Set((vfxManifest.categories ?? []).map((c) => c.id));
      const validation = validateContentBundle(bundle, vfxIds);
      this.bundleSignal.set(bundle);
      this.validationSignal.set(validation);
    } catch (error) {
      this.errorSignal.set(error instanceof Error ? error.message : 'content_load_failed');
    } finally {
      this.loadingSignal.set(false);
    }
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading ${url}`);
    }
    return (await response.json()) as T;
  }
}
