import type { MoveDefinition } from '@pokemotion/pokemon-domain';
import type { CombatantStats } from './index';

export type CombatExecutionPhase =
  'idle' | 'windup' | 'active' | 'recovery' | 'interrupted' | 'cancelled' | 'completed';

export interface AttackContext3D {
  readonly attackId: string;
  readonly commandId: string;
  readonly moveId: string;
  readonly actorId: string;
  readonly teamId: 'player' | 'wild';
  readonly originX: number;
  readonly originY: number;
  readonly dirX: number;
  readonly dirY: number;
  readonly targetId: string | null;
  readonly startedAtMs: number;
  readonly windupMs: number;
  readonly activeMs: number;
  readonly recoveryMs: number;
}

export interface CombatLogEntry {
  readonly timestampMs: number;
  readonly kind: 'attack_started' | 'hit' | 'missed' | 'fainted' | 'boss_phase' | 'cancelled';
  readonly actorId: string;
  readonly targetId?: string;
  readonly moveId?: string;
  readonly damage?: number;
}

export class CombatCommandDeduplicator {
  private readonly seenIds = new Set<string>();
  private readonly order: string[] = [];

  constructor(private readonly maxHistory = 128) {}

  tryAccept(commandId: string): boolean {
    if (!commandId || this.seenIds.has(commandId)) {
      return false;
    }
    this.seenIds.add(commandId);
    this.order.push(commandId);
    if (this.order.length > this.maxHistory) {
      const oldest = this.order.shift();
      if (oldest) this.seenIds.delete(oldest);
    }
    return true;
  }
}

export class CombatExecutionController {
  private phase: CombatExecutionPhase = 'idle';
  private activeCtx: AttackContext3D | null = null;
  private hasEmittedActive = false;

  get currentPhase(): CombatExecutionPhase {
    return this.phase;
  }

  get currentContext(): AttackContext3D | null {
    return this.activeCtx;
  }

  start(ctx: AttackContext3D): boolean {
    if (this.phase === 'windup' || this.phase === 'active') {
      return false;
    }
    this.activeCtx = ctx;
    this.hasEmittedActive = false;
    this.phase = ctx.windupMs > 0 ? 'windup' : 'active';
    return true;
  }

  cancel(): void {
    if (this.phase === 'windup' || this.phase === 'active' || this.phase === 'recovery') {
      this.phase = 'cancelled';
      this.activeCtx = null;
    }
  }

  interrupt(): void {
    if (this.phase === 'windup' || this.phase === 'active' || this.phase === 'recovery') {
      this.phase = 'interrupted';
      this.activeCtx = null;
    }
  }

  update(nowMs: number): { phase: CombatExecutionPhase; emitActiveNow: boolean } {
    if (!this.activeCtx) {
      return { phase: this.phase, emitActiveNow: false };
    }
    const elapsed = nowMs - this.activeCtx.startedAtMs;
    const windupEnd = this.activeCtx.windupMs;
    const activeEnd = windupEnd + this.activeCtx.activeMs;
    const recoveryEnd = activeEnd + this.activeCtx.recoveryMs;

    let emitActiveNow = false;
    if (elapsed < windupEnd) {
      this.phase = 'windup';
    } else if (elapsed < activeEnd) {
      this.phase = 'active';
      if (!this.hasEmittedActive) {
        this.hasEmittedActive = true;
        emitActiveNow = true;
      }
    } else if (elapsed < recoveryEnd) {
      this.phase = 'recovery';
    } else {
      this.phase = 'completed';
      this.activeCtx = null;
    }
    return { phase: this.phase, emitActiveNow };
  }
}

export interface SpatialTargetQueryMap {
  readonly tileSize: number;
  readonly widthTiles: number;
  readonly heightTiles: number;
  readonly solidGrid: readonly (readonly boolean[])[];
}

