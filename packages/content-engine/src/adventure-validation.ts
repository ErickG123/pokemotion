export interface QuestGraphNode {
  readonly id: string;
  readonly prerequisites?: readonly string[];
}

export function validateQuestDependencyGraph(quests: readonly QuestGraphNode[]): {
  readonly valid: boolean;
  readonly cycles: readonly string[];
  readonly missingPrereqs: readonly string[];
} {
  const byId = new Map(quests.map((q) => [q.id, q]));
  const missingPrereqs: string[] = [];
  const cycles: string[] = [];

  for (const q of quests) {
    for (const pre of q.prerequisites ?? []) {
      if (!byId.has(pre)) {
        missingPrereqs.push(`${q.id}->${pre}`);
      }
    }
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();

  const dfs = (id: string): boolean => {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    const node = byId.get(id);
    for (const pre of node?.prerequisites ?? []) {
      if (byId.has(pre) && dfs(pre)) {
        cycles.push(`${id}->${pre}`);
        visiting.delete(id);
        return true;
      }
    }
    visiting.delete(id);
    visited.add(id);
    return false;
  };

  for (const q of quests) {
    dfs(q.id);
  }

  return {
    valid: cycles.length === 0 && missingPrereqs.length === 0,
    cycles,
    missingPrereqs,
  };
}

export interface RewardInventoryState {
  readonly items: Readonly<Record<string, number>>;
  readonly maxSlots: number;
  readonly claimedQuestIds: readonly string[];
}

export function claimQuestRewardAtomic(
  state: RewardInventoryState,
  questId: string,
  rewardItems: Readonly<Record<string, number>>,
): {
  readonly state: RewardInventoryState;
  readonly status: 'claimed' | 'duplicate_ignored' | 'inventory_full' | 'invalid_quantity';
} {
  if (state.claimedQuestIds.includes(questId)) {
    return { state, status: 'duplicate_ignored' };
  }

  const nextItems: Record<string, number> = { ...state.items };
  for (const [itemId, qty] of Object.entries(rewardItems)) {
    if (!Number.isFinite(qty) || qty <= 0) {
      return { state, status: 'invalid_quantity' };
    }
    if (!(itemId in nextItems) && Object.keys(nextItems).length >= state.maxSlots) {
      return { state, status: 'inventory_full' };
    }
    nextItems[itemId] = (nextItems[itemId] ?? 0) + Math.floor(qty);
  }

  return {
    state: {
      ...state,
      items: nextItems,
      claimedQuestIds: [...state.claimedQuestIds, questId],
    },
    status: 'claimed',
  };
}

export interface ExpeditionState {
  readonly seed: number;
  readonly dungeonId: string;
  readonly floor: number;
  readonly maxFloors: number;
  readonly checkpointFloor: number;
  readonly bossDefeated: boolean;
}

export function createExpeditionState(
  seed: number,
  dungeonId: string,
  maxFloors = 3,
): ExpeditionState {
  return {
    seed,
    dungeonId,
    floor: 1,
    maxFloors,
    checkpointFloor: 1,
    bossDefeated: false,
  };
}

export function advanceExpeditionFloor(
  exp: ExpeditionState,
  bossDefeatedOnFinalFloor = false,
): ExpeditionState {
  if (exp.floor >= exp.maxFloors) {
    return {
      ...exp,
      bossDefeated: exp.bossDefeated || bossDefeatedOnFinalFloor,
    };
  }
  const nextFloor = exp.floor + 1;
  return {
    ...exp,
    floor: nextFloor,
    checkpointFloor: Math.max(exp.checkpointFloor, nextFloor),
  };
}

export type PokedexDiscoveryTier = 'seen' | 'encountered' | 'recruited';

const TIER_RANK: Record<PokedexDiscoveryTier, number> = {
  seen: 1,
  encountered: 2,
  recruited: 3,
};

export function recordPokedexDiscovery(
  pokedex: Readonly<Record<number, PokedexDiscoveryTier>>,
  speciesNationalId: number,
  tier: PokedexDiscoveryTier,
): Readonly<Record<number, PokedexDiscoveryTier>> {
  const prev = pokedex[speciesNationalId];
  if (prev && TIER_RANK[prev] >= TIER_RANK[tier]) {
    return pokedex;
  }
  return {
    ...pokedex,
    [speciesNationalId]: tier,
  };
}
