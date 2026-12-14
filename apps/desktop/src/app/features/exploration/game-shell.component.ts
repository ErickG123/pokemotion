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
import { findMoveById } from '@pokemotion/pokemon-domain';
import { REGION_CATALOG, type RegionMapId } from '@pokemotion/world-engine';
import { AdventureStateService } from '../../core/progression/adventure-state.service';
import { GameSessionService } from '../../core/session/game-session.service';
import { SettingsService } from '../../core/settings/settings.service';
import { VisionRuntimeService } from '../../core/vision/vision-runtime.service';
import { SpritePreviewComponent } from '../../shared/ui/sprite-preview/sprite-preview.component';
import { WebcamOverlayComponent } from '../../shared/ui/webcam-overlay/webcam-overlay.component';
import {
  HUD_PROFILE_LABELS,
  HUD_PROFILE_ORDER,
  type HudPresentationProfile,
  resolveHudVisibility,
} from './hud-presentation.model';
import { PhaserHostComponent } from './phaser-host.component';
import { type ExplorationHudState } from './phaser-host.model';
import { ThreeHostComponent } from './three-host.component';

@Component({
  selector: 'pm-game-shell',
  imports: [
    TranslocoPipe,
    PhaserHostComponent,
    ThreeHostComponent,
    WebcamOverlayComponent,
    SpritePreviewComponent,
  ],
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
  private readonly adventure = inject(AdventureStateService);

  readonly starter = computed(() => this.session.state().selectedStarter);
  readonly settings = this.settingsService.settings;
  readonly visionState = this.vision.overlay;
  readonly playerPokemon = computed(() => this.adventure.snapshot().playerPokemon);
  readonly evolutionCandidates = this.adventure.evolutionCandidates;
  readonly hasReadyEvolution = this.adventure.hasReadyEvolution;
  readonly paused = signal(false);
  readonly previewCollapsed = signal(false);
  readonly inspectorOpen = signal(false);
  readonly profileOpen = signal(false);
  readonly evolutionStatus = signal<string | null>(null);
  readonly hudProfile = signal<HudPresentationProfile>('contextual');
  readonly rendererMode = signal<'2d' | '3d'>(
    typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('engine') === '3d'
      ? '3d'
      : '2d',
  );
  readonly regions = REGION_CATALOG;
  readonly currentRegionId = signal<RegionMapId>('floresta-verdejante');
  readonly currentRegionName = computed(() => {
    const id = this.currentRegionId();
    const meta = REGION_CATALOG.find((r) => r.id === id);
    if (!meta) return id;
    return this.settings().language === 'pt-BR' ? meta.namePt : meta.nameEn;
  });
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
  readonly hudVisibility = computed(() =>
    resolveHudVisibility(this.hudProfile(), this.hud().target !== null),
  );
  readonly hudProfileLabel = computed(() => {
    const entry = HUD_PROFILE_LABELS[this.hudProfile()];
    return this.settings().language === 'pt-BR' ? entry.pt : entry.en;
  });

  constructor() {
    void this.adventure.initialize().then(() => {
      this.adventure.syncStarterSpecies(this.starter());
    });
    const onShortcut = (event: KeyboardEvent) => {
      if (event.code === 'F8' && !event.repeat) {
        this.inspectorOpen.update((v) => !v);
      }
      if (event.code === 'KeyP' && !event.repeat) {
        this.toggleProfile();
      }
      if (event.code === 'KeyH' && !event.repeat) {
        this.cycleHudProfile();
      }
    };
    window.addEventListener('keydown', onShortcut);
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('keydown', onShortcut);
      this.vision.stop();
    });
  }

  cycleHudProfile(): void {
    const idx = HUD_PROFILE_ORDER.indexOf(this.hudProfile());
    const next = HUD_PROFILE_ORDER[(idx + 1) % HUD_PROFILE_ORDER.length]!;
    this.hudProfile.set(next);
  }

  setHudProfile(profile: HudPresentationProfile): void {
    this.hudProfile.set(profile);
  }

  moveDisplayName(moveId: string): string {
    const def = findMoveById(moveId);
    if (!def) return moveId.replace(/_/g, ' ');
    return this.settings().language === 'pt-BR' ? def.namePt : def.nameEn;
  }

  toggleProfile(): void {
    this.profileOpen.update((v) => !v);
    this.evolutionStatus.set(null);
  }

  openProfileFromPause(): void {
    this.paused.set(false);
    this.profileOpen.set(true);
  }

  triggerEvolution(targetNationalId: number): void {
    const res = this.adventure.evolvePlayerPokemon(targetNationalId);
    this.evolutionStatus.set(res.ok ? 'evolved' : (res.error ?? 'failed'));
  }

  equipMove(slotIndex: number, moveId: string): void {
    this.adventure.equipMove(slotIndex, moveId);
  }

  grantDebugXp(xp: number): void {
    this.adventure.grantPokemonXp(xp);
  }

  onHudChanged(state: ExplorationHudState): void {
    this.hud.set(state);
  }

  toggleRendererMode(): void {
    this.rendererMode.update((m) => (m === '2d' ? '3d' : '2d'));
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  onRegionChanged(regionId: RegionMapId): void {
    this.currentRegionId.set(regionId);
  }

  onRegionSelectEvent(event: Event): void {
    const select = event.target as HTMLSelectElement | null;
    if (select?.value) {
      this.currentRegionId.set(select.value as RegionMapId);
    }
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

  openSettings(): void {
    void this.router.navigateByUrl('/settings');
  }

  openMoveDex(): void {
    void this.router.navigateByUrl('/move-dex');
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
