import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type Direction8 } from '@pokemotion/contracts';
import {
  computeSpriteSheetGrid,
  parseAnimDataXml,
  resolveAnimationWithFallback,
  type SpriteSheetGrid,
} from '@pokemotion/asset-engine';
import { PMD_DIRECTION_ROW } from '@pokemotion/game-engine';
import {
  DEFAULT_SPRITE_DEBUG,
  type SpriteFrameInfo,
  type SpritePreviewDebugOptions,
} from './sprite-preview.model';

@Component({
  selector: 'pm-sprite-preview',
  templateUrl: './sprite-preview.component.html',
  styleUrl: './sprite-preview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpritePreviewComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('spriteCanvas');

  readonly pmdId = input.required<string>();
  readonly animation = input<string>('Idle');
  readonly direction = input<Direction8>('s');
  readonly sizePx = input<number>(96);
  readonly scale = input<number>(2);
  readonly paused = input<boolean>(false);
  readonly speedMultiplier = input<number>(1);
  readonly stepTrigger = input<number>(0);
  readonly debug = input<SpritePreviewDebugOptions>(DEFAULT_SPRITE_DEBUG);

  readonly frameChanged = output<SpriteFrameInfo>();

  readonly loadFailed = signal(false);

  private loadedImage: HTMLImageElement | null = null;
  private grid: SpriteSheetGrid | null = null;
  private resolvedAnimName = 'Idle';
  private frameIndex = 0;
  private elapsedInFrameMs = 0;
  private lastTickMs = 0;
  private rafId: number | null = null;
  private lastStepTrigger = 0;

  constructor() {
    effect(() => {
      const id = this.pmdId();
      const anim = this.animation();
      void this.loadAssets(id, anim);
    });

    effect(() => {
      const trigger = this.stepTrigger();
      if (trigger !== this.lastStepTrigger) {
        this.lastStepTrigger = trigger;
        if (this.grid) {
          this.frameIndex = (this.frameIndex + 1) % this.grid.cols;
          this.drawFrame();
        }
      }
    });

    effect(() => {
      this.direction();
      this.debug();
      this.scale();
      this.drawFrame();
    });

    this.startLoop();
    this.destroyRef.onDestroy(() => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
      }
    });
  }

  private async loadAssets(pmdId: string, requestedAnim: string): Promise<void> {
    this.loadFailed.set(false);
    try {
      const xmlRes = await fetch(`/assets/sprites/spritecollab/${pmdId}/AnimData.xml`);
      if (!xmlRes.ok) {
        this.loadFailed.set(true);
        return;
      }
      const parsed = parseAnimDataXml(await xmlRes.text());
      const resolved = resolveAnimationWithFallback(parsed, requestedAnim);
      if (!resolved.entry || !resolved.resolved) {
        this.loadFailed.set(true);
        return;
      }

      const sheetName = `${resolved.resolved}-Anim.png`;
      const img = await this.loadImage(`/assets/sprites/spritecollab/${pmdId}/${sheetName}`);
      this.loadedImage = img;
      this.resolvedAnimName = resolved.resolved;
      this.grid = computeSpriteSheetGrid(img.naturalWidth, img.naturalHeight, resolved.entry);
      this.frameIndex = 0;
      this.elapsedInFrameMs = 0;
      this.drawFrame();
    } catch {
      this.loadFailed.set(true);
    }
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load ${src}`));
      img.src = src;
    });
  }

  private startLoop(): void {
    const tick = (nowMs: number) => {
      if (this.lastTickMs === 0) {
        this.lastTickMs = nowMs;
      }
      const dt = Math.min(100, nowMs - this.lastTickMs);
      this.lastTickMs = nowMs;

      if (!this.paused() && this.grid && this.grid.cols > 1) {
        const speed = Math.max(0.1, this.speedMultiplier());
        this.elapsedInFrameMs += dt * speed;
        const currentDuration = this.grid.durationsMs[this.frameIndex] ?? 120;
        if (this.elapsedInFrameMs >= currentDuration) {
          this.elapsedInFrameMs -= currentDuration;
          this.frameIndex = (this.frameIndex + 1) % this.grid.cols;
          this.drawFrame();
        }
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private drawFrame(): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas || !this.loadedImage || !this.grid) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = this.sizePx();
    ctx.clearRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = false;

    const row = Math.min(this.grid.rows - 1, PMD_DIRECTION_ROW[this.direction()] ?? 0);
    const col = this.frameIndex % this.grid.cols;

    const sx = col * this.grid.frameWidth;
    const sy = row * this.grid.frameHeight;

    const drawScale = this.scale();
    const dw = this.grid.frameWidth * drawScale;
    const dh = this.grid.frameHeight * drawScale;
    const dx = Math.round((size - dw) / 2);
    const dy = Math.round(size * 0.85 - dh * 0.8);

    const dbg = this.debug();
    if (dbg.showShadow) {
      ctx.save();
      ctx.fillStyle = 'rgba(6, 12, 18, 0.45)';
      ctx.beginPath();
      ctx.ellipse(Math.round(size / 2), Math.round(size * 0.82), 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.drawImage(
      this.loadedImage,
      sx,
      sy,
      this.grid.frameWidth,
      this.grid.frameHeight,
      dx,
      dy,
      dw,
      dh,
    );

    if (dbg.showBoundingBox) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.strokeRect(dx + 0.5, dy + 0.5, dw - 1, dh - 1);
    }

    if (dbg.showOrigin) {
      const ox = Math.round(size / 2);
      const oy = Math.round(size * 0.82);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(ox - 2, oy - 2, 5, 5);
    }

    this.frameChanged.emit({
      frameIndex: col,
      totalFrames: this.grid.cols,
      frameWidth: this.grid.frameWidth,
      frameHeight: this.grid.frameHeight,
      resolvedAnimation: this.resolvedAnimName,
      direction: this.direction(),
    });
  }
}
