export type GrowthRateId = 'medium-slow' | 'medium-fast' | 'fast';

export interface EvolutionRequirement {
  readonly targetNationalId: number;
  readonly targetPmdId: string;
  readonly targetName: string;
  readonly targetTypes: readonly string[];
  readonly minLevel?: number;
  readonly requiredItemId?: string;
  readonly minFriendship?: number;
  readonly assetsAvailable: boolean;
}

export interface LearnsetEntry {
  readonly level: number;
  readonly moveId: string;
  readonly method: 'level-up' | 'starter' | 'evolution';
}

export interface MoveMasteryState {
  readonly moveId: string;
  readonly level: number; // 1..5
  readonly xp: number;
  readonly nextLevelXp: number;
  readonly uses: number;
  readonly hits: number;
}

export interface PokemonInstanceProgress {
  readonly instanceId: string;
  readonly speciesNationalId: number;
  readonly pmdId: string;
  readonly displayName: string;
  readonly types: readonly string[];
  readonly growthRate: GrowthRateId;
  readonly level: number;
  readonly xp: number;
  readonly nextLevelXp: number;
  readonly friendship: number;
  readonly learnedMoveIds: readonly string[];
  readonly equippedMoveIds: readonly string[]; // up to 4 slots
  readonly masteryByMove: Readonly<Record<string, MoveMasteryState>>;
  readonly evolutionHistory: readonly number[];
}

export const EVOLUTION_CHAIN_TABLE: Readonly<Record<number, readonly EvolutionRequirement[]>> = {
  1: [
    {
      targetNationalId: 2,
      targetPmdId: '0002',
      targetName: 'Ivysaur',
      targetTypes: ['grass', 'poison'],
      minLevel: 16,
      assetsAvailable: true,
    },
  ],
  2: [
    {
      targetNationalId: 3,
      targetPmdId: '0003',
      targetName: 'Venusaur',
      targetTypes: ['grass', 'poison'],
      minLevel: 32,
      assetsAvailable: true,
    },
  ],
  4: [
    {
      targetNationalId: 5,
      targetPmdId: '0005',
      targetName: 'Charmeleon',
      targetTypes: ['fire'],
      minLevel: 16,
      assetsAvailable: true,
    },
  ],
  5: [
    {
      targetNationalId: 6,
      targetPmdId: '0006',
      targetName: 'Charizard',
      targetTypes: ['fire', 'flying'],
      minLevel: 32,
      assetsAvailable: true,
    },
  ],
  7: [
    {
      targetNationalId: 8,
      targetPmdId: '0008',
      targetName: 'Wartortle',
      targetTypes: ['water'],
      minLevel: 16,
      assetsAvailable: true,
    },
  ],
  8: [
    {
      targetNationalId: 9,
      targetPmdId: '0009',
      targetName: 'Blastoise',
      targetTypes: ['water'],
      minLevel: 32,
      assetsAvailable: true,
    },
  ],
  25: [
    {
      targetNationalId: 26,
      targetPmdId: '0026',
      targetName: 'Raichu',
      targetTypes: ['electric'],
      requiredItemId: 'thunder-stone',
      assetsAvailable: true,
    },
  ],
  133: [
    {
      targetNationalId: 134,
      targetPmdId: '0134',
      targetName: 'Vaporeon',
      targetTypes: ['water'],
      requiredItemId: 'water-stone',
      assetsAvailable: true,
    },
    {
      targetNationalId: 135,
      targetPmdId: '0135',
      targetName: 'Jolteon',
      targetTypes: ['electric'],
      requiredItemId: 'thunder-stone',
      assetsAvailable: true,
    },
    {
      targetNationalId: 136,
      targetPmdId: '0136',
      targetName: 'Flareon',
      targetTypes: ['fire'],
      requiredItemId: 'fire-stone',
      assetsAvailable: true,
    },
    {
      targetNationalId: 196,
      targetPmdId: '0196',
      targetName: 'Espeon',
      targetTypes: ['psychic'],
      minFriendship: 120,
      assetsAvailable: true,
    },
  ],
};

