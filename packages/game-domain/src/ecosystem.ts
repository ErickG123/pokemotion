import type { Direction8 } from '@pokemotion/contracts';
import {
  type AiBehaviorProfile,
  type BiomeTag,
  type PokemonCatalogEntry,
  type PokemonElementType,
  WILD_CATALOG,
  computeLevelStats,
} from '@pokemotion/pokemon-domain';
import { SeededRng } from './index';

export type WildEcosystemAiState =
  | 'idle'
  | 'wander'
  | 'patrol'
  | 'investigate'
  | 'observe'
  | 'alert'
  | 'chase'
  | 'attack'
  | 'retreat'
  | 'flee'
  | 'return_to_territory'
  | 'hurt'
  | 'stunned'
  | 'fainted';

export type CombatLifecycleState =
  | 'idle'
  | 'preparing'
  | 'casting'
  | 'attacking'
  | 'recovering'
  | 'dodging'
  | 'hit'
  | 'stunned'
  | 'fainted';

export interface ActiveStatusInstance {
  readonly kind: string;
  readonly expiresAtMs: number;
  readonly nextTickMs: number;
}

export interface WildPokemonInstance {
  readonly instanceId: string;
  readonly nationalId: number;
  readonly pmdId: string;
  readonly displayName: string;
  readonly types: readonly PokemonElementType[];
  readonly level: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly attack: number;
  readonly defense: number;
  readonly spAttack: number;
  readonly spDefense: number;
  readonly speedPxPerSec: number;
  readonly x: number;
  readonly y: number;
  readonly homeX: number;
  readonly homeY: number;
  readonly facing: Direction8;
  readonly aiProfile: AiBehaviorProfile;
  readonly aiState: WildEcosystemAiState;
  readonly combatState: CombatLifecycleState;
  readonly moves: readonly string[];
  readonly perceptionRadiusPx: number;
  readonly attackRangePx: number;
  readonly territoryRadiusPx: number;
  readonly cooldownUntilMs: number;
  readonly prepUntilMs: number;
  readonly recoveryUntilMs: number;
  readonly invulnerableUntilMs: number;
  readonly provoked: boolean;
  readonly activeStatuses: readonly ActiveStatusInstance[];
  readonly respawnAtMs: number | null;
  readonly wanderTargetX?: number | null;
  readonly wanderTargetY?: number | null;
  readonly nextDecisionAtMs?: number;
  readonly isMoving?: boolean;
}

export interface WalkableMapLike {
  readonly widthTiles: number;
  readonly heightTiles: number;
  readonly tileSize: number;
  readonly solidGrid: readonly (readonly boolean[])[];
}

function isTileWalkable(map: WalkableMapLike, gx: number, gy: number): boolean {
  if (gx < 1 || gy < 1 || gx >= map.widthTiles - 1 || gy >= map.heightTiles - 1) {
    return false;
  }
  return !(map.solidGrid[gy]?.[gx] ?? true);
}

