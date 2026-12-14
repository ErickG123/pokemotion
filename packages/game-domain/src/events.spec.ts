import { describe, expect, it } from 'vitest';
import { GameplayEventBus, generateDungeonFloor } from './events';

describe('GameplayEventBus & generateDungeonFloor', () => {
  it('delivers gameplay events synchronously without recursive re-entry', () => {
    const bus = new GameplayEventBus();
    const seen: string[] = [];
    bus.subscribe((ev) => {
      seen.push(ev.type);
      bus.emit({ type: 'QuestCompleted', timestampMs: 2 });
    });
    bus.emit({ type: 'PokemonDefeated', targetId: '0010', timestampMs: 1 });
    expect(seen).toEqual(['PokemonDefeated']);
  });

  it('generates deterministic connected dungeon floors across multiple seeds', () => {
    const floorA = generateDungeonFloor(9001, 1, 4, 7);
    const floorB = generateDungeonFloor(9001, 1, 4, 7);
    const floor2 = generateDungeonFloor(9001, 2, 4, 7);

    expect(floorA).toEqual(floorB);
    expect(floorA.rooms.length).toBeGreaterThanOrEqual(4);
    expect(floorA.corridors.length).toBe(floorA.rooms.length - 1);
    expect(floor2.seed).not.toBe(floorA.seed);
  });
});
