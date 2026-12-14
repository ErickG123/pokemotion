import { describe, expect, it } from 'vitest';
import { type ContentBundle, validateContentBundle } from './index';

function createMinimalValidBundle(): ContentBundle {
  return {
    manifest: { schemaVersion: 1, contentVersion: '1.0.0', categories: ['moves', 'worlds'] },
    moves: [
      {
        schemaVersion: 1,
        id: 'tackle',
        name: { ptBr: 'Investida', en: 'Tackle' },
        description: { ptBr: 'Ataque físico direto.', en: 'Direct physical strike.' },
        type: 'normal',
        category: 'physical',
        power: 35,
        accuracy: 100,
        rangeTiles: 1.5,
        cooldownMs: 600,
        windupMs: 120,
        recoveryMs: 180,
        strategy: 'melee',
        animation: 'Attack',
        vfx: 'physical_impact',
      },
    ],
    biomes: [
      {
        schemaVersion: 1,
        id: 'forest',
        name: { ptBr: 'Floresta', en: 'Forest' },
        palette: ['#2e5b36', '#4a7c44'],
        walkableTiles: ['grass', 'path'],
        ambientEffect: 'leaves',
      },
    ],
    encounters: [
      {
        schemaVersion: 1,
        id: 'forest-standard',
        biomeId: 'forest',
        maxActive: 6,
        respawnSec: 20,
        entries: [
          {
            speciesNationalId: 10,
            pmdId: '0010',
            weight: 40,
            minLevel: 2,
            maxLevel: 5,
            behavior: 'peaceful',
          },
        ],
      },
    ],
    regions: [
      {
        schemaVersion: 1,
        id: 'floresta-verdejante',
        name: { ptBr: 'Floresta Verdejante', en: 'Verdant Forest' },
        description: { ptBr: 'Área inicial.', en: 'Starting forest.' },
        biomeId: 'forest',
        tilesWidth: 40,
        tilesHeight: 30,
        seed: 101,
        connectedRegionIds: [],
        encounterTableId: 'forest-standard',
        safeZone: false,
      },
    ],
    dungeons: [
      {
        schemaVersion: 1,
        id: 'moss-cavern',
        name: { ptBr: 'Caverna Musgosa', en: 'Moss Cavern' },
        entranceRegionId: 'floresta-verdejante',
        floors: 3,
        baseSeed: 404,
        minRoomsPerFloor: 4,
        maxRoomsPerFloor: 7,
        encounterTableId: 'forest-standard',
      },
    ],
    items: [
      {
        schemaVersion: 1,
        id: 'oran-berry',
        name: { ptBr: 'Oran Berry', en: 'Oran Berry' },
        description: { ptBr: 'Recupera 25 HP.', en: 'Restores 25 HP.' },
        category: 'berry',
        maxStack: 20,
        healHp: 25,
      },
    ],
    quests: [
      {
        schemaVersion: 1,
        id: 'first-steps',
        name: { ptBr: 'Primeiros Passos', en: 'First Steps' },
        description: { ptBr: 'Explore a floresta.', en: 'Explore the forest.' },
        category: 'tutorial',
        objectives: [{ id: 'move', type: 'move', targetCount: 1 }],
        rewardXp: 50,
        rewardItemId: 'oran-berry',
        rewardItemQty: 2,
      },
    ],
    dialogues: [
      {
        schemaVersion: 1,
        id: 'guide-intro',
        lines: [{ ptBr: 'Bem-vindo!', en: 'Welcome!' }],
      },
    ],
    npcs: [
      {
        schemaVersion: 1,
        id: 'npc-guide',
        speciesNationalId: 25,
        pmdId: '0025',
        name: { ptBr: 'Guia', en: 'Guide' },
        regionId: 'floresta-verdejante',
        tileX: 10,
        tileY: 10,
        dialogueId: 'guide-intro',
        questIds: ['first-steps'],
      },
    ],
    achievements: [
      {
        schemaVersion: 1,
        id: 'first-encounter',
        name: { ptBr: 'Primeiro Encontro', en: 'First Encounter' },
        description: { ptBr: 'Encontre um Pokémon.', en: 'Encounter a Pokémon.' },
        category: 'exploration',
        eventType: 'PokemonEncountered',
        targetCount: 1,
      },
    ],
    balancing: [
      {
        id: 'normal',
        name: { ptBr: 'Normal', en: 'Normal' },
        enemyHpMultiplier: 1,
        enemyDamageMultiplier: 1,
        xpMultiplier: 1,
      },
    ],
  };
}

describe('validateContentBundle', () => {
  it('validates a consistent content bundle with VFX cross-checks', () => {
    const result = validateContentBundle(createMinimalValidBundle(), new Set(['physical_impact']));
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
    expect(result.coverage.quests).toBe(1);
  });

  it('flags broken cross-references such as missing reward item or unknown VFX', () => {
    const base = createMinimalValidBundle();
    const broken: ContentBundle = {
      ...base,
      quests: [{ ...base.quests[0]!, rewardItemId: 'missing-berry' }],
    };
    const result = validateContentBundle(broken, new Set(['other_vfx']));
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThanOrEqual(2);
  });
});
