import type { WildPokemonInstance } from './ecosystem';
import { stepWildPokemonAi } from './ecosystem';

export type NavigationCapability =
  'terrestrial' | 'amphibious' | 'aquatic' | 'flying' | 'hover' | 'subterranean';

export interface NavMapLike {
  readonly tileSize: number;
  readonly widthTiles: number;
  readonly heightTiles: number;
  readonly solidGrid: readonly (readonly boolean[])[];
  readonly tiles?: readonly (readonly string[])[];
}

export interface NavPointPx {
  readonly x: number;
  readonly y: number;
}

export interface AiDecisionTrace {
  readonly tick: number;
  readonly instanceId: string;
  readonly aiState: string;
  readonly reason: string;
  readonly x: number;
  readonly y: number;
}

export function isNavTileTraversable(
  map: NavMapLike,
  gx: number,
  gy: number,
  capability: NavigationCapability = 'terrestrial',
): boolean {
  if (gx < 0 || gy < 0 || gx >= map.widthTiles || gy >= map.heightTiles) {
    return false;
  }
  const tile = map.tiles?.[gy]?.[gx];
  if (tile === 'bridge') return true;
  if (map.solidGrid[gy]?.[gx]) {
    return false;
  }
  if (tile === 'water') {
    return (
      capability === 'amphibious' ||
      capability === 'aquatic' ||
      capability === 'flying' ||
      capability === 'hover'
    );
  }
  if (tile === 'lava') {
    return capability === 'flying' || capability === 'hover';
  }
  return true;
}

export function hasLineOfSight(
  map: NavMapLike,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): boolean {
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return true;
  const steps = Math.max(2, Math.ceil(dist / (map.tileSize * 0.4)));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const gx = Math.floor((ax + dx * t) / map.tileSize);
    const gy = Math.floor((ay + dy * t) / map.tileSize);
    if (gx < 0 || gy < 0 || gx >= map.widthTiles || gy >= map.heightTiles) return false;
    if (map.solidGrid[gy]?.[gx]) return false;
  }
  return true;
}

export function nearestTraversablePoint(
  map: NavMapLike,
  wx: number,
  wy: number,
  capability: NavigationCapability = 'terrestrial',
): NavPointPx {
  const baseGx = Math.max(0, Math.min(map.widthTiles - 1, Math.floor(wx / map.tileSize)));
  const baseGy = Math.max(0, Math.min(map.heightTiles - 1, Math.floor(wy / map.tileSize)));
  if (isNavTileTraversable(map, baseGx, baseGy, capability)) {
    return { x: (baseGx + 0.5) * map.tileSize, y: (baseGy + 0.5) * map.tileSize };
  }
  for (let r = 1; r <= 8; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const tx = baseGx + dx;
        const ty = baseGy + dy;
        if (isNavTileTraversable(map, tx, ty, capability)) {
          return { x: (tx + 0.5) * map.tileSize, y: (ty + 0.5) * map.tileSize };
        }
      }
    }
  }
  return { x: wx, y: wy };
}

export function findPathAStar(
  map: NavMapLike,
  startPx: NavPointPx,
  goalPx: NavPointPx,
  capability: NavigationCapability = 'terrestrial',
  maxExpanded = 320,
): readonly NavPointPx[] {
  const sx = Math.max(0, Math.min(map.widthTiles - 1, Math.floor(startPx.x / map.tileSize)));
  const sy = Math.max(0, Math.min(map.heightTiles - 1, Math.floor(startPx.y / map.tileSize)));
  const gx = Math.max(0, Math.min(map.widthTiles - 1, Math.floor(goalPx.x / map.tileSize)));
  const gy = Math.max(0, Math.min(map.heightTiles - 1, Math.floor(goalPx.y / map.tileSize)));

  if (!isNavTileTraversable(map, gx, gy, capability)) return [];
  if (sx === gx && sy === gy) {
    return [{ x: (gx + 0.5) * map.tileSize, y: (gy + 0.5) * map.tileSize }];
  }

  const key = (x: number, y: number) => y * map.widthTiles + x;
  const startKey = key(sx, sy);
  const goalKey = key(gx, gy);

  const open: number[] = [startKey];
  const openSet = new Set<number>([startKey]);
  const closed = new Set<number>();
  const cameFrom = new Map<number, number>();
  const gScore = new Map<number, number>([[startKey, 0]]);
  const fScore = new Map<number, number>([[startKey, Math.hypot(gx - sx, gy - sy)]]);

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [-1, 1, 1.414],
    [1, -1, 1.414],
    [-1, -1, 1.414],
  ] as const;

  let expanded = 0;
  while (open.length > 0 && expanded < maxExpanded) {
    let bestIdx = 0;
    let bestF = fScore.get(open[0]!) ?? Infinity;
    for (let i = 1; i < open.length; i++) {
      const f = fScore.get(open[i]!) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        bestIdx = i;
      }
    }
    const curr = open.splice(bestIdx, 1)[0]!;
    openSet.delete(curr);
    if (curr === goalKey) {
      const path: NavPointPx[] = [];
      let trace: number | undefined = curr;
      while (trace !== undefined && trace !== startKey) {
        const tx = trace % map.widthTiles;
        const ty = Math.floor(trace / map.widthTiles);
        path.push({ x: (tx + 0.5) * map.tileSize, y: (ty + 0.5) * map.tileSize });
        trace = cameFrom.get(trace);
      }
      path.reverse();
      return path;
    }
    closed.add(curr);
    expanded++;

    const cx = curr % map.widthTiles;
    const cy = Math.floor(curr / map.widthTiles);
    const currG = gScore.get(curr) ?? Infinity;

    for (const [dx, dy, cost] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!isNavTileTraversable(map, nx, ny, capability)) continue;
      if (dx !== 0 && dy !== 0) {
        if (
          !isNavTileTraversable(map, cx + dx, cy, capability) ||
          !isNavTileTraversable(map, cx, cy + dy, capability)
        ) {
          continue;
        }
      }
      const nKey = key(nx, ny);
      if (closed.has(nKey)) continue;
      const tentativeG = currG + cost;
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, curr);
        gScore.set(nKey, tentativeG);
        fScore.set(nKey, tentativeG + Math.hypot(gx - nx, gy - ny));
        if (!openSet.has(nKey)) {
          open.push(nKey);
          openSet.add(nKey);
        }
      }
    }
  }
  return [];
}

