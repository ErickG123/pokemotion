import type { Direction8 } from '@pokemotion/contracts';

export type MovementDomain = 'terrestrial' | 'flying' | 'floating' | 'aquatic';

export interface GroundAnchor {
  readonly worldX: number;
  readonly worldY: number;
  readonly originX: number;
  readonly originY: number;
  readonly elevationPx: number;
  readonly shadowWidth: number;
  readonly shadowHeight: number;
}

export function resolveGroundAnchor(
  worldX: number,
  worldY: number,
  domain: MovementDomain = 'terrestrial',
  scale = 1,
): GroundAnchor {
  const elevationPx = domain === 'flying' ? 6 : domain === 'floating' ? 4 : 0;
  return {
    worldX,
    worldY,
    originX: 0.5,
    originY: 0.72,
    elevationPx,
    shadowWidth: Math.round(18 * scale),
    shadowHeight: Math.round(8 * scale),
  };
}

export function worldToTile(
  worldX: number,
  worldY: number,
  tileSize = 32,
): { x: number; y: number } {
  return {
    x: Math.floor(worldX / tileSize),
    y: Math.floor(worldY / tileSize),
  };
}

export function tileToWorldCenter(
  tileX: number,
  tileY: number,
  tileSize = 32,
): { x: number; y: number } {
  return {
    x: tileX * tileSize + tileSize / 2,
    y: tileY * tileSize + tileSize / 2,
  };
}

export type AimMode = 'mouse' | 'webcam' | 'target' | 'facing';

export interface AimResolutionInput {
  readonly attackerX: number;
  readonly attackerY: number;
  readonly facing: Direction8;
  readonly preferredMode: AimMode;
  readonly mouseWorldX?: number;
  readonly mouseWorldY?: number;
  readonly targetId?: string;
  readonly targetX?: number;
  readonly targetY?: number;
  readonly webcamAimX?: number;
  readonly webcamAimY?: number;
}

export interface AttackDirectionSnapshot {
  readonly attackId: string;
  readonly moveId: string;
  readonly attackerX: number;
  readonly attackerY: number;
  readonly emissionX: number;
  readonly emissionY: number;
  readonly targetId: string | null;
  readonly targetX: number;
  readonly targetY: number;
  readonly dirX: number;
  readonly dirY: number;
  readonly angleRad: number;
  readonly semanticDirection: Direction8;
  readonly aimMode: AimMode;
}

const DIR8_VECTORS: Readonly<Record<Direction8, { readonly x: number; readonly y: number }>> = {
  n: { x: 0, y: -1 },
  ne: { x: Math.SQRT1_2, y: -Math.SQRT1_2 },
  e: { x: 1, y: 0 },
  se: { x: Math.SQRT1_2, y: Math.SQRT1_2 },
  s: { x: 0, y: 1 },
  sw: { x: -Math.SQRT1_2, y: Math.SQRT1_2 },
  w: { x: -1, y: 0 },
  nw: { x: -Math.SQRT1_2, y: -Math.SQRT1_2 },
};

export function vectorToDirection8(dx: number, dy: number, fallback: Direction8 = 's'): Direction8 {
  if (Math.hypot(dx, dy) < 0.001) return fallback;
  const angle = Math.atan2(dy, dx);
  const octant = Math.round(angle / (Math.PI / 4) + 8) % 8;
  const table: readonly Direction8[] = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'];
  return table[octant] ?? fallback;
}

export function createAttackDirectionSnapshot(
  attackId: string,
  moveId: string,
  input: AimResolutionInput,
  emissionOffsetPx = 14,
): AttackDirectionSnapshot {
  let dx = 0;
  let dy = 0;
  let resolvedMode: AimMode = 'facing';
  let targetId: string | null = null;
  let targetX = input.attackerX;
  let targetY = input.attackerY;

  if (
    input.preferredMode === 'mouse' &&
    input.mouseWorldX !== undefined &&
    input.mouseWorldY !== undefined
  ) {
    dx = input.mouseWorldX - input.attackerX;
    dy = input.mouseWorldY - input.attackerY;
    if (Math.hypot(dx, dy) > 4) {
      resolvedMode = 'mouse';
      targetX = input.mouseWorldX;
      targetY = input.mouseWorldY;
    }
  } else if (
    input.preferredMode === 'webcam' &&
    input.webcamAimX !== undefined &&
    input.webcamAimY !== undefined &&
    Math.hypot(input.webcamAimX, input.webcamAimY) > 0.1
  ) {
    dx = input.webcamAimX;
    dy = input.webcamAimY;
    resolvedMode = 'webcam';
    targetX = input.attackerX + dx * 64;
    targetY = input.attackerY + dy * 64;
  } else if (input.targetId && input.targetX !== undefined && input.targetY !== undefined) {
    dx = input.targetX - input.attackerX;
    dy = input.targetY - input.attackerY;
    resolvedMode = 'target';
    targetId = input.targetId;
    targetX = input.targetX;
    targetY = input.targetY;
  }

  if (resolvedMode === 'facing') {
    const v = DIR8_VECTORS[input.facing];
    dx = v.x;
    dy = v.y;
    targetX = input.attackerX + dx * 64;
    targetY = input.attackerY + dy * 64;
  }

  const len = Math.hypot(dx, dy) || 1;
  const nx = dx / len;
  const ny = dy / len;
  return {
    attackId,
    moveId,
    attackerX: input.attackerX,
    attackerY: input.attackerY,
    emissionX: input.attackerX + nx * emissionOffsetPx,
    emissionY: input.attackerY + ny * emissionOffsetPx,
    targetId,
    targetX,
    targetY,
    dirX: nx,
    dirY: ny,
    angleRad: Math.atan2(ny, nx),
    semanticDirection: vectorToDirection8(nx, ny, input.facing),
    aimMode: resolvedMode,
  };
}
