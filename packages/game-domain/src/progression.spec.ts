import { describe, expect, it } from 'vitest';
import {
  addItemToInventory,
  advanceQuestProgress,
  applyHealCapped,
  claimQuestReward,
  consumeItemFromInventory,
  grantExperience,
  spawnWildEntities,
  stepCompanionFollower,
  stepWildAi,
  type InventoryState,
  type QuestRecord,
} from './progression';

describe('@pokemotion/game-domain progression (EXP-10..13)', () => {
  it('spawns wild entities deterministically and transitions FSM states', () => {
    const a = spawnWildEntities(42, [{ nationalId: 10, pmdId: '0010', hp: 70 }], 4, 100, 100);
    const b = spawnWildEntities(42, [{ nationalId: 10, pmdId: '0010', hp: 70 }], 4, 100, 100);
    expect(a).toEqual(b);

    const chased = stepWildAi(a[0]!, a[0]!.x + 80, a[0]!.y, 0.1);
    expect(chased.aiState).toBe('chase');
  });

  it('enforces inventory capacity, non-negative quantities, and capped healing', () => {
    let inv: InventoryState = { capacity: 2, maxStack: 5, slots: [] };
    inv = addItemToInventory(inv, 'oran_berry', 2).state;
    inv = addItemToInventory(inv, 'energy_seed', 1).state;
    expect(addItemToInventory(inv, 'forest_crystal', 1).added).toBe(false);

    const consumed = consumeItemFromInventory(inv, 'oran_berry', 2);
    expect(consumed.consumed).toBe(true);
    expect(consumeItemFromInventory(consumed.state, 'oran_berry', 1).consumed).toBe(false);
    expect(applyHealCapped(90, 100, 30)).toBe(100);
  });

  it('grants XP levels, enforces idempotent quest rewards, and steps companion follow', () => {
    const lvl = grantExperience({ level: 1, xp: 0, nextLevelXp: 50 }, 60);
    expect(lvl.level).toBe(2);

    let quest: QuestRecord = {
      id: 'q1',
      targetCount: 2,
      progress: 0,
      status: 'active',
      rewardItemId: 'oran_berry',
      rewardXp: 50,
    };
    quest = advanceQuestProgress(quest, 2);
    expect(quest.status).toBe('completed');
    const firstClaim = claimQuestReward(quest);
    expect(firstClaim.granted).toBe(true);
    expect(claimQuestReward(firstClaim.quest).granted).toBe(false);

    const comp = stepCompanionFollower(
      { x: 0, y: 0, facing: 's', speedPxPerSec: 120, tick: 0 },
      100,
      0,
      0.5,
    );
    expect(comp.x).toBeGreaterThan(0);
    expect(comp.animState).toBe('walk');
  });
});
