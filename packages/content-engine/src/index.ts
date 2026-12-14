export interface LocalizedText {
  readonly ptBr: string;
  readonly en: string;
}

export interface ContentCatalogManifest {
  readonly schemaVersion: number;
  readonly contentVersion: string;
  readonly categories: readonly string[];
}

export type MoveAttackStrategy =
  'melee' | 'dash' | 'projectile' | 'area' | 'directional-hitbox' | 'status';

export interface ContentMoveDefinition {
  readonly schemaVersion: number;
  readonly id: string;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly type: string;
  readonly category: 'physical' | 'special' | 'status';
  readonly power: number;
  readonly accuracy: number;
  readonly rangeTiles: number;
  readonly cooldownMs: number;
  readonly windupMs: number;
  readonly recoveryMs: number;
  readonly strategy: MoveAttackStrategy;
  readonly animation: string;
  readonly vfx: string;
  readonly statusEffect?: string;
}

export interface ContentBiomeDefinition {
  readonly schemaVersion: number;
  readonly id: string;
  readonly name: LocalizedText;
  readonly palette: readonly string[];
  readonly walkableTiles: readonly string[];
  readonly ambientEffect: string;
}

export interface ContentEncounterEntry {
  readonly speciesNationalId: number;
  readonly pmdId: string;
  readonly weight: number;
  readonly minLevel: number;
  readonly maxLevel: number;
  readonly behavior: 'peaceful' | 'curious' | 'cautious' | 'territorial' | 'aggressive';
}

export interface ContentEncounterTable {
  readonly schemaVersion: number;
  readonly id: string;
  readonly biomeId: string;
  readonly maxActive: number;
  readonly respawnSec: number;
  readonly entries: readonly ContentEncounterEntry[];
}

export interface ContentWorldRegion {
  readonly schemaVersion: number;
  readonly id: string;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly biomeId: string;
  readonly tilesWidth: number;
  readonly tilesHeight: number;
  readonly seed: number;
  readonly connectedRegionIds: readonly string[];
  readonly encounterTableId: string;
  readonly safeZone: boolean;
}

export interface ContentDungeonDefinition {
  readonly schemaVersion: number;
  readonly id: string;
  readonly name: LocalizedText;
  readonly entranceRegionId: string;
  readonly floors: number;
  readonly baseSeed: number;
  readonly minRoomsPerFloor: number;
  readonly maxRoomsPerFloor: number;
  readonly encounterTableId: string;
}

export interface ContentItemDefinition {
  readonly schemaVersion: number;
  readonly id: string;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly category: 'berry' | 'consumable' | 'material' | 'evolution' | 'key';
  readonly maxStack: number;
  readonly healHp: number;
  readonly curesStatus?: string;
}

export interface ContentQuestObjective {
  readonly id: string;
  readonly type:
    | 'calibrate'
    | 'move'
    | 'basic-attack'
    | 'special-move'
    | 'explore-region'
    | 'defeat-pokemon'
    | 'collect-item'
    | 'dungeon-floor'
    | 'interact-npc';
  readonly targetCount: number;
  readonly targetId?: string;
}

export interface ContentQuestDefinition {
  readonly schemaVersion: number;
  readonly id: string;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly category: 'tutorial' | 'exploration' | 'combat' | 'collection' | 'dungeon';
  readonly objectives: readonly ContentQuestObjective[];
  readonly rewardXp: number;
  readonly rewardItemId: string;
  readonly rewardItemQty: number;
  readonly prerequisiteQuestId?: string;
}

export interface ContentDialogueDefinition {
  readonly schemaVersion: number;
  readonly id: string;
  readonly lines: readonly LocalizedText[];
}

export interface ContentNpcDefinition {
  readonly schemaVersion: number;
  readonly id: string;
  readonly speciesNationalId: number;
  readonly pmdId: string;
  readonly name: LocalizedText;
  readonly regionId: string;
  readonly tileX: number;
  readonly tileY: number;
  readonly dialogueId: string;
  readonly questIds: readonly string[];
}

