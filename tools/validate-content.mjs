import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '..');

function readJson(relPath) {
  return JSON.parse(readFileSync(resolve(repoRoot, relPath), 'utf8'));
}

const manifest = readJson('content/catalog.manifest.json');
const moves = readJson('content/moves/moves.json');
const encounters = readJson('content/encounters/encounters.json');
const worlds = readJson('content/worlds/worlds.json');
const items = readJson('content/items/items.json');
const quests = readJson('content/quests/quests.json');
const dialoguesNpcs = readJson('content/dialogues/npcs-dialogues.json');
const achievements = readJson('content/achievements/achievements.json');
const balancing = readJson('content/balancing/balancing.json');
const vfxManifest = readJson('content/worlds/vfx-manifest.json');

const vfxIds = new Set((vfxManifest.categories ?? []).map((c) => c.id));
const issues = [];

function checkUnique(list, category) {
  const seen = new Set();
  for (const item of list) {
    if (!item.id) {
      issues.push(`[ERROR] ${category}: missing id`);
      continue;
    }
    if (seen.has(item.id)) {
      issues.push(`[ERROR] ${category}: duplicate id "${item.id}"`);
    }
    seen.add(item.id);
  }
  return seen;
}

if (!manifest.schemaVersion || manifest.schemaVersion < 1) {
  issues.push('[ERROR] manifest: invalid schemaVersion');
}

checkUnique(moves, 'moves');
const biomeIds = checkUnique(worlds.biomes, 'biomes');
const encounterIds = checkUnique(encounters, 'encounters');
const regionIds = checkUnique(worlds.regions, 'regions');
checkUnique(worlds.dungeons, 'dungeons');
const itemIds = checkUnique(items, 'items');
const questIds = checkUnique(quests, 'quests');
const dialogueIds = checkUnique(dialoguesNpcs.dialogues, 'dialogues');
checkUnique(dialoguesNpcs.npcs, 'npcs');
checkUnique(achievements, 'achievements');
checkUnique(balancing, 'balancing');

for (const move of moves) {
  if (!vfxIds.has(move.vfx)) {
    issues.push(`[ERROR] moves/${move.id}: unknown vfx "${move.vfx}"`);
  }
}

for (const table of encounters) {
  if (!biomeIds.has(table.biomeId)) {
    issues.push(`[ERROR] encounters/${table.id}: unknown biome "${table.biomeId}"`);
  }
}

for (const region of worlds.regions) {
  if (!biomeIds.has(region.biomeId)) {
    issues.push(`[ERROR] regions/${region.id}: unknown biome "${region.biomeId}"`);
  }
  if (!encounterIds.has(region.encounterTableId)) {
    issues.push(`[ERROR] regions/${region.id}: unknown encounterTable "${region.encounterTableId}"`);
  }
  for (const target of region.connectedRegionIds) {
    if (!regionIds.has(target)) {
      issues.push(`[ERROR] regions/${region.id}: unknown connectedRegion "${target}"`);
    }
  }
}

for (const dungeon of worlds.dungeons) {
  if (!regionIds.has(dungeon.entranceRegionId)) {
    issues.push(`[ERROR] dungeons/${dungeon.id}: unknown entranceRegion "${dungeon.entranceRegionId}"`);
  }
  if (!encounterIds.has(dungeon.encounterTableId)) {
    issues.push(`[ERROR] dungeons/${dungeon.id}: unknown encounterTable "${dungeon.encounterTableId}"`);
  }
}

for (const quest of quests) {
  if (!itemIds.has(quest.rewardItemId)) {
    issues.push(`[ERROR] quests/${quest.id}: unknown rewardItem "${quest.rewardItemId}"`);
  }
  if (quest.prerequisiteQuestId && !questIds.has(quest.prerequisiteQuestId)) {
    issues.push(`[ERROR] quests/${quest.id}: unknown prerequisite "${quest.prerequisiteQuestId}"`);
  }
}

for (const npc of dialoguesNpcs.npcs) {
  if (!regionIds.has(npc.regionId)) {
    issues.push(`[ERROR] npcs/${npc.id}: unknown region "${npc.regionId}"`);
  }
  if (!dialogueIds.has(npc.dialogueId)) {
    issues.push(`[ERROR] npcs/${npc.id}: unknown dialogue "${npc.dialogueId}"`);
  }
  for (const qId of npc.questIds) {
    if (!questIds.has(qId)) {
      issues.push(`[ERROR] npcs/${npc.id}: unknown quest "${qId}"`);
    }
  }
}

const summary = {
  contentVersion: manifest.contentVersion,
  moves: moves.length,
  biomes: worlds.biomes.length,
  encounters: encounters.length,
  regions: worlds.regions.length,
  dungeons: worlds.dungeons.length,
  items: items.length,
  quests: quests.length,
  dialogues: dialoguesNpcs.dialogues.length,
  npcs: dialoguesNpcs.npcs.length,
  achievements: achievements.length,
  balancingPresets: balancing.length,
  issuesCount: issues.length,
};

console.log('[content:validate]', JSON.stringify(summary));
if (issues.length > 0) {
  for (const issue of issues) {
    console.error(issue);
  }
  process.exit(1);
}
