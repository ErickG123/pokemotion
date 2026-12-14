import type { Direction8 } from '@pokemotion/contracts';

export interface PhaserHudSnapshot {
  readonly x: number;
  readonly y: number;
  readonly tick: number;
  readonly facing: Direction8;
}
