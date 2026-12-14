import {
  clampNormalizedAxis,
  createNeutralInputIntent,
  type Direction8,
  type InputIntent,
} from '@pokemotion/contracts';

export function resolveDirection8(moveX: number, moveY: number, fallback: Direction8): Direction8 {
  if (Math.abs(moveX) < 0.1 && Math.abs(moveY) < 0.1) {
    return fallback;
  }
  const horiz = moveX > 0.25 ? 'e' : moveX < -0.25 ? 'w' : '';
  const vert = moveY > 0.25 ? 's' : moveY < -0.25 ? 'n' : '';
  const combined = `${vert}${horiz}` as Direction8;
  return combined || fallback;
}

export type InputArbitrationMode = 'keyboard' | 'webcam' | 'hybrid';

export class KeyboardInputAdapter {
  private readonly pressedKeys = new Set<string>();
  private lastFacing: Direction8 = 's';
  private previousInteract = false;
  private previousAttack = false;
  private previousSpecial = false;
  private previousDash = false;
  private previousTargetNext = false;
  private previousMenu = false;

  setKey(code: string, isDown: boolean): void {
    if (isDown) {
      this.pressedKeys.add(code);
    } else {
      this.pressedKeys.delete(code);
    }
  }

  hasActiveInput(): boolean {
    return this.pressedKeys.size > 0;
  }

  clear(): void {
    this.pressedKeys.clear();
    this.previousInteract = false;
    this.previousAttack = false;
    this.previousSpecial = false;
    this.previousDash = false;
    this.previousTargetNext = false;
    this.previousMenu = false;
  }

  sample(tick: number, timestampMs: number): InputIntent {
    const up = this.pressedKeys.has('KeyW') || this.pressedKeys.has('ArrowUp');
    const down = this.pressedKeys.has('KeyS') || this.pressedKeys.has('ArrowDown');
    const left = this.pressedKeys.has('KeyA') || this.pressedKeys.has('ArrowLeft');
    const right = this.pressedKeys.has('KeyD') || this.pressedKeys.has('ArrowRight');

    const moveX = clampNormalizedAxis((right ? 1 : 0) - (left ? 1 : 0));
    const moveY = clampNormalizedAxis((down ? 1 : 0) - (up ? 1 : 0));
    this.lastFacing = resolveDirection8(moveX, moveY, this.lastFacing);

    const interactHeld = this.pressedKeys.has('KeyE') || this.pressedKeys.has('Enter');
    const attackHeld = this.pressedKeys.has('Space');
    const specialHeld = this.pressedKeys.has('KeyQ');
    const dashHeld = this.pressedKeys.has('ShiftLeft') || this.pressedKeys.has('ShiftRight');
    const targetNextHeld = this.pressedKeys.has('Tab');
    const menuHeld = this.pressedKeys.has('Escape');

    const intent: InputIntent = {
      tick,
      timestampMs,
      source: 'keyboard',
      moveX,
      moveY,
      facing: this.lastFacing,
      actions: {
        interact: interactHeld && !this.previousInteract,
        attack: attackHeld && !this.previousAttack,
        special: specialHeld && !this.previousSpecial,
        dash: dashHeld && !this.previousDash,
        targetNext: targetNextHeld && !this.previousTargetNext,
        menu: menuHeld && !this.previousMenu,
      },
    };

    this.previousInteract = interactHeld;
    this.previousAttack = attackHeld;
    this.previousSpecial = specialHeld;
    this.previousDash = dashHeld;
    this.previousTargetNext = targetNextHeld;
    this.previousMenu = menuHeld;

    return intent;
  }
}

export class InputRouter {
  arbitrate(options: {
    mode: InputArbitrationMode;
    tick: number;
    nowMs: number;
    paused: boolean;
    trackingTtlMs: number;
    keyboardIntent: InputIntent;
    keyboardActive: boolean;
    visionIntent: InputIntent | null;
  }): InputIntent {
    if (options.paused) {
      return createNeutralInputIntent(options.tick, options.nowMs);
    }

    if (options.mode === 'keyboard') {
      return options.keyboardIntent;
    }

    const visionValid =
      options.visionIntent !== null &&
      options.nowMs - options.visionIntent.timestampMs <= options.trackingTtlMs;

    if (options.mode === 'webcam') {
      return visionValid && options.visionIntent
        ? options.visionIntent
        : createNeutralInputIntent(options.tick, options.nowMs);
    }

    if (options.keyboardActive) {
      return options.keyboardIntent;
    }

    return visionValid && options.visionIntent
      ? options.visionIntent
      : createNeutralInputIntent(options.tick, options.nowMs);
  }
}

export class ReplayInputAdapter {
  private index = 0;

  constructor(private readonly recording: readonly InputIntent[]) {}

  next(tick: number, timestampMs: number): InputIntent {
    const entry = this.recording[this.index];
    if (!entry) {
      return createNeutralInputIntent(tick, timestampMs);
    }
    this.index += 1;
    return { ...entry, tick, timestampMs };
  }
}

export * from './spatial-input-3d';
