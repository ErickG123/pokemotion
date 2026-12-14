import type { Direction8, InputIntent } from '@pokemotion/contracts';
import {
  stepExplorerEntity,
  type ExplorerEntity,
  type ObstacleBox,
  type WorldBounds,
} from '@pokemotion/game-domain';

export const FIXED_STEP_MS = 1000 / 60;
export const MAX_FRAME_DELTA_MS = 100;

export const PMD_DIRECTION_ROW: Record<Direction8, number> = {
  s: 0,
  se: 1,
  e: 2,
  ne: 3,
  n: 4,
  nw: 5,
  w: 6,
  sw: 7,
};

export interface SimulationStepResult {
  readonly current: ExplorerEntity;
  readonly previous: ExplorerEntity;
  readonly interpolationAlpha: number;
  readonly stepsExecuted: number;
}

export class FixedStepExplorerSimulation {
  private accumulatorMs = 0;
  private previousState: ExplorerEntity;
  private currentState: ExplorerEntity;

  constructor(
    initialState: ExplorerEntity,
    private readonly bounds: WorldBounds,
    private readonly obstacles: readonly ObstacleBox[] = [],
  ) {
    this.previousState = initialState;
    this.currentState = initialState;
  }

  getState(): ExplorerEntity {
    return this.currentState;
  }

  advance(frameDeltaMs: number, sampleIntent: (tick: number) => InputIntent): SimulationStepResult {
    const clampedDelta = Math.min(MAX_FRAME_DELTA_MS, Math.max(0, frameDeltaMs));
    this.accumulatorMs += clampedDelta;

    let stepsExecuted = 0;
    const dtSeconds = FIXED_STEP_MS / 1000;

    while (this.accumulatorMs >= FIXED_STEP_MS) {
      this.previousState = this.currentState;
      const intent = sampleIntent(this.currentState.tick + 1);
      this.currentState = stepExplorerEntity(
        this.currentState,
        intent,
        dtSeconds,
        this.bounds,
        this.obstacles,
      );
      this.accumulatorMs -= FIXED_STEP_MS;
      stepsExecuted += 1;
    }

    return {
      current: this.currentState,
      previous: this.previousState,
      interpolationAlpha: this.accumulatorMs / FIXED_STEP_MS,
      stepsExecuted,
    };
  }
}

export * from './animation-engine';