export interface WildBatchStepResult {
  readonly entities: readonly WildPokemonInstance[];
  readonly pathQueriesUsed: number;
  readonly triggeredAttackers: readonly string[];
}

export function stepWildEcosystemBatch(
  entities: readonly WildPokemonInstance[],
  playerX: number,
  playerY: number,
  map: NavMapLike,
  dtSeconds: number,
  nowMs: number,
  maxPathQueriesPerTick = 4,
): WildBatchStepResult {
  let pathQueriesUsed = 0;
  const triggeredAttackers: string[] = [];

  const nextEntities = entities.map((w, idx) => {
    if (w.hp <= 0) {
      if (w.respawnAtMs !== null && nowMs >= w.respawnAtMs) {
        const safe = nearestTraversablePoint(map, w.homeX, w.homeY, 'terrestrial');
        return {
          ...w,
          hp: w.maxHp,
          x: safe.x,
          y: safe.y,
          aiState: 'idle' as const,
          combatState: 'idle' as const,
          provoked: false,
          respawnAtMs: null,
        };
      }
      return w;
    }

    // Line-of-sight gating: if player is behind a solid wall, wild cannot perceive directly
    const canSeePlayer =
      Math.hypot(playerX - w.x, playerY - w.y) <= w.perceptionRadiusPx &&
      hasLineOfSight(map, w.x, w.y, playerX, playerY);

    const effectivePlayerX = canSeePlayer ? playerX : w.x + 9999;
    const effectivePlayerY = canSeePlayer ? playerY : w.y + 9999;

    const stepped = stepWildPokemonAi(w, effectivePlayerX, effectivePlayerY, map, dtSeconds, nowMs);
    if (stepped.triggerEnemyAttack) {
      triggeredAttackers.push(w.instanceId);
    }

    let nx = stepped.entity.x;
    let ny = stepped.entity.y;

    // Pathfinding fallback when chasing around obstacles within per-tick budget
    if (
      stepped.entity.aiState === 'chase' &&
      !stepped.entity.isMoving &&
      pathQueriesUsed < maxPathQueriesPerTick
    ) {
      pathQueriesUsed++;
      const path = findPathAStar(map, { x: w.x, y: w.y }, { x: playerX, y: playerY });
      if (path.length > 0) {
        const wp = path[0]!;
        const dx = wp.x - w.x;
        const dy = wp.y - w.y;
        const len = Math.hypot(dx, dy);
        if (len > 1) {
          const stepDist = w.speedPxPerSec * 0.65 * dtSeconds;
          nx = w.x + (dx / len) * stepDist;
          ny = w.y + (dy / len) * stepDist;
        }
      }
    }

    // Separation steering against neighboring wild Pokemon
    let sepX = 0;
    let sepY = 0;
    for (let j = 0; j < entities.length; j++) {
      if (j === idx) continue;
      const other = entities[j]!;
      if (other.hp <= 0) continue;
      const dx = nx - other.x;
      const dy = ny - other.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.1 && d < 28) {
        const push = ((28 - d) / 28) * 18 * dtSeconds;
        sepX += (dx / d) * push;
        sepY += (dy / d) * push;
      }
    }
    const candX = nx + sepX;
    const candY = ny + sepY;
    const gx = Math.floor(candX / map.tileSize);
    const gy = Math.floor(candY / map.tileSize);
    if (isNavTileTraversable(map, gx, gy, 'terrestrial')) {
      nx = candX;
      ny = candY;
    }

    return {
      ...stepped.entity,
      x: nx,
      y: ny,
    };
  });

  return {
    entities: nextEntities,
    pathQueriesUsed,
    triggeredAttackers,
  };
}

export function runDeterministicAiReplay(
  initialWilds: readonly WildPokemonInstance[],
  map: NavMapLike,
  playerWaypoints: readonly NavPointPx[],
  ticks: number,
  dtSeconds = 1 / 30,
): readonly AiDecisionTrace[] {
  let state = [...initialWilds];
  const traces: AiDecisionTrace[] = [];
  for (let tick = 0; tick < ticks; tick++) {
    const wp = playerWaypoints[Math.min(tick, playerWaypoints.length - 1)] ?? { x: 0, y: 0 };
    const batch = stepWildEcosystemBatch(
      state,
      wp.x,
      wp.y,
      map,
      dtSeconds,
      tick * dtSeconds * 1000,
    );
    state = [...batch.entities];
    for (const e of state) {
      traces.push({
        tick,
        instanceId: e.instanceId,
        aiState: e.aiState,
        reason: e.provoked ? 'provoked' : e.aiProfile,
        x: Math.round(e.x),
        y: Math.round(e.y),
      });
    }
  }
  return traces;
}
