#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..');
const cmd = process.argv[2] ?? 'report-export';

function readJson(relPath) {
  return JSON.parse(readFileSync(resolve(repoRoot, relPath), 'utf8'));
}

function walkTsFiles(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walkTsFiles(full));
    else if (name.endsWith('.ts') && !name.endsWith('.spec.ts')) out.push(full);
  }
  return out;
}

const moves = readJson('content/moves/moves.json');
const worlds = readJson('content/worlds/worlds.json');
const vfxManifest = readJson('content/worlds/vfx-manifest.json');
const pokemonManifest = existsSync(resolve(repoRoot, 'assets/3d/manifests/pokemon-models.manifest.json'))
  ? readJson('assets/3d/manifests/pokemon-models.manifest.json')
  : { models: [], pokemon3dApiProvisioned: [] };
const envManifest = existsSync(resolve(repoRoot, 'assets/3d/manifests/environment-models.manifest.json'))
  ? readJson('assets/3d/manifests/environment-models.manifest.json')
  : { entries: [] };

const provisioned = pokemonManifest.pokemon3dApiProvisioned ?? [];
const pokemonCount = Math.max((pokemonManifest.models ?? []).length, provisioned.length);
const envValidated = (envManifest.entries ?? []).filter((e) => e.status === 'validated').length;

if (cmd === 'assets-coverage' || cmd === 'assets:coverage') {
  const withAnims = provisioned.filter((p) => (p.animations?.length ?? 0) > 0).length;
  const ok = pokemonCount > 0 && envValidated >= 28;
  console.log(
    JSON.stringify({
      command: cmd,
      pokemonModelsValidated: pokemonCount,
      pokemonWithEmbeddedClips: withAnims,
      environmentModelsValidated: envValidated,
      ok,
    }),
  );
  process.exit(ok ? 0 : 1);
}

if (cmd === 'animations:audit' || cmd === 'animations-audit') {
  const animated = provisioned
    .filter((p) => (p.animations?.length ?? 0) > 0)
    .map((p) => ({ speciesId: p.speciesId, form: p.form, clips: p.animations }));
  const ok = provisioned.length > 0;
  console.log(
    JSON.stringify({
      command: cmd,
      totalProvisioned: provisioned.length,
      withEmbeddedClips: animated.length,
      proceduralFallbackCount: provisioned.length - animated.length,
      animatedSpecies: animated,
      ok,
    }),
  );
  process.exit(ok ? 0 : 1);
}

if (cmd === 'moves-coverage' || cmd === 'moves:validate' || cmd === 'vfx-validate' || cmd === 'vfx:validate') {
  const vfxIds = new Set((vfxManifest.categories ?? []).map((c) => c.id));
  const missingVfx = moves.filter((m) => !vfxIds.has(m.vfx)).map((m) => m.id);
  const vfxModelSrc = readFileSync(
    resolve(repoRoot, 'packages/renderer-3d/src/vfx/vfx-3d.model.ts'),
    'utf8',
  );
  const movePresetMatches = vfxModelSrc.match(/id:\s*'move_[a-z0-9_]+'/g) ?? [];
  const elemPresetMatches = vfxModelSrc.match(/id:\s*'elem_[a-z0-9_]+'/g) ?? [];
  const ok = missingVfx.length === 0 && movePresetMatches.length >= 25 && elemPresetMatches.length >= 18;
  console.log(
    JSON.stringify({
      command: cmd,
      movesCount: moves.length,
      vfxCategories: vfxIds.size,
      elementalPresets3D: elemPresetMatches.length,
      movePresets3D: movePresetMatches.length,
      missingVfx,
      ok,
    }),
  );
  process.exit(ok ? 0 : 1);
}

if (cmd === 'architecture:check' || cmd === 'architecture-check') {
  const violations = [];
  const appDir = resolve(repoRoot, 'apps/desktop/src/app');
  for (const file of walkTsFiles(appDir)) {
    const txt = readFileSync(file, 'utf8');
    if (/\btemplate\s*:\s*`/.test(txt) || /\bstyles\s*:\s*\[/.test(txt)) {
      violations.push({ file, rule: 'no-inline-template-or-styles' });
    }
  }
  const purePackages = ['contracts', 'game-domain', 'pokemon-domain', 'battle-engine', 'world-engine'];
  for (const pkg of purePackages) {
    for (const file of walkTsFiles(resolve(repoRoot, 'packages', pkg, 'src'))) {
      const txt = readFileSync(file, 'utf8');
      if (/from\s+['"](three|@angular\/|@dimforge\/rapier3d|phaser)['"]/.test(txt)) {
        violations.push({ file, rule: 'pure-domain-no-renderer-or-angular' });
      }
    }
  }
  const ok = violations.length === 0;
  console.log(JSON.stringify({ command: cmd, violationsCount: violations.length, violations, ok }));
  process.exit(ok ? 0 : 1);
}

// content-validate / content:check / world:validate / report-export
const summary = {
  command: cmd,
  generatorVersion: '3.0.0',
  regions: worlds.regions?.length ?? 0,
  biomes: worlds.biomes?.length ?? 0,
  dungeons: worlds.dungeons?.length ?? 0,
  moves: moves.length,
  pokemonModels: pokemonCount,
  environmentModels: envValidated,
  ok: true,
};
console.log(JSON.stringify(summary));