export function spawnWildEcosystem(
  seed: number,
  map: WalkableMapLike,
  biomes: readonly BiomeTag[],
  count: number,
  playerX: number,
  playerY: number,
  minDistanceFromPlayerPx = 128,
): WildPokemonInstance[] {
  const rng = new SeededRng(seed);
  const pool = WILD_CATALOG.filter((entry) => entry.biomes.some((b) => biomes.includes(b)));
  const candidates = pool.length > 0 ? pool : WILD_CATALOG;

  const validTiles: { gx: number; gy: number }[] = [];
  for (let gy = 1; gy < map.heightTiles - 1; gy++) {
    for (let gx = 1; gx < map.widthTiles - 1; gx++) {
      if (!isTileWalkable(map, gx, gy)) continue;
      const wx = gx * map.tileSize + map.tileSize / 2;
      const wy = gy * map.tileSize + map.tileSize / 2;
      if (Math.hypot(wx - playerX, wy - playerY) >= minDistanceFromPlayerPx) {
        validTiles.push({ gx, gy });
      }
    }
  }

  const spawned: WildPokemonInstance[] = [];
  const usedKeys = new Set<string>();

  for (let i = 0; i < count && validTiles.length > 0; i++) {
    let pickedTile: { gx: number; gy: number } | null = null;
    for (let attempt = 0; attempt < 25; attempt++) {
      const idx = Math.floor(rng.nextFloat() * validTiles.length);
      const tile = validTiles[idx]!;
      const k = `${tile.gx},${tile.gy}`;
      if (!usedKeys.has(k)) {
        usedKeys.add(k);
        pickedTile = tile;
        break;
      }
    }
    if (!pickedTile) break;

    const spec: PokemonCatalogEntry = candidates[Math.floor(rng.nextFloat() * candidates.length)]!;
    const level = 1 + Math.floor(rng.nextFloat() * 3);
    const stats = computeLevelStats(spec.balancedStats, level);
    const wx = pickedTile.gx * map.tileSize + map.tileSize / 2;
    const wy = pickedTile.gy * map.tileSize + map.tileSize / 2;

    spawned.push({
      instanceId: `wild-${i + 1}-${spec.slug}`,
      nationalId: spec.nationalId,
      pmdId: spec.pmdId,
      displayName: spec.displayName,
      types: spec.types,
      level,
      hp: stats.hp,
      maxHp: stats.hp,
      attack: stats.attack,
      defense: stats.defense,
      spAttack: stats.spAttack,
      spDefense: stats.spDefense,
      speedPxPerSec: stats.speedPxPerSec,
      x: wx,
      y: wy,
      homeX: wx,
      homeY: wy,
      facing: 's',
      aiProfile: spec.aiProfile,
      aiState: 'idle',
      combatState: 'idle',
      moves: spec.moves,
      perceptionRadiusPx: 175,
      attackRangePx: 58,
      territoryRadiusPx: 240,
      cooldownUntilMs: 0,
      prepUntilMs: 0,
      recoveryUntilMs: 0,
      invulnerableUntilMs: 0,
      provoked: false,
      activeStatuses: [],
      respawnAtMs: null,
    });
  }

  return spawned;
}

function directionFromVelocity(vx: number, vy: number, fallback: Direction8): Direction8 {
  const speed = Math.hypot(vx, vy);
  if (speed < 8) return fallback;
  const nx = vx / speed;
  const ny = vy / speed;
  const h = nx > 0.35 ? 'e' : nx < -0.35 ? 'w' : '';
  const v = ny > 0.35 ? 's' : ny < -0.35 ? 'n' : '';
  return (`${v}${h}` || fallback) as Direction8;
}