export const SPECIES_LEARNSETS: Readonly<Record<number, readonly LearnsetEntry[]>> = {
  1: [
    { level: 1, moveId: 'tackle', method: 'starter' },
    { level: 3, moveId: 'vine_whip', method: 'level-up' },
    { level: 7, moveId: 'leech_seed', method: 'level-up' },
    { level: 12, moveId: 'razor_leaf', method: 'level-up' },
  ],
  2: [
    { level: 1, moveId: 'tackle', method: 'starter' },
    { level: 3, moveId: 'vine_whip', method: 'level-up' },
    { level: 7, moveId: 'leech_seed', method: 'level-up' },
    { level: 12, moveId: 'razor_leaf', method: 'level-up' },
  ],
  4: [
    { level: 1, moveId: 'scratch', method: 'starter' },
    { level: 4, moveId: 'ember', method: 'level-up' },
    { level: 10, moveId: 'fire_spin', method: 'level-up' },
    { level: 15, moveId: 'flamethrower', method: 'level-up' },
  ],
  5: [
    { level: 1, moveId: 'scratch', method: 'starter' },
    { level: 4, moveId: 'ember', method: 'level-up' },
    { level: 10, moveId: 'fire_spin', method: 'level-up' },
    { level: 15, moveId: 'flamethrower', method: 'level-up' },
  ],
  7: [
    { level: 1, moveId: 'tackle', method: 'starter' },
    { level: 4, moveId: 'water_gun', method: 'level-up' },
    { level: 9, moveId: 'bubble', method: 'level-up' },
    { level: 14, moveId: 'water_pulse', method: 'level-up' },
  ],
  8: [
    { level: 1, moveId: 'tackle', method: 'starter' },
    { level: 4, moveId: 'water_gun', method: 'level-up' },
    { level: 9, moveId: 'bubble', method: 'level-up' },
    { level: 14, moveId: 'water_pulse', method: 'level-up' },
  ],
  25: [
    { level: 1, moveId: 'thunder_shock', method: 'starter' },
    { level: 5, moveId: 'quick_attack', method: 'level-up' },
    { level: 10, moveId: 'electro_ball', method: 'level-up' },
    { level: 15, moveId: 'thunderbolt', method: 'level-up' },
  ],
  133: [
    { level: 1, moveId: 'tackle', method: 'starter' },
    { level: 4, moveId: 'sand_attack', method: 'level-up' },
    { level: 8, moveId: 'quick_attack', method: 'level-up' },
    { level: 12, moveId: 'swift', method: 'level-up' },
  ],
};

export function xpNeededForNextLevel(growthRate: GrowthRateId, level: number): number {
  const factor = growthRate === 'fast' ? 0.85 : growthRate === 'medium-fast' ? 1.0 : 1.1;
  return Math.max(40, Math.round(60 * Math.pow(level, 1.35) * factor));
}

export function grantPokemonExperience(
  instance: PokemonInstanceProgress,
  gainedXp: number,
  maxLevel = 100,
): { instance: PokemonInstanceProgress; leveledUp: boolean; newlyLearned: readonly string[] } {
  let level = instance.level;
  let xp = instance.xp + Math.max(0, gainedXp);
  let nextLevelXp = instance.nextLevelXp;
  let leveledUp = false;

  while (level < maxLevel && xp >= nextLevelXp) {
    xp -= nextLevelXp;
    level += 1;
    leveledUp = true;
    nextLevelXp = xpNeededForNextLevel(instance.growthRate, level);
  }
  if (level >= maxLevel) {
    xp = 0;
  }

  const updated = { ...instance, level, xp, nextLevelXp };
  return learnEligibleMoves(updated, leveledUp);
}

export function learnEligibleMoves(
  instance: PokemonInstanceProgress,
  leveledUp = false,
): { instance: PokemonInstanceProgress; leveledUp: boolean; newlyLearned: readonly string[] } {
  const learnset = SPECIES_LEARNSETS[instance.speciesNationalId] ?? [];
  const learned = new Set(instance.learnedMoveIds);
  const newlyLearned: string[] = [];

  for (const entry of learnset) {
    if (entry.level <= instance.level && !learned.has(entry.moveId)) {
      learned.add(entry.moveId);
      newlyLearned.push(entry.moveId);
    }
  }

  const equipped = [...instance.equippedMoveIds];
  for (const moveId of newlyLearned) {
    if (equipped.length < 4 && !equipped.includes(moveId)) {
      equipped.push(moveId);
    }
  }

  const mastery = { ...instance.masteryByMove };
  for (const moveId of learned) {
    if (!mastery[moveId]) {
      mastery[moveId] = { moveId, level: 1, xp: 0, nextLevelXp: 25, uses: 0, hits: 0 };
    }
  }

  return {
    instance: {
      ...instance,
      learnedMoveIds: [...learned],
      equippedMoveIds: equipped,
      masteryByMove: mastery,
    },
    leveledUp,
    newlyLearned,
  };
}

