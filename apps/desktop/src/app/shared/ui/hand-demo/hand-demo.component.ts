import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'pm-hand-demo',
  templateUrl: './hand-demo.component.html',
  styleUrl: './hand-demo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HandDemoComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('demoCanvas');

  readonly gestureId = input.required<string>();
  readonly sizePx = input<number>(128);
  readonly mirrored = input<boolean>(false);
  readonly slowMotion = input<boolean>(false);

  readonly paused = signal(false);
  private phase = 0;
  private rafId: number | null = null;
  private lastMs = 0;

  constructor() {
    effect(() => {
      this.gestureId();
      this.mirrored();
      this.draw(this.phase);
    });

    const loop = (nowMs: number) => {
      if (this.lastMs === 0) this.lastMs = nowMs;
      const dt = Math.min(0.05, (nowMs - this.lastMs) / 1000);
      this.lastMs = nowMs;
      if (!this.paused()) {
        this.phase = (this.phase + dt * (this.slowMotion() ? 0.6 : 1.4)) % (Math.PI * 2);
        this.draw(this.phase);
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);

    this.destroyRef.onDestroy(() => {
      if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    });
  }

  restart(): void {
    this.phase = 0;
    this.draw(0);
  }

  private draw(t: number): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = this.sizePx();
    ctx.clearRect(0, 0, s, s);
    ctx.save();
    if (this.mirrored()) {
      ctx.translate(s, 0);
      ctx.scale(-1, 1);
    }

    const id = this.gestureId();
    const cx = s * 0.5;
    const cy = s * 0.62;
    const osc = (Math.sin(t) + 1) * 0.5;

    // Motion trajectory for dynamic / joystick gestures
    if (id === 'move_8way') {
      ctx.strokeStyle = 'rgba(212, 168, 79, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy - 10, s * 0.24, 0, Math.PI * 2);
      ctx.stroke();
    } else if (id === 'circle_motion') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy - 14, s * 0.22, 0, Math.PI * 1.65);
      ctx.stroke();
    } else if (id === 'forward_push') {
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 12);
      ctx.lineTo(cx + 24, cy - 12);
      ctx.stroke();
    }

    const offsetX =
      id === 'move_8way'
        ? Math.cos(t) * 14
        : id === 'circle_motion'
          ? Math.cos(t) * 12
          : id === 'forward_push'
            ? (osc - 0.5) * 28
            : 0;
    const offsetY = id === 'move_8way' || id === 'circle_motion' ? Math.sin(t) * 10 : 0;

    const wrist = { x: cx + offsetX, y: cy + 18 + offsetY };
    const palm = { x: cx + offsetX, y: cy + offsetY };

    // Finger extension ratios [thumb, index, middle, ring, pinky]
    let ext = [0.9, 0.9, 0.9, 0.9, 0.9];
    if (id === 'closed_fist') {
      const f = 1 - osc * 0.72;
      ext = [0.45, f, f, f, f];
    } else if (id === 'victory_peace') {
      ext = [0.45, 0.95, 0.95, 0.3, 0.3];
    } else if (id === 'pointing_up') {
      ext = [0.45, 0.98, 0.3, 0.3, 0.3];
    } else if (id === 'pinch') {
      ext = [0.7, 0.65, 0.9, 0.9, 0.9];
    } else if (id === 'thumbs_up') {
      ext = [1.0, 0.3, 0.3, 0.3, 0.3];
    } else if (id === 'thumbs_down') {
      ext = [-0.95, 0.3, 0.3, 0.3, 0.3];
    }

    const bases = [
      { x: palm.x - 16, y: palm.y + 4 },
      { x: palm.x - 11, y: palm.y - 12 },
      { x: palm.x - 3, y: palm.y - 14 },
      { x: palm.x + 6, y: palm.y - 12 },
      { x: palm.x + 14, y: palm.y - 8 },
    ];

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    // Palm base
    ctx.beginPath();
    ctx.moveTo(wrist.x, wrist.y);
    ctx.lineTo(palm.x, palm.y);
    ctx.stroke();

    bases.forEach((b, idx) => {
      const e = ext[idx] ?? 0.8;
      const tipX = idx === 0 ? b.x - 10 * Math.abs(e) : b.x;
      const tipY = idx === 0 ? b.y - 16 * e : b.y - 26 * e;
      ctx.beginPath();
      ctx.moveTo(wrist.x, wrist.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.fillStyle = '#f5ebd6';
      ctx.beginPath();
      ctx.arc(tipX, tipY, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }
}
