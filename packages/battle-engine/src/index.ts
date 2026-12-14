import type { Direction8, GameEvent } from '@pokemotion/contracts';
import {
  type MoveDefinition,
  type PokemonElementType,
  type StatusEffectKind,
} from '@pokemotion/pokemon-domain';

export interface CombatantStats {
  readonly id: string;
  readonly level?: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly attack: number;
  readonly defense: number;
  readonly spAttack?: number;
  readonly spDefense?: number;
  readonly types: readonly PokemonElementType[];
  readonly x: number;
  readonly y: number;
  readonly invulnerableUntilMs: number;
}

export interface BattleEventEnvelope {
  readonly event: GameEvent;
}

export interface HitResult {
  readonly hit: boolean;
  readonly missed: boolean;
  readonly critical: boolean;
  readonly damage: number;
  readonly effectiveness: number;
  readonly stabApplied: boolean;
  readonly defenderHpAfter: number;
  readonly fainted: boolean;
  readonly appliedStatus: StatusEffectKind | null;
  readonly xpAwarded: number;
  readonly dropItemId: string | null;
}

export interface ActiveProjectile {
  readonly attackId: string;
  readonly ownerId: string;
  readonly isPlayerOwned: boolean;
  readonly move: MoveDefinition;
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly remainingRangePx: number;
  readonly hitIds: readonly string[];
}

