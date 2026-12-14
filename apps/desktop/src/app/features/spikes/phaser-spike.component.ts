import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import Phaser from 'phaser';
import { FixedStepExplorerSimulation } from '@pokemotion/game-engine';
import { KeyboardInputAdapter } from '@pokemotion/input-engine';
import { type PhaserHudSnapshot } from './phaser-spike.model';

const STAGE_WIDTH = 480;
const STAGE_HEIGHT = 280;

@Component({
  selector: 'pm-phaser-spike',
  imports: [TranslocoPipe],
  templateUrl: './phaser-spike.component.html',
  styleUrl: './phaser-spike.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhaserSpikeComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly canvasHost = viewChild.required<ElementRef<HTMLDivElement>>('canvasHost');

  readonly hud = signal<PhaserHudSnapshot>({
    x: 240,
    y: 140,
    tick: 0,
    facing: 's',
  });

  constructor() {
    afterNextRender(() => {
      this.mountPhaserSpike();
    });
  }

  private mountPhaserSpike(): void {
    const keyboard = new KeyboardInputAdapter();
    const simulation = new FixedStepExplorerSimulation(
      { x: 240, y: 140, facing: 's', speedPxPerSec: 160, tick: 0 },
      { width: STAGE_WIDTH, height: STAGE_HEIGHT, margin: 20 },
    );

    const onKeyDown = (event: KeyboardEvent) => keyboard.setKey(event.code, true);
    const onKeyUp = (event: KeyboardEvent) => keyboard.setKey(event.code, false);
    const onBlur = () => keyboard.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    let marker: Phaser.GameObjects.Arc | null = null;
    let lastHudUpdateMs = 0;
    const updateHud = this.hud;

    class Exp00SpikeScene extends Phaser.Scene {
      constructor() {
        super('Exp00SpikeScene');
      }

      create(): void {
        const grid = this.add.graphics();
        grid.lineStyle(1, 0x2b415e, 0.55);
        for (let x = 0; x <= STAGE_WIDTH; x += 32) {
          grid.lineBetween(x, 0, x, STAGE_HEIGHT);
        }
        for (let y = 0; y <= STAGE_HEIGHT; y += 32) {
          grid.lineBetween(0, y, STAGE_WIDTH, y);
        }
        marker = this.add.circle(240, 140, 12, 0x38bdf8);
        marker.setStrokeStyle(2, 0xeef4fc);
      }

      override update(time: number, delta: number): void {
        const result = simulation.advance(delta, (tick) => keyboard.sample(tick, time));
        if (marker) {
          const interpX =
            result.previous.x + (result.current.x - result.previous.x) * result.interpolationAlpha;
          const interpY =
            result.previous.y + (result.current.y - result.previous.y) * result.interpolationAlpha;
          marker.setPosition(interpX, interpY);
        }

        if (time - lastHudUpdateMs >= 100) {
          lastHudUpdateMs = time;
          updateHud.set({
            x: Math.round(result.current.x),
            y: Math.round(result.current.y),
            tick: result.current.tick,
            facing: result.current.facing,
          });
        }
      }
    }

    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: this.canvasHost().nativeElement,
      width: STAGE_WIDTH,
      height: STAGE_HEIGHT,
      backgroundColor: '#0f1722',
      scene: [new Exp00SpikeScene()],
      banner: false,
    });

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      game.destroy(true);
    });
  }
}