export interface ContentAchievementDefinition {
  readonly schemaVersion: number;
  readonly id: string;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly category:
    'exploration' | 'combat' | 'vision' | 'collection' | 'quests' | 'progression' | 'dungeon';
  readonly eventType: string;
  readonly targetCount: number;
}

export interface ContentBalancingPreset {
  readonly id: 'assisted' | 'normal' | 'challenging';
  readonly name: LocalizedText;
  readonly enemyHpMultiplier: number;
  readonly enemyDamageMultiplier: number;
  readonly xpMultiplier: number;
}

export interface ContentBundle {
  readonly manifest: ContentCatalogManifest;
  readonly moves: readonly ContentMoveDefinition[];
  readonly biomes: readonly ContentBiomeDefinition[];
  readonly encounters: readonly ContentEncounterTable[];
  readonly regions: readonly ContentWorldRegion[];
  readonly dungeons: readonly ContentDungeonDefinition[];
  readonly items: readonly ContentItemDefinition[];
  readonly quests: readonly ContentQuestDefinition[];
  readonly dialogues: readonly ContentDialogueDefinition[];
  readonly npcs: readonly ContentNpcDefinition[];
  readonly achievements: readonly ContentAchievementDefinition[];
  readonly balancing: readonly ContentBalancingPreset[];
}

export interface ContentValidationIssue {
  readonly severity: 'error' | 'warning';
  readonly category: string;
  readonly id: string;
  readonly message: string;
}

export interface ContentCoverageSummary {
  readonly moves: number;
  readonly biomes: number;
  readonly encounters: number;
  readonly regions: number;
  readonly dungeons: number;
  readonly items: number;
  readonly quests: number;
  readonly npcs: number;
  readonly dialogues: number;
  readonly achievements: number;
  readonly balancingPresets: number;
}

export interface ContentValidationResult {
  readonly valid: boolean;
  readonly issues: readonly ContentValidationIssue[];
  readonly coverage: ContentCoverageSummary;
}

function collectDuplicateIds(
  items: readonly { readonly id: string }[],
  category: string,
  issues: ContentValidationIssue[],
): Set<string> {
  const seen = new Set<string>();
  for (const item of items) {
    if (!item.id) {
      issues.push({
        severity: 'error',
        category,
        id: '<empty>',
        message: `${category} entry is missing an id`,
      });
      continue;
    }
    if (seen.has(item.id)) {
      issues.push({
        severity: 'error',
        category,
        id: item.id,
        message: `Duplicate ${category} id "${item.id}"`,
      });
    }
    seen.add(item.id);
  }
  return seen;
}

