import { describe, expect, it } from 'vitest';
import {
  advanceExpeditionFloor,
  claimQuestRewardAtomic,
  createExpeditionState,
  recordPokedexDiscovery,
  type RewardInventoryState,
  validateQuestDependencyGraph,
} from './adventure-validation';

describe('adventure-validation (AUX-26)', () => {
  it('detects quest dependency cycles and missing prerequisites', () => {
    expect(
      validateQuestDependencyGraph([{ id: 'q1' }, { id: 'q2', prerequisites: ['q1'] }]).valid,
    ).toBe(true);

    const cyclic = validateQuestDependencyGraph([
      { id: 'a', prerequisites: ['b'] },
      { id: 'b', prerequisites: ['a'] },
    ]);
    expect(cyclic.valid).toBe(false);
    expect(cyclic.cycles.length).toBeGreaterThan(0);

    const missing = validateQuestDependencyGraph([{ id: 'q3', prerequisites: ['unknown'] }]);
    expect(missing.valid).toBe(false);
    expect(missing.missingPrereqs).toEqual(['q3->unknown']);
  });

  it('enforces atomic/idempotent quest rewards, expedition checkpoints and monotonic Pokedex discovery', () => {
    let inv: RewardInventoryState = { items: { berry: 2 }, maxSlots: 2, claimedQuestIds: [] };
    const r1 = claimQuestRewardAtomic(inv, 'q1', { oran_berry: 1 });
    expect(r1.status).toBe('claimed');
    inv = r1.state;

    // Duplicate claim ignored
    expect(claimQuestRewardAtomic(inv, 'q1', { oran_berry: 1 }).status).toBe('duplicate_ignored');

    // Full inventory rejects new item type
    expect(claimQuestRewardAtomic(inv, 'q2', { reviver_seed: 1 }).status).toBe('inventory_full');

    // Invalid quantity rejected
    expect(claimQuestRewardAtomic(inv, 'q2', { berry: -2 }).status).toBe('invalid_quantity');

    // Expedition 3 floors
    let exp = createExpeditionState(2002, 'caverna-eco', 3);
    exp = advanceExpeditionFloor(exp);
    exp = advanceExpeditionFloor(exp);
    exp = advanceExpeditionFloor(exp, true);
    expect(exp.floor).toBe(3);
    expect(exp.checkpointFloor).toBe(3);
    expect(exp.bossDefeated).toBe(true);

    // Monotonic Pokedex discovery
    let dex = recordPokedexDiscovery({}, 25, 'recruited');
    dex = recordPokedexDiscovery(dex, 25, 'seen');
    expect(dex[25]).toBe('recruited');
  });
});