export function isSegmentBlockedByWall(
  map: SpatialTargetQueryMap,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): boolean {
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return false;
  const steps = Math.max(2, Math.ceil(dist / (map.tileSize * 0.35)));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const gx = Math.floor((ax + dx * t) / map.tileSize);
    const gy = Math.floor((ay + dy * t) / map.tileSize);
    if (gx < 0 || gy < 0 || gx >= map.widthTiles || gy >= map.heightTiles) return true;
    if (map.solidGrid[gy]?.[gx]) return true;
  }
  return false;
}

export function resolveSpatialTargets<
  T extends CombatantStats & { readonly teamId?: 'player' | 'wild' },
>(
  attacker: CombatantStats & { readonly teamId?: 'player' | 'wild' },
  move: MoveDefinition,
  dirX: number,
  dirY: number,
  candidates: readonly T[],
  map?: SpatialTargetQueryMap,
): readonly T[] {
  const norm = Math.hypot(dirX, dirY) || 1;
  const ux = dirX / norm;
  const uy = dirY / norm;
  const attackerTeam = attacker.teamId ?? 'player';

  const hits: T[] = [];
  for (const c of candidates) {
    if (c.id === attacker.id || c.hp <= 0) continue;
    const cTeam = c.teamId ?? (attackerTeam === 'player' ? 'wild' : 'player');
    if (cTeam === attackerTeam) continue;

    const dx = c.x - attacker.x;
    const dy = c.y - attacker.y;
    const dist = Math.hypot(dx, dy);
    const maxDist = move.rangePx + Math.max(20, move.areaRadiusPx);
    if (dist > maxDist) continue;

    if (map && isSegmentBlockedByWall(map, attacker.x, attacker.y, c.x, c.y)) {
      continue;
    }

    if (move.strategy === 'area' || move.strategy === 'status') {
      hits.push(c);
      continue;
    }

    // Directional / melee / cone / dash: require forward alignment
    if (dist < 24) {
      hits.push(c);
      continue;
    }
    const dot = (dx / dist) * ux + (dy / dist) * uy;
    const minCos = move.strategy === 'directional' ? 0.5 : 0.35;
    if (dot >= minCos) {
      hits.push(c);
    }
  }
  return hits;
}

export type BossPhaseId = 'phase_1' | 'phase_2_enraged';

export function evaluateBossPhaseTransition(
  hp: number,
  maxHp: number,
  currentPhase: BossPhaseId,
): { nextPhase: BossPhaseId; transitioned: boolean } {
  if (maxHp <= 0) return { nextPhase: currentPhase, transitioned: false };
  const ratio = hp / maxHp;
  if (currentPhase === 'phase_1' && ratio > 0 && ratio <= 0.5) {
    return { nextPhase: 'phase_2_enraged', transitioned: true };
  }
  return { nextPhase: currentPhase, transitioned: false };
}

export type RigEmissionSocket3D = 'mouth' | 'bulb' | 'tail' | 'body';

export function resolveMoveEmissionSocket(
  move: Pick<MoveDefinition, 'id' | 'type' | 'category'>,
): RigEmissionSocket3D {
  const id = move.id.toLowerCase();
  if (
    id.includes('water') ||
    id.includes('ember') ||
    id.includes('flame') ||
    id.includes('fire_spin') ||
    id.includes('bubble') ||
    id.includes('bite') ||
    id.includes('hyper_beam')
  ) {
    return 'mouth';
  }
  if (
    id.includes('vine') ||
    id.includes('razor_leaf') ||
    id.includes('leech') ||
    id.includes('solar')
  ) {
    return 'bulb';
  }
  if (id.includes('tail')) {
    return 'tail';
  }
  return 'body';
}

export class CombatEventLog {
  private readonly entries: CombatLogEntry[] = [];

  constructor(private readonly maxEntries = 100) {}

  push(entry: CombatLogEntry): void {
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) {
      this.entries.shift();
    }
  }

  list(): readonly CombatLogEntry[] {
    return this.entries;
  }
}
