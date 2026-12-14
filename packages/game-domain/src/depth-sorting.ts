export type RenderLayer =
  'ground' | 'ground_decor' | 'shadow' | 'world_actor' | 'canopy' | 'vfx' | 'atmosphere' | 'hud';

export interface CanopyOccluder {
  readonly id: string;
  readonly baseX: number;
  readonly baseY: number;
  readonly halfWidth: number;
  readonly topHeight: number;
}

export function computeDeterministicDepth(
  groundY: number,
  tieBreakerPriority = 0,
  entitySlot = 0,
): number {
  return groundY + tieBreakerPriority * 0.01 + entitySlot * 0.0001;
}

export function evaluateCanopyOcclusion(
  actorX: number,
  actorY: number,
  occluders: readonly CanopyOccluder[],
  currentlyOccluded: ReadonlySet<string>,
): Set<string> {
  const next = new Set<string>();
  for (const occ of occluders) {
    const wasOccluded = currentlyOccluded.has(occ.id);
    const pad = wasOccluded ? 6 : 0;
    const withinX = Math.abs(actorX - occ.baseX) <= occ.halfWidth + pad;
    const behindBase = actorY < occ.baseY && actorY >= occ.baseY - occ.topHeight - pad;
    if (withinX && behindBase) {
      next.add(occ.id);
    }
  }
  return next;
}