const TYPE_CHART: Record<PokemonElementType, Partial<Record<PokemonElementType, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  grass: {
    fire: 0.5,
    water: 2,
    grass: 0.5,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    bug: 0.5,
    rock: 2,
    dragon: 0.5,
    steel: 0.5,
  },
  electric: { water: 2, grass: 0.5, electric: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: {
    normal: 2,
    ice: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    rock: 2,
    ghost: 0,
    dark: 2,
    steel: 2,
    fairy: 0.5,
  },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, grass: 0.5, electric: 2, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { grass: 2, electric: 0.5, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: {
    fire: 0.5,
    grass: 2,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    psychic: 2,
    ghost: 0.5,
    dark: 2,
    steel: 0.5,
    fairy: 0.5,
  },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export function getTypeEffectiveness(
  moveType: PokemonElementType,
  defenderTypes: readonly PokemonElementType[],
): number {
  let mult = 1;
  const chart = TYPE_CHART[moveType];
  if (!chart) return mult;
  for (const def of defenderTypes) {
    mult *= chart[def] ?? 1;
  }
  return mult;
}

export function direction8ToVector(dir: Direction8): { vx: number; vy: number } {
  const map: Record<Direction8, [number, number]> = {
    n: [0, -1],
    ne: [Math.SQRT1_2, -Math.SQRT1_2],
    e: [1, 0],
    se: [Math.SQRT1_2, Math.SQRT1_2],
    s: [0, 1],
    sw: [-Math.SQRT1_2, Math.SQRT1_2],
    w: [-1, 0],
    nw: [-Math.SQRT1_2, -Math.SQRT1_2],
  };
  const [vx, vy] = map[dir] ?? [0, 1];
  return { vx, vy };
}

export function calculateDamage(
  attacker: CombatantStats,
  defender: CombatantStats,
  move: MoveDefinition,
  rngFloat = 0.5,
): {
  damage: number;
  effectiveness: number;
  critical: boolean;
  stabApplied: boolean;
  missed: boolean;
} {
  if (rngFloat > move.accuracy) {
    return { damage: 0, effectiveness: 1, critical: false, stabApplied: false, missed: true };
  }
  const effectiveness = getTypeEffectiveness(move.type, defender.types);
  if (effectiveness === 0) {
    return { damage: 0, effectiveness: 0, critical: false, stabApplied: false, missed: false };
  }

  const isSpecial = move.category === 'special';
  const atkStat = isSpecial ? (attacker.spAttack ?? attacker.attack) : attacker.attack;
  const defStat = isSpecial ? (defender.spDefense ?? defender.defense) : defender.defense;
  const levelFactor = 1 + ((attacker.level ?? 1) - 1) * 0.08;
  const stab = attacker.types.includes(move.type);
  const stabMult = stab ? 1.25 : 1;
  const critical = rngFloat < 0.08;
  const critMult = critical ? 1.5 : 1;
  const variance = 0.92 + rngFloat * 0.16;

  const raw =
    ((move.power * atkStat) / Math.max(1, defStat)) *
    0.58 *
    levelFactor *
    effectiveness *
    stabMult *
    critMult *
    variance;

  return {
    damage: Math.max(1, Math.round(raw)),
    effectiveness,
    critical,
    stabApplied: stab,
    missed: false,
  };
}

export function applyMoveHit(
  attacker: CombatantStats,
  defender: CombatantStats,
  move: MoveDefinition,
  nowMs: number,
  rngFloat = 0.5,
  ignoreRange = false,
): HitResult {
  if (defender.hp <= 0 || nowMs < defender.invulnerableUntilMs) {
    return {
      hit: false,
      missed: false,
      critical: false,
      damage: 0,
      effectiveness: 1,
      stabApplied: false,
      defenderHpAfter: defender.hp,
      fainted: defender.hp <= 0,
      appliedStatus: null,
      xpAwarded: 0,
      dropItemId: null,
    };
  }

  if (!ignoreRange) {
    const dist = Math.hypot(defender.x - attacker.x, defender.y - attacker.y);
    if (dist > move.rangePx + move.areaRadiusPx) {
      return {
        hit: false,
        missed: false,
        critical: false,
        damage: 0,
        effectiveness: 1,
        stabApplied: false,
        defenderHpAfter: defender.hp,
        fainted: false,
        appliedStatus: null,
        xpAwarded: 0,
        dropItemId: null,
      };
    }
  }

  const calc = calculateDamage(attacker, defender, move, rngFloat);
  if (calc.missed) {
    return {
      hit: false,
      missed: true,
      critical: false,
      damage: 0,
      effectiveness: 1,
      stabApplied: calc.stabApplied,
      defenderHpAfter: defender.hp,
      fainted: false,
      appliedStatus: null,
      xpAwarded: 0,
      dropItemId: null,
    };
  }

  const defenderHpAfter = Math.max(0, defender.hp - calc.damage);
  const fainted = defenderHpAfter === 0;
  const xpAwarded = fainted ? 35 + ((defender.level ?? 1) - 1) * 12 : 0;

  return {
    hit: true,
    missed: false,
    critical: calc.critical,
    damage: calc.damage,
    effectiveness: calc.effectiveness,
    stabApplied: calc.stabApplied,
    defenderHpAfter,
    fainted,
    appliedStatus: calc.effectiveness > 0 ? (move.statusEffect ?? null) : null,
    xpAwarded,
    dropItemId: fainted ? 'oran_berry' : null,
  };
}

export function selectNearestValidTarget<
  T extends {
    readonly instanceId: string;
    readonly hp: number;
    readonly x: number;
    readonly y: number;
  },
>(
  originX: number,
  originY: number,
  candidates: readonly T[],
  preferredId: string | null,
  maxRangePx: number,
): T | null {
  if (preferredId) {
    const preferred = candidates.find((c) => c.instanceId === preferredId && c.hp > 0);
    if (preferred && Math.hypot(preferred.x - originX, preferred.y - originY) <= maxRangePx) {
      return preferred;
    }
  }
  let best: T | null = null;
  let bestDist = maxRangePx;
  for (const c of candidates) {
    if (c.hp <= 0) continue;
    const dist = Math.hypot(c.x - originX, c.y - originY);
    if (dist <= bestDist) {
      bestDist = dist;
      best = c;
    }
  }
  return best;
}

export function createProjectile(
  attackId: string,
  ownerId: string,
  isPlayerOwned: boolean,
  move: MoveDefinition,
  x: number,
  y: number,
  dirX: number,
  dirY: number,
): ActiveProjectile {
  const mag = Math.hypot(dirX, dirY) || 1;
  const speed = Math.max(120, move.projectileSpeedPx);
  return {
    attackId,
    ownerId,
    isPlayerOwned,
    move,
    x,
    y,
    vx: (dirX / mag) * speed,
    vy: (dirY / mag) * speed,
    remainingRangePx: move.rangePx,
    hitIds: [],
  };
}

export function stepProjectile(proj: ActiveProjectile, dtSeconds: number): ActiveProjectile {
  const dx = proj.vx * dtSeconds;
  const dy = proj.vy * dtSeconds;
  return {
    ...proj,
    x: proj.x + dx,
    y: proj.y + dy,
    remainingRangePx: proj.remainingRangePx - Math.hypot(dx, dy),
  };
}

export * from './vfx-registry';

export * from './combat-execution';
export * from './environmental-combat';
