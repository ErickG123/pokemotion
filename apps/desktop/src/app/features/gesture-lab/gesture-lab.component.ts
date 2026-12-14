import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { VisionRuntimeService } from '../../core/vision/vision-runtime.service';
import { WebcamOverlayComponent } from '../../shared/ui/webcam-overlay/webcam-overlay.component';

@Component({
  selector: 'pm-gesture-lab',
  imports: [TranslocoPipe, WebcamOverlayComponent],
  templateUrl: './gesture-lab.component.html',
  styleUrl: './gesture-lab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GestureLabComponent {
  private readonly router = inject(Router);
  private readonly vision = inject(VisionRuntimeService);

  readonly overlay = this.vision.overlay;
  readonly timeline = this.vision.timeline;
  readonly dummyHp = signal(100);

  async startWebcam(): Promise<void> {
    await this.vision.start();
  }

  stopWebcam(): void {
    this.vision.stop();
  }

  triggerTrainingHit(): void {
    this.dummyHp.update((hp) => (hp <= 20 ? 100 : hp - 20));
  }

  goBack(): void {
    this.vision.stop();
    void this.router.navigateByUrl('/');
  }
}
