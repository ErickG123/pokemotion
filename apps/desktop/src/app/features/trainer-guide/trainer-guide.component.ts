import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  GESTURE_REGISTRY,
  type GestureCategory,
  type GestureRegistryEntry,
  filterGestures,
} from '@pokemotion/gesture-engine';
import { TrainingProgressService } from '../../core/guide/training-progress.service';
import { GameSessionService } from '../../core/session/game-session.service';
import { SettingsService } from '../../core/settings/settings.service';
import { VisionRuntimeService } from '../../core/vision/vision-runtime.service';
import { HandDemoComponent } from '../../shared/ui/hand-demo/hand-demo.component';
import { SpritePreviewComponent } from '../../shared/ui/sprite-preview/sprite-preview.component';
import { WebcamOverlayComponent } from '../../shared/ui/webcam-overlay/webcam-overlay.component';

@Component({
  selector: 'pm-trainer-guide',
  imports: [TranslocoPipe, HandDemoComponent, SpritePreviewComponent, WebcamOverlayComponent],
  templateUrl: './trainer-guide.component.html',
  styleUrl: './trainer-guide.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrainerGuideComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly settingsService = inject(SettingsService);
  private readonly session = inject(GameSessionService);
  private readonly vision = inject(VisionRuntimeService);
  private readonly progress = inject(TrainingProgressService);

  readonly query = signal('');
  readonly category = signal<GestureCategory | 'all'>('all');
  readonly handFilter = signal<'all' | 'movement' | 'action' | 'either'>('all');
  readonly selectedGesture = signal<GestureRegistryEntry>(GESTURE_REGISTRY[1]!);
  readonly practiceMode = signal(false);
  readonly mirroredDemo = signal(false);
  readonly slowDemo = signal(false);
  readonly practiceFeedback = signal<string>('Aguardando jogador');

  readonly lang = computed(() => this.settingsService.settings().language);
  readonly starter = computed(() => this.session.state().selectedStarter);
  readonly overlay = this.vision.overlay;
  readonly progressRecords = this.progress.records;

  readonly filteredGestures = computed(() =>
    filterGestures(this.query(), this.category(), this.handFilter()),
  );

  constructor() {
    effect(() => {
      if (!this.practiceMode()) return;
      const snap = this.overlay();
      const target = this.selectedGesture();
      if (snap.state === 'disabled') {
        this.practiceFeedback.set('Aguardando autorização da câmera (ou use Teclado)');
        return;
      }
      if (snap.state === 'no_hand') {
        this.practiceFeedback.set('Posicione a mão dentro da câmera');
        return;
      }
      if (snap.state === 'low_confidence') {
        this.practiceFeedback.set('Confiança baixa — aproxime ou ilumine a mão');
        return;
      }
      if (target.pose && snap.pose === target.pose) {
        this.practiceFeedback.set('Gesto confirmado! Comando executado');
        this.progress.recordAttempt(target.id, true);
      } else if (snap.pose !== 'neutral') {
        this.practiceFeedback.set(`Gesto incorreto (${snap.pose})`);
      } else {
        this.practiceFeedback.set('Mão detectada — execute o gesto');
      }
    });

    this.destroyRef.onDestroy(() => {
      this.vision.stop();
    });
  }

  selectGesture(entry: GestureRegistryEntry): void {
    this.selectedGesture.set(entry);
    this.progress.markConsulted(entry.id);
    this.practiceFeedback.set('Aguardando jogador');
  }

  openPractice(): void {
    this.practiceMode.set(true);
    this.progress.markConsulted(this.selectedGesture().id);
  }

  async enablePracticeWebcam(): Promise<void> {
    await this.vision.start();
  }

  simulateKeyboardPractice(): void {
    this.progress.recordAttempt(this.selectedGesture().id, true);
    this.practiceFeedback.set('Comando executado via Teclado!');
  }

  pokemonAnimForGesture(entry: GestureRegistryEntry): string {
    if (entry.action === 'attack' || entry.action === 'special') return 'Attack';
    if (entry.action === 'move' || entry.action === 'dash') return 'Walk';
    return 'Idle';
  }

  gestureTitle(entry: GestureRegistryEntry): string {
    return this.lang() === 'pt-BR' ? entry.namePt : entry.nameEn;
  }

  gestureDesc(entry: GestureRegistryEntry): string {
    return this.lang() === 'pt-BR' ? entry.descriptionPt : entry.descriptionEn;
  }

  gestureSteps(entry: GestureRegistryEntry): readonly string[] {
    return this.lang() === 'pt-BR' ? entry.stepsPt : entry.stepsEn;
  }

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  resetTraining(): void {
    this.progress.resetAll();
  }

  goBack(): void {
    this.vision.stop();
    void this.router.navigateByUrl('/');
  }
}
