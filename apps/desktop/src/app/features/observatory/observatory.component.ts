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
import { ContentCatalogService } from '../../core/content/content-catalog.service';
import { AdventureStateService } from '../../core/progression/adventure-state.service';
import { VisionRuntimeService } from '../../core/vision/vision-runtime.service';

@Component({
  selector: 'pm-observatory',
  imports: [TranslocoPipe],
  templateUrl: './observatory.component.html',
  styleUrl: './observatory.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ObservatoryComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly vision = inject(VisionRuntimeService);
  private readonly catalog = inject(ContentCatalogService);
  private readonly adventure = inject(AdventureStateService);

  private readonly refreshTick = signal(0);
  readonly exportedJson = signal<string | null>(null);

  readonly timeline = this.vision.timeline;
  readonly overlay = this.vision.overlay;
  readonly contentCoverage = this.catalog.coverage;
  readonly contentValidation = this.catalog.validation;
  readonly adventureSnapshot = this.adventure.snapshot;
  readonly summary = computed(() => {
    this.refreshTick();
    this.vision.overlay();
    return this.vision.getMetricsBuffer().summarize();
  });

  ngOnInit(): void {
    void this.catalog.ensureLoaded();
    void this.adventure.initialize();
  }

  exportJson(): void {
    const payload = {
      vision: JSON.parse(this.vision.getMetricsBuffer().exportSanitizedJson()) as unknown,
      contentValidation: this.contentValidation(),
      adventure: this.adventureSnapshot(),
    };
    this.exportedJson.set(JSON.stringify(payload, null, 2));
  }

  clearMetrics(): void {
    this.vision.getMetricsBuffer().clear();
    this.refreshTick.update((n) => n + 1);
    this.exportedJson.set(null);
  }

  goBack(): void {
    void this.router.navigateByUrl('/');
  }
}
