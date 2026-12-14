import type { Direction8 } from '@pokemotion/contracts';

export type MovementDomain = 'terrestrial' | 'flying' | 'floating' | 'aquatic';

export interface SurfaceRef {
  readonly surfaceId: string;
  readonly elevationLevel: number;
  readonly kind: 'ground' | 'bridge' | 'elevated' | 'water';
}

export interface SpriteFrameAnchor {
  readonly originX: number;
  readonly originY: number;
  readonly frameDrawOffsetX: number;
  readonly frameDrawOffsetY: number;
}

export interface ShadowProfile {
  readonly width: number;
  readonly height: number;
  readonly alpha: number;
  readonly contactOffsetY: number;
}

export interface VisualPose {
  readonly spriteX: number;
  readonly spriteY: number;
  readonly shadowX: number;
  readonly shadowY: number;
  readonly visualLiftPx: number;
}

export interface GroundAnchor {
  readonly worldX: number;
  readonly worldY: number;
  readonly originX: number;
  readonly originY: number;
  readonly elevationPx: number;
  readonly shadowWidth: number;
  readonly shadowHeight: number;
}

/**
 * Exact foot-contact originY measured from SpriteCollab Idle-Anim.png frames
 * (last opaque pixel row / frameHeight) so terrestrial feet rest on groundAnchor.worldY.
 */
export const SPECIES_FOOT_ORIGIN_Y: Readonly<Record<string, number>> = {
  '0001': 0.675,
  '0002': 0.75,
  '0003': 0.813,
  '0004': 0.65,
  '0005': 0.607,
  '0006': 0.625,
  '0007': 0.656,
  '0008': 0.65,
  '0009': 0.625,
  '0010': 0.688,
  '0011': 0.7,
  '0012': 0.518,
  '0013': 0.625,
  '0014': 0.6,
  '0016': 0.675,
  '0017': 0.625,
  '0019': 0.719,
  '0020': 0.625,
  '0021': 0.675,
  '0025': 0.589,
  '0026': 0.607,
  '0027': 0.65,
  '0029': 0.675,
  '0032': 0.688,
  '0041': 0.482,
  '0043': 0.65,
  '0044': 0.688,
  '0046': 0.792,
  '0047': 0.75,
  '0050': 0.875,
  '0054': 0.65,
  '0060': 0.625,
  '0069': 0.688,
  '0074': 0.792,
  '0092': 0.536,
  '0133': 0.688,
  '0134': 0.643,
  '0135': 0.7,
  '0136': 0.675,
  '0196': 0.646,
  '0197': 0.667,
  '0470': 0.646,
  '0471': 0.675,
  '0700': 0.667,
};

const FLYING_SPECIES = new Set(['0012', '0015', '0016', '0017', '0021', '0041']);
const FLOATING_SPECIES = new Set(['0074', '0092']);

export function resolveSpeciesMovementDomain(pmdId?: string): MovementDomain {
  if (!pmdId) return 'terrestrial';
  if (FLYING_SPECIES.has(pmdId)) return 'flying';
  if (FLOATING_SPECIES.has(pmdId)) return 'floating';
  return 'terrestrial';
}

export function resolveGroundAnchor(
  worldX: number,
  worldY: number,
  domain: MovementDomain = 'terrestrial',
  scale = 1,
  pmdId?: string,
): GroundAnchor {
  const elevationPx = domain === 'flying' ? 10 : domain === 'floating' ? 5 : 0;
  const originY = pmdId ? (SPECIES_FOOT_ORIGIN_Y[pmdId] ?? 0.675) : 0.675;
  return {
    worldX,
    worldY,
    originX: 0.5,
    originY,
    elevationPx,
    shadowWidth: Math.round(18 * scale),
    shadowHeight: Math.round(8 * scale),
  };
}

export function projectVisualPose(anchor: GroundAnchor, visualLiftPx = 0): VisualPose {
  return {
    spriteX: Math.round(anchor.worldX),
    spriteY: Math.round(anchor.worldY - anchor.elevationPx - visualLiftPx),
    shadowX: Math.round(anchor.worldX),
    shadowY: Math.round(anchor.worldY),
    visualLiftPx: anchor.elevationPx + visualLiftPx,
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
