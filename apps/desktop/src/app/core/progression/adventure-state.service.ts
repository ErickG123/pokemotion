import { Injectable, computed, inject, signal } from '@angular/core';
import {
  type DungeonFloorLayout,
  GameplayEventBus,
  type GameplayEventType,
  type InventoryState,
  type ProgressionState,
  type QuestRecord,
  addItemToInventory,
  advanceQuestProgress,
  claimQuestReward,
  consumeItemFromInventory,
  generateDungeonFloor,
  grantExperience,
} from '@pokemotion/game-domain';
import { AudioEngineService } from '../audio/audio-engine.service';
import { ContentCatalogService } from '../content/content-catalog.service';
import { PlatformService } from '../platform/platform.service';

const ADVENTURE_PREF_KEY = 'adventure-state.v1';

export interface AdventureSnapshot {
  readonly activeRegionId: string;
  readonly visitedRegionIds: readonly string[];
  readonly discoveredSpeciesIds: readonly number[];
  readonly recruitedSpeciesIds: readonly number[];
  readonly unlockedAchievementIds: readonly string[];
  readonly activeDungeonFloor: number;
  readonly progression: ProgressionState;
  readonly inventory: InventoryState;
  readonly quests: readonly QuestRecord[];
}

const DEFAULT_SNAPSHOT: AdventureSnapshot = {
  activeRegionId: 'vila-inicial',
  visitedRegionIds: ['vila-inicial'],
  discoveredSpeciesIds: [],
  recruitedSpeciesIds: [],
  unlockedAchievementIds: [],
  activeDungeonFloor: 0,
  progression: { level: 5, xp: 0, nextLevelXp: 100 },
  inventory: {
    capacity: 20,
    maxStack: 99,
    slots: [{ itemId: 'oran-berry', quantity: 3 }],
  },
  quests: [],
};

@Injectable({ providedIn: 'root' })
export class AdventureStateService {
  private readonly catalog = inject(ContentCatalogService);
  private readonly platform = inject(PlatformService);
  private readonly audio = inject(AudioEngineService);
  private readonly bus = new GameplayEventBus();
  private readonly snapshotSignal = signal<AdventureSnapshot>(DEFAULT_SNAPSHOT);
  private readonly eventCountsSignal = signal<Record<string, number>>({});
  private readonly activeDungeonLayoutSignal = signal<DungeonFloorLayout | null>(null);
  private initialized = false;

  readonly snapshot = this.snapshotSignal.asReadonly();
  readonly activeDungeonLayout = this.activeDungeonLayoutSignal.asReadonly();
  readonly activeQuests = computed(() =>
    this.snapshotSignal().quests.filter((q) => q.status === 'active' || q.status === 'completed'),
  );

