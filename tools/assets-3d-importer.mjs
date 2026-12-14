#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..');
const outBase = resolve(repoRoot, 'assets/3d/pokemon');
const manifestPath = resolve(repoRoot, 'assets/3d/manifests/pokemon-models.manifest.json');
const RAW_BASE = 'https://raw.githubusercontent.com/Pokemon-3D-api/assets/main/models/opt';

const PRESET_STARTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 25, 26, 133, 134, 135, 136, 196, 197, 470, 471, 700];
const PRESET_WILDS = [
  10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 27, 29, 32, 41, 43, 44, 46, 47, 50, 52, 54, 60, 69, 74, 92,
];

const args = process.argv.slice(2);
const argVal = (prefix) => args.find((a) => a.startsWith(prefix))?.slice(prefix.length) ?? null;

const speciesArg = argVal('--species=');
const presetArg = argVal('--preset=') ?? 'starters-and-wilds';
const formsArg = argVal('--forms=') ?? 'regular';
const forms = formsArg.split(',').map((f) => f.trim()).filter(Boolean);

let speciesIds = [];
if (speciesArg) {
  speciesIds = speciesArg.split(',').map((n) => Number(n.trim())).filter((n) => Number.isFinite(n) && n > 0);
} else if (presetArg === 'starters') {
  speciesIds = PRESET_STARTERS;
} else {
  speciesIds = Array.from(new Set([...PRESET_STARTERS, ...PRESET_WILDS]));
}

function parseGlbMetadata(buf) {
  if (buf.length < 20 || buf.subarray(0, 4).toString('ascii') !== 'glTF') {
    throw new Error('Invalid GLB header');
  }
  const chunkLen = buf.readUInt32LE(12);
  const chunkType = buf.subarray(16, 20).toString('ascii');
  if (chunkType !== 'JSON') {
    throw new Error('Missing JSON chunk in GLB');
  }
  const json = JSON.parse(buf.subarray(20, 20 + chunkLen).toString('utf8'));
  const animations = Array.isArray(json.animations)
    ? json.animations.map((a, idx) => a.name || `clip_${idx}`)
    : [];
  const meshes = Array.isArray(json.meshes) ? json.meshes.length : 0;
  const skins = Array.isArray(json.skins) ? json.skins.length : 0;
  const materials = Array.isArray(json.materials) ? json.materials.length : 0;
  const nodes = Array.isArray(json.nodes) ? json.nodes.length : 0;
  const boneNames = Array.isArray(json.nodes)
    ? json.nodes.map((n) => n.name).filter((name) => typeof name === 'string' && name.length > 0).slice(0, 24)
    : [];
  return { animations, meshes, skins, materials, nodes, boneNames };
}

async function provisionOne(id, form) {
  const dir = resolve(outBase, form);
  mkdirSync(dir, { recursive: true });
  const filePath = resolve(dir, `${id}.glb`);
  let buf;
  let downloaded = false;

  if (existsSync(filePath)) {
    buf = readFileSync(filePath);
  } else {
    const url = `${RAW_BASE}/${form}/${id}.glb`;
    const res = await fetch(url, { signal: AbortSignal.timeout(25000) });
    if (!res.ok) {
      return { id, form, ok: false, status: res.status };
    }
    buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(filePath, buf);
    downloaded = true;
  }

  const meta = parseGlbMetadata(buf);
  const sha256 = createHash('sha256').update(buf).digest('hex').slice(0, 16);
  return {
    id,
    form,
    ok: true,
    downloaded,
    bytes: buf.length,
    sha256,
    localPath: `assets/3d/pokemon/${form}/${id}.glb`,
    runtimeUrl: `/assets/3d/pokemon/${form}/${id}.glb`,
    ...meta,
  };
}

const queue = [];
for (const form of forms) {
  for (const id of speciesIds) {
    queue.push({ id, form });
  }
}

const results = [];
const CONCURRENCY = 4;
for (let i = 0; i < queue.length; i += CONCURRENCY) {
  const batch = queue.slice(i, i + CONCURRENCY);
  const batchRes = await Promise.all(batch.map((item) => provisionOne(item.id, item.form)));
  results.push(...batchRes);
}

const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : { schemaVersion: 1, models: [] };
const okResults = results.filter((r) => r.ok);
const failedResults = results.filter((r) => !r.ok);

manifest.pokemon3dApiProvisioned = okResults.map((r) => ({
  speciesId: r.id,
  pmdId: String(r.id).padStart(4, '0'),
  form: r.form,
  runtimeUrl: r.runtimeUrl,
  bytes: r.bytes,
  sha256: r.sha256,
  animations: r.animations,
  meshes: r.meshes,
  skins: r.skins,
  materials: r.materials,
  nodes: r.nodes,
  boneNames: r.boneNames,
  sourceId: 'pokemon-3d-api-assets',
  status: r.animations.length > 0 ? 'AnimationReady' : 'ModelAvailable',
}));
manifest.unavailable = failedResults;

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(
  JSON.stringify({
    requested: queue.length,
    provisioned: okResults.length,
    downloadedNow: okResults.filter((r) => r.downloaded).length,
    unavailable: failedResults.length,
    withAnimations: okResults.filter((r) => r.animations.length > 0).length,
  }),
);
