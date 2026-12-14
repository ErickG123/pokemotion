import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { VisionRuntimeService } from '../../core/vision/vision-runtime.service';

@Component({
  selector: 'pm-observatory',
  imports: [TranslocoPipe],
  templateUrl: './observatory.component.html',
  styleUrl: './observatory.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ObservatoryComponent {
  private readonly router = inject(Router);
  private readonly vision = inject(VisionRuntimeService);

  private readonly refreshTick = signal(0);
  readonly exportedJson = signal<string | null>(null);

  readonly timeline = this.vision.timeline;
  readonly overlay = this.vision.overlay;
  readonly summary = computed(() => {
    this.refreshTick();
    this.vision.overlay();
    return this.vision.getMetricsBuffer().summarize();
  });

  exportJson(): void {
    this.exportedJson.set(this.vision.getMetricsBuffer().exportSanitizedJson());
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
