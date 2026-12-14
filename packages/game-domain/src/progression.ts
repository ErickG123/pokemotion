import { SeededRng, type ExplorerEntity } from './index';

export type WildAiState = 'idle' | 'wander' | 'chase' | 'flee' | 'combat_ready' | 'return';

export interface WildNpcEntity {
  readonly id: string;
  readonly speciesNationalId: number;
  readonly pmdId: string;
  readonly x: number;
  readonly y: number;
  readonly homeX: number;
  readonly homeY: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly aiState: WildAiState;
}

export function stepWildAi(
  wild: WildNpcEntity,
  playerX: number,
  playerY: number,
  dtSeconds: number,
): WildNpcEntity {
  if (wild.hp <= 0) return wild;
  const distToPlayer = Math.hypot(playerX - wild.x, playerY - wild.y);
  const distToHome = Math.hypot(wild.homeX - wild.x, wild.homeY - wild.y);

  let aiState: WildAiState = wild.aiState;
  if (wild.hp < wild.maxHp * 0.25) {
    aiState = 'flee';
  } else if (distToHome > 260) {
    aiState = 'return';
  } else if (distToPlayer < 42) {
    aiState = 'combat_ready';
  } else if (distToPlayer < 160) {
    aiState = 'chase';
  } else {
    aiState = 'idle';
  }

  let vx = 0;
  let vy = 0;
  const speed = 55;
  if (aiState === 'chase' && distToPlayer > 1) {
    vx = ((playerX - wild.x) / distToPlayer) * speed;
    vy = ((playerY - wild.y) / distToPlayer) * speed;
  } else if (aiState === 'flee' && distToPlayer > 1) {
    vx = -((playerX - wild.x) / distToPlayer) * speed;
    vy = -((playerY - wild.y) / distToPlayer) * speed;
  } else if (aiState === 'return' && distToHome > 1) {
    vx = ((wild.homeX - wild.x) / distToHome) * speed;
    vy = ((wild.homeY - wild.y) / distToHome) * speed;
  }

  return {
    ...wild,
    x: wild.x + vx * dtSeconds,
    y: wild.y + vy * dtSeconds,
    aiState,
  };
}

export function spawnWildEntities(
  seed: number,
  speciesPool: readonly { nationalId: number; pmdId: string; hp: number }[],
  count: number,
  playerX: number,
  playerY: number,
): WildNpcEntity[] {
  const rng = new SeededRng(seed);
  const out: WildNpcEntity[] = [];
  for (let i = 0; i < count; i++) {
    const spec = speciesPool[i % speciesPool.length]!;
    let x = 120 + rng.nextFloat() * 640;
    const y = 96 + rng.nextFloat() * 320;
    if (Math.hypot(x - playerX, y - playerY) < 96) {
      x += 120;
    }
    out.push({
      id: `wild-${i + 1}`,
      speciesNationalId: spec.nationalId,
      pmdId: spec.pmdId,
      x,
      y,
      homeX: x,
      homeY: y,
      hp: spec.hp,
      maxHp: spec.hp,
      aiState: 'idle',
    });
  }
  return out;
}

export interface InventorySlot {
  readonly itemId: string;
  readonly quantity: number;
}

export interface InventoryState {
  readonly capacity: number;
  readonly maxStack: number;
  readonly slots: readonly InventorySlot[];
}

export function addItemToInventory(
  inv: InventoryState,
  itemId: string,
  amount: number,
): { state: InventoryState; added: boolean } {
  if (amount <= 0) return { state: inv, added: false };
  const existingIdx = inv.slots.findIndex((s) => s.itemId === itemId);
  if (existingIdx >= 0) {
    const current = inv.slots[existingIdx]!;
    const nextQty = Math.min(inv.maxStack, current.quantity + amount);
    if (nextQty === current.quantity) return { state: inv, added: false };
    const nextSlots = inv.slots.map((s, idx) =>
      idx === existingIdx ? { ...s, quantity: nextQty } : s,
    );
    return { state: { ...inv, slots: nextSlots }, added: true };
  }
  if (inv.slots.length >= inv.capacity) {
    return { state: inv, added: false };
  }
  return {
    state: {
      ...inv,
      slots: [...inv.slots, { itemId, quantity: Math.min(inv.maxStack, amount) }],
    },
    added: true,
  };
}

export function consumeItemFromInventory(
  inv: InventoryState,
  itemId: string,
  amount = 1,
): { state: InventoryState; consumed: boolean } {
  if (amount <= 0) return { state: inv, consumed: false };
  const slot = inv.slots.find((s) => s.itemId === itemId);
  if (!slot || slot.quantity < amount) {
    return { state: inv, consumed: false };
  }
  const remaining = slot.quantity - amount;
  const nextSlots =
    remaining > 0
      ? inv.slots.map((s) => (s.itemId === itemId ? { ...s, quantity: remaining } : s))
      : inv.slots.filter((s) => s.itemId !== itemId);
  return { state: { ...inv, slots: nextSlots }, consumed: true };
}

export function applyHealCapped(hp: number, maxHp: number, healAmount: number): number {
  return Math.min(maxHp, Math.max(0, hp + Math.max(0, healAmount)));
}

export interface ProgressionState {
  readonly level: number;
  readonly xp: number;
  readonly nextLevelXp: number;
}

export function grantExperience(state: ProgressionState, gainedXp: number): ProgressionState {
  let level = state.level;
  let xp = state.xp + Math.max(0, gainedXp);
  let nextLevelXp = state.nextLevelXp;
  while (xp >= nextLevelXp) {
    xp -= nextLevelXp;
    level += 1;
    nextLevelXp = Math.round(nextLevelXp * 1.35);
  }
  return { level, xp, nextLevelXp };
}

export interface QuestRecord {
  readonly id: string;
  readonly targetCount: number;
  readonly progress: number;
  readonly status: 'available' | 'active' | 'completed' | 'claimed';
  readonly rewardItemId: string;
  readonly rewardXp: number;
}

export function advanceQuestProgress(quest: QuestRecord, delta = 1): QuestRecord {
  if (quest.status !== 'active') return quest;
  const progress = Math.min(quest.targetCount, quest.progress + Math.max(0, delta));
  return {
    ...quest,
    progress,
    status: progress >= quest.targetCount ? 'completed' : 'active',
  };
}

export function claimQuestReward(quest: QuestRecord): { quest: QuestRecord; granted: boolean } {
  if (quest.status !== 'completed') {
    return { quest, granted: false };
  }
  return {
    quest: { ...quest, status: 'claimed' },
    granted: true,
  };
}

export function stepCompanionFollower(
  companion: ExplorerEntity,
  leaderX: number,
  leaderY: number,
  dtSeconds: number,
): ExplorerEntity {
  const dist = Math.hypot(leaderX - companion.x, leaderY - companion.y);
  if (dist <= 36) {
    return { ...companion, animState: 'idle', tick: companion.tick + 1 };
  }
  const nx = (leaderX - companion.x) / dist;
  const ny = (leaderY - companion.y) / dist;
  const speed = dist > 180 ? companion.speedPxPerSec * 1.4 : companion.speedPxPerSec;
  return {
    ...companion,
    x: companion.x + nx * speed * dtSeconds,
    y: companion.y + ny * speed * dtSeconds,
    animState: 'walk',
    tick: companion.tick + 1,
  };
}