export function validateContentBundle(
  bundle: ContentBundle,
  availableVfxIds?: ReadonlySet<string>,
): ContentValidationResult {
  const issues: ContentValidationIssue[] = [];

  if (bundle.manifest.schemaVersion < 1) {
    issues.push({
      severity: 'error',
      category: 'manifest',
      id: 'catalog.manifest.json',
      message: 'manifest.schemaVersion must be >= 1',
    });
  }

  collectDuplicateIds(bundle.moves, 'moves', issues);
  const biomeIds = collectDuplicateIds(bundle.biomes, 'biomes', issues);
  const encounterIds = collectDuplicateIds(bundle.encounters, 'encounters', issues);
  const regionIds = collectDuplicateIds(bundle.regions, 'regions', issues);
  collectDuplicateIds(bundle.dungeons, 'dungeons', issues);
  const itemIds = collectDuplicateIds(bundle.items, 'items', issues);
  const questIds = collectDuplicateIds(bundle.quests, 'quests', issues);
  const dialogueIds = collectDuplicateIds(bundle.dialogues, 'dialogues', issues);
  collectDuplicateIds(bundle.npcs, 'npcs', issues);
  collectDuplicateIds(bundle.achievements, 'achievements', issues);
  collectDuplicateIds(bundle.balancing, 'balancing', issues);

  for (const move of bundle.moves) {
    if (availableVfxIds && !availableVfxIds.has(move.vfx)) {
      issues.push({
        severity: 'error',
        category: 'moves',
        id: move.id,
        message: `Move "${move.id}" references unknown VFX "${move.vfx}"`,
      });
    }
  }

  for (const table of bundle.encounters) {
    if (!biomeIds.has(table.biomeId)) {
      issues.push({
        severity: 'error',
        category: 'encounters',
        id: table.id,
        message: `Encounter table "${table.id}" references unknown biome "${table.biomeId}"`,
      });
    }
  }

  for (const region of bundle.regions) {
    if (!biomeIds.has(region.biomeId)) {
      issues.push({
        severity: 'error',
        category: 'regions',
        id: region.id,
        message: `Region "${region.id}" references unknown biome "${region.biomeId}"`,
      });
    }
    if (!encounterIds.has(region.encounterTableId)) {
      issues.push({
        severity: 'error',
        category: 'regions',
        id: region.id,
        message: `Region "${region.id}" references unknown encounterTable "${region.encounterTableId}"`,
      });
    }
    for (const target of region.connectedRegionIds) {
      if (!regionIds.has(target)) {
        issues.push({
          severity: 'error',
          category: 'regions',
          id: region.id,
          message: `Region "${region.id}" connects to unknown region "${target}"`,
        });
      }
    }
  }

  for (const dungeon of bundle.dungeons) {
    if (!regionIds.has(dungeon.entranceRegionId)) {
      issues.push({
        severity: 'error',
        category: 'dungeons',
        id: dungeon.id,
        message: `Dungeon "${dungeon.id}" references unknown entrance region "${dungeon.entranceRegionId}"`,
      });
    }
    if (!encounterIds.has(dungeon.encounterTableId)) {
      issues.push({
        severity: 'error',
        category: 'dungeons',
        id: dungeon.id,
        message: `Dungeon "${dungeon.id}" references unknown encounterTable "${dungeon.encounterTableId}"`,
      });
    }
  }

  for (const quest of bundle.quests) {
    if (!itemIds.has(quest.rewardItemId)) {
      issues.push({
        severity: 'error',
        category: 'quests',
        id: quest.id,
        message: `Quest "${quest.id}" references unknown reward item "${quest.rewardItemId}"`,
      });
    }
    if (quest.prerequisiteQuestId && !questIds.has(quest.prerequisiteQuestId)) {
      issues.push({
        severity: 'error',
        category: 'quests',
        id: quest.id,
        message: `Quest "${quest.id}" references unknown prerequisite "${quest.prerequisiteQuestId}"`,
      });
    }
  }

  for (const npc of bundle.npcs) {
    if (!regionIds.has(npc.regionId)) {
      issues.push({
        severity: 'error',
        category: 'npcs',
        id: npc.id,
        message: `NPC "${npc.id}" references unknown region "${npc.regionId}"`,
      });
    }
    if (!dialogueIds.has(npc.dialogueId)) {
      issues.push({
        severity: 'error',
        category: 'npcs',
        id: npc.id,
        message: `NPC "${npc.id}" references unknown dialogue "${npc.dialogueId}"`,
      });
    }
    for (const qId of npc.questIds) {
      if (!questIds.has(qId)) {
        issues.push({
          severity: 'error',
          category: 'npcs',
          id: npc.id,
          message: `NPC "${npc.id}" references unknown quest "${qId}"`,
        });
      }
    }
  }

  return {
    valid: issues.every((issue) => issue.severity !== 'error'),
    issues,
    coverage: {
      moves: bundle.moves.length,
      biomes: bundle.biomes.length,
      encounters: bundle.encounters.length,
      regions: bundle.regions.length,
      dungeons: bundle.dungeons.length,
      items: bundle.items.length,
      quests: bundle.quests.length,
      npcs: bundle.npcs.length,
      dialogues: bundle.dialogues.length,
      achievements: bundle.achievements.length,
      balancingPresets: bundle.balancing.length,
    },
  };
}

export * from './world-studio';

export * from './adventure-validation';
