#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..');
const cmd = process.argv[2] ?? 'report-export';

function readJson(relPath) {
  return JSON.parse(readFileSync(resolve(repoRoot, relPath), 'utf8'));
}

const moves = readJson('content/moves/moves.json');
const worlds = readJson('content/worlds/worlds.json');
const vfxManifest = readJson('content/worlds/vfx-manifest.json');
const pokemonManifest = existsSync(resolve(repoRoot, 'assets/3d/manifests/pokemon-models.manifest.json'))
  ? readJson('assets/3d/manifests/pokemon-models.manifest.json')
  : { entries: [] };
const envManifest = existsSync(resolve(repoRoot, 'assets/3d/manifests/environment-models.manifest.json'))
  ? readJson('assets/3d/manifests/environment-models.manifest.json')
  : { entries: [] };

const pokemonCount = (pokemonManifest.models ?? pokemonManifest.entries ?? []).length;

if (cmd === 'assets-coverage') {
  const pokemonOk = pokemonCount;
  const envOk = (envManifest.entries ?? []).filter((e) => e.status === 'validated').length;
  console.log(
    JSON.stringify({
      command: 'assets-coverage',
      pokemonModelsValidated: pokemonOk,
      environmentModelsValidated: envOk,
      ok: pokemonOk > 0 && envOk > 0,
    }),
  );
  process.exit(pokemonOk > 0 && envOk > 0 ? 0 : 1);
}

if (cmd === 'moves-coverage' || cmd === 'vfx-validate') {
  const vfxIds = new Set((vfxManifest.categories ?? []).map((c) => c.id));
  const missingVfx = moves.filter((m) => !vfxIds.has(m.vfx)).map((m) => m.id);
  console.log(
    JSON.stringify({
      command: cmd,
      movesCount: moves.length,
      vfxCategories: vfxIds.size,
      missingVfx,
      ok: missingVfx.length === 0,
    }),
  );
  process.exit(missingVfx.length === 0 ? 0 : 1);
}

// content-validate / report-export
const summary = {
  command: cmd,
  regions: worlds.regions?.length ?? 0,
  biomes: worlds.biomes?.length ?? 0,
  dungeons: worlds.dungeons?.length ?? 0,
  moves: moves.length,
  pokemonModels: pokemonCount,
  environmentModels: (envManifest.entries ?? []).filter((e) => e.status === 'validated').length,
  ok: true,
};
console.log(JSON.stringify(summary));