  constructor() {
    this.bus.subscribe((event) => {
      this.handleGameplayEvent(event.type, event.targetId, event.count ?? 1);
    });
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }
    this.initialized = true;
    await this.catalog.ensureLoaded();
    const persisted = await this.platform.loadPreference(ADVENTURE_PREF_KEY).catch(() => null);
    if (persisted) {
      try {
        const parsed = JSON.parse(persisted) as Partial<AdventureSnapshot>;
        this.snapshotSignal.set({ ...DEFAULT_SNAPSHOT, ...parsed });
      } catch {
        this.snapshotSignal.set(DEFAULT_SNAPSHOT);
      }
    }
    this.syncQuestsFromCatalog();
  }

  emitEvent(type: GameplayEventType, targetId?: string, count = 1): void {
    this.bus.emit({ type, targetId, count, timestampMs: Date.now() });
  }

  enterRegion(regionId: string): void {
    const current = this.snapshotSignal();
    const visited = current.visitedRegionIds.includes(regionId)
      ? current.visitedRegionIds
      : [...current.visitedRegionIds, regionId];
    this.snapshotSignal.set({
      ...current,
      activeRegionId: regionId,
      visitedRegionIds: visited,
      activeDungeonFloor: 0,
    });
    this.activeDungeonLayoutSignal.set(null);
    this.emitEvent('RegionEntered', regionId, 1);
    void this.persist();
  }

  enterDungeonFloor(dungeonId: string, floor: number): DungeonFloorLayout {
    const def = this.catalog.getDungeons().find((d) => d.id === dungeonId);
    const layout = generateDungeonFloor(
      def?.baseSeed ?? 9001,
      floor,
      def?.minRoomsPerFloor ?? 4,
      def?.maxRoomsPerFloor ?? 7,
    );
    this.activeDungeonLayoutSignal.set(layout);
    this.snapshotSignal.update((s) => ({ ...s, activeDungeonFloor: floor }));
    this.emitEvent('DungeonFloorCompleted', dungeonId, 1);
    void this.persist();
    return layout;
  }

  acceptQuest(questId: string): void {
    this.snapshotSignal.update((s) => ({
      ...s,
      quests: s.quests.map((q) =>
        q.id === questId && q.status === 'available' ? { ...q, status: 'active' } : q,
      ),
    }));
    this.emitEvent('QuestAccepted', questId, 1);
    void this.persist();
  }

  claimQuest(questId: string): boolean {
    let granted = false;
    this.snapshotSignal.update((s) => {
      const nextQuests = s.quests.map((q) => {
        if (q.id !== questId) return q;
        const result = claimQuestReward(q);
        if (result.granted) {
          granted = true;
        }
        return result.quest;
      });
      if (!granted) return s;
      const target = s.quests.find((q) => q.id === questId);
      const nextProg = target ? grantExperience(s.progression, target.rewardXp) : s.progression;
      const nextInv = target
        ? addItemToInventory(s.inventory, target.rewardItemId, 1).state
        : s.inventory;
      return { ...s, quests: nextQuests, progression: nextProg, inventory: nextInv };
    });
    if (granted) {
      this.audio.playEffect('quest');
      void this.persist();
    }
    return granted;
  }

  collectItem(itemId: string, amount = 1): boolean {
    let added = false;
    this.snapshotSignal.update((s) => {
      const res = addItemToInventory(s.inventory, itemId, amount);
      added = res.added;
      return added ? { ...s, inventory: res.state } : s;
    });
    if (added) {
      this.audio.playEffect('collect');
      this.emitEvent('ItemCollected', itemId, amount);
      void this.persist();
    }
    return added;
  }

  consumeItem(itemId: string): boolean {
    let consumed = false;
    this.snapshotSignal.update((s) => {
      const res = consumeItemFromInventory(s.inventory, itemId, 1);
      consumed = res.consumed;
      return consumed ? { ...s, inventory: res.state } : s;
    });
    if (consumed) {
      this.emitEvent('ItemConsumed', itemId, 1);
      void this.persist();
    }
    return consumed;
  }

  private syncQuestsFromCatalog(): void {
    const defs = this.catalog.getQuests();
    if (defs.length === 0) return;
    const current = this.snapshotSignal();
    const existingIds = new Set(current.quests.map((q) => q.id));
    const missing: QuestRecord[] = defs
      .filter((d) => !existingIds.has(d.id))
      .map((d, idx) => ({
        id: d.id,
        targetCount: d.objectives[0]?.targetCount ?? 1,
        progress: 0,
        status: idx < 3 ? 'active' : 'available',
        rewardItemId: d.rewardItemId,
        rewardXp: d.rewardXp,
      }));
    if (missing.length > 0) {
      this.snapshotSignal.update((s) => ({ ...s, quests: [...s.quests, ...missing] }));
    }
  }

  private handleGameplayEvent(type: GameplayEventType, targetId?: string, count = 1): void {
    const nextCounts = { ...this.eventCountsSignal() };
    nextCounts[type] = (nextCounts[type] ?? 0) + count;
    this.eventCountsSignal.set(nextCounts);

    const questDefs = this.catalog.getQuests();
    const defById = new Map(questDefs.map((d) => [d.id, d]));

    this.snapshotSignal.update((s) => {
      let nextSpecies = s.discoveredSpeciesIds;
      if ((type === 'PokemonEncountered' || type === 'PokemonDefeated') && targetId) {
        const numeric = Number(targetId);
        if (Number.isFinite(numeric) && !nextSpecies.includes(numeric)) {
          nextSpecies = [...nextSpecies, numeric];
        }
      }

      const nextQuests = s.quests.map((q) => {
        if (q.status !== 'active') return q;
        const def = defById.get(q.id);
        const obj = def?.objectives[0];
        if (!obj) return q;
        const matchesType =
          (type === 'CalibrationCompleted' && obj.type === 'calibrate') ||
          (type === 'MoveExecuted' &&
            (obj.type === 'basic-attack' || obj.type === 'special-move')) ||
          (type === 'RegionEntered' &&
            obj.type === 'explore-region' &&
            (!obj.targetId || obj.targetId === targetId)) ||
          (type === 'PokemonDefeated' && obj.type === 'defeat-pokemon') ||
          (type === 'ItemCollected' &&
            obj.type === 'collect-item' &&
            (!obj.targetId || obj.targetId === targetId)) ||
          (type === 'DungeonFloorCompleted' && obj.type === 'dungeon-floor') ||
          (type === 'NpcInteracted' &&
            obj.type === 'interact-npc' &&
            (!obj.targetId || obj.targetId === targetId));
        return matchesType ? advanceQuestProgress(q, count) : q;
      });

      const achievementDefs = this.catalog.getAchievements();
      const unlocked = [...s.unlockedAchievementIds];
      for (const ach of achievementDefs) {
        if (ach.eventType === type && !unlocked.includes(ach.id)) {
          const total = nextCounts[type] ?? 0;
          if (total >= ach.targetCount) {
            unlocked.push(ach.id);
          }
        }
      }

      return {
        ...s,
        discoveredSpeciesIds: nextSpecies,
        quests: nextQuests,
        unlockedAchievementIds: unlocked,
      };
    });
  }

  private async persist(): Promise<void> {
    await this.platform
      .savePreference(ADVENTURE_PREF_KEY, JSON.stringify(this.snapshotSignal()))
      .catch(() => undefined);
  }
}
