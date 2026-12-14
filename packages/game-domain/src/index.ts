import type { Direction8, InputIntent } from '@pokemotion/contracts';

export class SeededRng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  getState(): number {
    return this.state;
  }

  nextFloat(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

export interface WorldBounds {
  readonly width: number;
  readonly height: number;
  readonly margin: number;
}

export interface ObstacleBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type ExplorerAnimState = 'idle' | 'walk' | 'attack';

export interface ExplorerEntity {
  readonly x: number;
  readonly y: number;
  readonly facing: Direction8;
  readonly speedPxPerSec: number;
  readonly tick: number;
  readonly animState?: ExplorerAnimState;
  readonly attackTimerMs?: number;
}

function overlapsAnyObstacle(
  cx: number,
  cy: number,
  radius: number,
  obstacles: readonly ObstacleBox[],
): boolean {
  for (const box of obstacles) {
    const closestX = Math.max(box.x, Math.min(cx, box.x + box.width));
    const closestY = Math.max(box.y, Math.min(cy, box.y + box.height));
    const dx = cx - closestX;
    const dy = cy - closestY;
    if (dx * dx + dy * dy < radius * radius) {
      return true;
    }
  }
  return false;
}

export function stepExplorerEntity(
  entity: ExplorerEntity,
  intent: InputIntent,
  dtSeconds: number,
  bounds: WorldBounds,
  obstacles: readonly ObstacleBox[] = [],
  colliderRadius = 10,
): ExplorerEntity {
  const dx = intent.moveX;
  const dy = intent.moveY;
  const magnitude = Math.hypot(dx, dy);
  const normX = magnitude > 1 ? dx / magnitude : dx;
  const normY = magnitude > 1 ? dy / magnitude : dy;

  const minX = bounds.margin;
  const maxX = Math.max(bounds.margin, bounds.width - bounds.margin);
  const minY = bounds.margin;
  const maxY = Math.max(bounds.margin, bounds.height - bounds.margin);

  const candidateX = Math.min(
    maxX,
    Math.max(minX, entity.x + normX * entity.speedPxPerSec * dtSeconds),
  );
  const resolvedX = overlapsAnyObstacle(candidateX, entity.y, colliderRadius, obstacles)
    ? entity.x
    : candidateX;

  const candidateY = Math.min(
    maxY,
    Math.max(minY, entity.y + normY * entity.speedPxPerSec * dtSeconds),
  );
  const resolvedY = overlapsAnyObstacle(resolvedX, candidateY, colliderRadius, obstacles)
    ? entity.y
    : candidateY;

  const prevAttackTimer = entity.attackTimerMs ?? 0;
  const nextAttackTimer = intent.actions.attack
    ? 260
    : Math.max(0, prevAttackTimer - dtSeconds * 1000);

  const animState: ExplorerAnimState =
    nextAttackTimer > 0 ? 'attack' : magnitude > 0.05 ? 'walk' : 'idle';

  return {
    x: resolvedX,
    y: resolvedY,
    facing: magnitude > 0.01 ? intent.facing : entity.facing,
    speedPxPerSec: entity.speedPxPerSec,
    tick: entity.tick + 1,
    animState,
    attackTimerMs: nextAttackTimer,
  };
}

export * from './progression';
export * from './ecosystem';
export * from './events';
export * from './spatial';
export * from './depth-sorting';

export * from './navigation-3d';

export * from './team-companions';