export function equipMoveInSlot(
  instance: PokemonInstanceProgress,
  slotIndex: number,
  moveId: string,
): PokemonInstanceProgress {
  if (slotIndex < 0 || slotIndex > 3 || !instance.learnedMoveIds.includes(moveId)) {
    return instance;
  }
  const next = [...instance.equippedMoveIds];
  const existingIdx = next.indexOf(moveId);
  if (existingIdx >= 0 && existingIdx !== slotIndex) {
    const prevAtSlot = next[slotIndex];
    if (prevAtSlot) next[existingIdx] = prevAtSlot;
    else next.splice(existingIdx, 1);
  }
  next[slotIndex] = moveId;
  return { ...instance, equippedMoveIds: next.slice(0, 4) };
}

export function getEvolutionCandidates(
  instance: PokemonInstanceProgress,
  ownedItems: Readonly<Record<string, number>>,
): readonly {
  readonly req: EvolutionRequirement;
  readonly eligible: boolean;
  readonly reason: string;
}[] {
  const chains = EVOLUTION_CHAIN_TABLE[instance.speciesNationalId] ?? [];
  return chains.map((req) => {
    if (!req.assetsAvailable) {
      return { req, eligible: false, reason: 'assets_unavailable' };
    }
    if (req.minLevel !== undefined && instance.level < req.minLevel) {
      return { req, eligible: false, reason: `min_level_${req.minLevel}` };
    }
    if (req.requiredItemId !== undefined && (ownedItems[req.requiredItemId] ?? 0) < 1) {
      return { req, eligible: false, reason: `missing_${req.requiredItemId}` };
    }
    if (req.minFriendship !== undefined && instance.friendship < req.minFriendship) {
      return { req, eligible: false, reason: `min_friendship_${req.minFriendship}` };
    }
    return { req, eligible: true, reason: 'ready' };
  });
}

export function executeTransactionalEvolution(
  instance: PokemonInstanceProgress,
  targetNationalId: number,
  ownedItems: Readonly<Record<string, number>>,
): {
  ok: boolean;
  instance: PokemonInstanceProgress;
  consumedItemId: string | null;
  error?: string;
} {
  const candidates = getEvolutionCandidates(instance, ownedItems);
  const match = candidates.find((c) => c.req.targetNationalId === targetNationalId);
  if (!match) {
    return { ok: false, instance, consumedItemId: null, error: 'evolution_target_not_found' };
  }
  if (!match.eligible) {
    return { ok: false, instance, consumedItemId: null, error: match.reason };
  }

  const evolvedBase: PokemonInstanceProgress = {
    ...instance,
    speciesNationalId: match.req.targetNationalId,
    pmdId: match.req.targetPmdId,
    displayName: match.req.targetName,
    types: match.req.targetTypes,
    evolutionHistory: [...instance.evolutionHistory, instance.speciesNationalId],
  };
  const learned = learnEligibleMoves(evolvedBase, false).instance;
  return {
    ok: true,
    instance: learned,
    consumedItemId: match.req.requiredItemId ?? null,
  };
}

export function grantMoveMasteryExp(
  instance: PokemonInstanceProgress,
  moveId: string,
  hitConfirmed: boolean,
): PokemonInstanceProgress {
  const prev = instance.masteryByMove[moveId] ?? {
    moveId,
    level: 1,
    xp: 0,
    nextLevelXp: 25,
    uses: 0,
    hits: 0,
  };
  const gained = hitConfirmed ? 10 : 0;
  let level = prev.level;
  let xp = prev.xp + gained;
  let nextLevelXp = prev.nextLevelXp;
  while (level < 5 && xp >= nextLevelXp) {
    xp -= nextLevelXp;
    level += 1;
    nextLevelXp = Math.round(nextLevelXp * 1.6);
  }
  if (level >= 5) xp = 0;

  return {
    ...instance,
    masteryByMove: {
      ...instance.masteryByMove,
      [moveId]: {
        moveId,
        level,
        xp,
        nextLevelXp,
        uses: prev.uses + 1,
        hits: prev.hits + (hitConfirmed ? 1 : 0),
      },
    },
  };
}

export function computeMasteredMoveValues(
  basePower: number,
  baseCooldownMs: number,
  masteryLevel: number,
): { readonly power: number; readonly cooldownMs: number } {
  const bonusSteps = Math.max(0, Math.min(4, masteryLevel - 1));
  const power = basePower > 0 ? Math.round(basePower * (1 + bonusSteps * 0.08)) : 0;
  const cooldownMs = Math.max(350, Math.round(baseCooldownMs * (1 - bonusSteps * 0.05)));
  return { power, cooldownMs };
}