export function stepWildPokemonAi(
  entity: WildPokemonInstance,
  playerX: number,
  playerY: number,
  map: WalkableMapLike,
  dtSeconds: number,
  nowMs: number,
): { entity: WildPokemonInstance; triggerEnemyAttack: boolean } {
  if (entity.hp <= 0 || entity.combatState === 'fainted') {
    return {
      entity: { ...entity, aiState: 'fainted', combatState: 'fainted' },
      triggerEnemyAttack: false,
    };
  }

  if (nowMs < entity.recoveryUntilMs) {
    return { entity, triggerEnemyAttack: false };
  }

  if (entity.combatState === 'preparing') {
    if (nowMs >= entity.prepUntilMs) {
      return {
        entity: {
          ...entity,
          aiState: 'attack',
          combatState: 'recovering',
          cooldownUntilMs: nowMs + 1400,
          recoveryUntilMs: nowMs + 350,
          isMoving: false,
          facing: directionFromVelocity(playerX - entity.x, playerY - entity.y, entity.facing),
        },
        triggerEnemyAttack: true,
      };
    }
    return { entity: { ...entity, isMoving: false }, triggerEnemyAttack: false };
  }

  const distToPlayer = Math.hypot(playerX - entity.x, playerY - entity.y);
  const distToHome = Math.hypot(entity.homeX - entity.x, entity.homeY - entity.y);
  const lowHp = entity.hp <= entity.maxHp * 0.25;

  let aiState: WildEcosystemAiState = 'idle';
  let wanderTargetX = entity.wanderTargetX ?? null;
  let wanderTargetY = entity.wanderTargetY ?? null;
  let nextDecisionAtMs = entity.nextDecisionAtMs ?? 0;

  if (lowHp && (entity.aiProfile === 'pacific' || entity.aiProfile === 'cautious')) {
    aiState = 'flee';
  } else if (distToHome > entity.territoryRadiusPx) {
    aiState = 'return_to_territory';
  } else if (distToPlayer <= entity.perceptionRadiusPx) {
    const hostile =
      entity.aiProfile === 'aggressive' ||
      entity.aiProfile === 'territorial' ||
      (entity.aiProfile === 'defensive' && entity.provoked);

    if (hostile) {
      if (distToPlayer <= entity.attackRangePx && nowMs >= entity.cooldownUntilMs) {
        return {
          entity: {
            ...entity,
            aiState: 'attack',
            combatState: 'preparing',
            prepUntilMs: nowMs + 420,
            isMoving: false,
            facing: directionFromVelocity(playerX - entity.x, playerY - entity.y, entity.facing),
          },
          triggerEnemyAttack: false,
        };
      }
      aiState = 'chase';
    } else if (entity.aiProfile === 'cautious') {
      aiState = distToPlayer < 90 ? 'flee' : 'observe';
    } else if (entity.aiProfile === 'curious') {
      aiState = distToPlayer > 72 ? 'investigate' : 'observe';
    } else {
      aiState = 'observe';
    }
  } else {
    // Natural persistent wander inside territory
    if (wanderTargetX !== null && wanderTargetY !== null) {
      if (Math.hypot(wanderTargetX - entity.x, wanderTargetY - entity.y) < 10) {
        wanderTargetX = null;
        wanderTargetY = null;
        nextDecisionAtMs = nowMs + 1600;
        aiState = 'idle';
      } else {
        aiState = 'wander';
      }
    } else if (nowMs >= nextDecisionAtMs) {
      const angle = ((entity.nationalId * 73 + Math.floor(nowMs / 1000)) % 360) * (Math.PI / 180);
      const radius = 56;
      const candTx = entity.homeX + Math.cos(angle) * radius;
      const candTy = entity.homeY + Math.sin(angle) * radius;
      const gx = Math.floor(candTx / map.tileSize);
      const gy = Math.floor(candTy / map.tileSize);
      if (isTileWalkable(map, gx, gy)) {
        wanderTargetX = candTx;
        wanderTargetY = candTy;
        aiState = 'wander';
      } else {
        nextDecisionAtMs = nowMs + 1400;
        aiState = 'idle';
      }
    } else {
      aiState = 'idle';
    }
  }

  let vx = 0;
  let vy = 0;
  const moveSpeed = entity.speedPxPerSec * 0.65;

  if ((aiState === 'chase' || aiState === 'investigate') && distToPlayer > 1) {
    vx = ((playerX - entity.x) / distToPlayer) * moveSpeed;
    vy = ((playerY - entity.y) / distToPlayer) * moveSpeed;
  } else if (aiState === 'flee' && distToPlayer > 1) {
    vx = -((playerX - entity.x) / distToPlayer) * moveSpeed;
    vy = -((playerY - entity.y) / distToPlayer) * moveSpeed;
  } else if (aiState === 'return_to_territory' && distToHome > 1) {
    vx = ((entity.homeX - entity.x) / distToHome) * moveSpeed;
    vy = ((entity.homeY - entity.y) / distToHome) * moveSpeed;
  } else if (aiState === 'wander' && wanderTargetX !== null && wanderTargetY !== null) {
    const wd = Math.hypot(wanderTargetX - entity.x, wanderTargetY - entity.y);
    if (wd > 1) {
      vx = ((wanderTargetX - entity.x) / wd) * (moveSpeed * 0.6);
      vy = ((wanderTargetY - entity.y) / wd) * (moveSpeed * 0.6);
    }
  }

  const candX = entity.x + vx * dtSeconds;
  const candY = entity.y + vy * dtSeconds;
  const gx = Math.floor(candX / map.tileSize);
  const curGy = Math.floor(entity.y / map.tileSize);
  const curGx = Math.floor(entity.x / map.tileSize);
  const gy = Math.floor(candY / map.tileSize);

  const nextX = isTileWalkable(map, gx, curGy) ? candX : entity.x;
  const nextY = isTileWalkable(map, curGx, gy) ? candY : entity.y;
  const actualMoved = Math.hypot(nextX - entity.x, nextY - entity.y);
  const isMoving = actualMoved > 0.08;

  if (aiState === 'wander' && !isMoving && Math.hypot(vx, vy) > 1) {
    wanderTargetX = null;
    wanderTargetY = null;
    nextDecisionAtMs = nowMs + 1500;
  }

  return {
    entity: {
      ...entity,
      x: nextX,
      y: nextY,
      aiState: isMoving ? aiState : aiState === 'wander' ? 'idle' : aiState,
      combatState: 'idle',
      wanderTargetX,
      wanderTargetY,
      nextDecisionAtMs,
      isMoving,
      facing: isMoving ? directionFromVelocity(vx, vy, entity.facing) : entity.facing,
    },
    triggerEnemyAttack: false,
  };
}
