import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { VisionRuntimeService } from '../../../core/vision/vision-runtime.service';
import { CalibrationService } from '../../../core/calibration/calibration.service';

const HAND_CONNECTIONS: readonly [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [0, 17],
];

@Component({
  selector: 'pm-webcam-overlay',
  templateUrl: './webcam-overlay.component.html',
  styleUrl: './webcam-overlay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WebcamOverlayComponent {
  private readonly vision = inject(VisionRuntimeService);
  private readonly calibration = inject(CalibrationService);

  private readonly videoRef = viewChild<ElementRef<HTMLVideoElement>>('videoEl');
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('overlayCanvas');

  readonly showVideo = input<boolean>(true);
  readonly showLandmarks = input<boolean>(true);
  readonly snapshot = this.vision.overlay;

  constructor() {
    effect(() => {
      const snap = this.snapshot();
      const video = this.videoRef()?.nativeElement;
      const stream = this.vision.getStream();
      if (video && stream && video.srcObject !== stream) {
        video.srcObject = stream;
        void video.play().catch(() => undefined);
      }
      this.drawOverlay(snap);
    });
  }

  private drawOverlay(snap: ReturnType<typeof this.snapshot>): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!this.showLandmarks()) return;

    const cal = this.calibration.profile();
    const nx = cal.neutralX * w;
    const ny = cal.neutralY * h;
    const deadPx = cal.deadZoneRadius * cal.amplitudeRadius * w;

    ctx.strokeStyle = 'rgba(212, 168, 79, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(nx, ny, Math.max(8, deadPx), 0, Math.PI * 2);
    ctx.stroke();

    if (snap.landmarks.length >= 21) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      for (const [a, b] of HAND_CONNECTIONS) {
        const la = snap.landmarks[a];
        const lb = snap.landmarks[b];
        if (!la || !lb) continue;
        ctx.beginPath();
        ctx.moveTo(la.x * w, la.y * h);
        ctx.lineTo(lb.x * w, lb.y * h);
        ctx.stroke();
      }

      ctx.fillStyle = '#eef4fc';
      for (const lm of snap.landmarks) {
        ctx.beginPath();
        ctx.arc(lm.x * w, lm.y * h, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const px = snap.palmX * w;
      const py = snap.palmY * h;
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(px, py);
      ctx.stroke();
    }
  }
}
