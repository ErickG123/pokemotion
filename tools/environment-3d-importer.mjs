#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..');
const outDir = resolve(repoRoot, 'assets/3d/environment/kaykit');
const manifestPath = resolve(repoRoot, 'assets/3d/manifests/environment-models.manifest.json');

const HEX_BASE =
  'https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0/main/addons/kaykit_medieval_hexagon_pack/Assets/gltf';
const DUNGEON_BASE =
  'https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0/main/addons/kaykit_dungeon_remastered/Assets/gltf';

const ASSETS = [
  // Shared textures for KayKit Medieval Hexagon GLTFs
  {
    id: 'hex_texture',
    category: 'texture',
    source: 'KayKit-Medieval-Hexagon-Pack-1.0',
    license: 'CC0-1.0',
    url: `${HEX_BASE}/decoration/nature/hexagons_medieval.png`,
    localRel: 'nature/hexagons_medieval.png',
    targetHeight: 0,
    extraFiles: [],
  },
  // Trees
  {
    id: 'tree_single_a',
    category: 'tree',
    source: 'KayKit-Medieval-Hexagon-Pack-1.0',
    license: 'CC0-1.0',
    url: `${HEX_BASE}/decoration/nature/tree_single_A.gltf`,
    localRel: 'nature/tree_single_A.gltf',
    targetHeight: 2.35,
    extraFiles: [
      {
        url: `${HEX_BASE}/decoration/nature/tree_single_A.bin`,
        localRel: 'nature/tree_single_A.bin',
      },
    ],
  },
  {
    id: 'tree_single_b',
    category: 'tree',
    source: 'KayKit-Medieval-Hexagon-Pack-1.0',
    license: 'CC0-1.0',
    url: `${HEX_BASE}/decoration/nature/tree_single_B.gltf`,
    localRel: 'nature/tree_single_B.gltf',
    targetHeight: 2.15,
    extraFiles: [
      {
        url: `${HEX_BASE}/decoration/nature/tree_single_B.bin`,
        localRel: 'nature/tree_single_B.bin',
      },
    ],
  },
  {
    id: 'trees_small',
    category: 'bush',
    source: 'KayKit-Medieval-Hexagon-Pack-1.0',
    license: 'CC0-1.0',
    url: `${HEX_BASE}/decoration/nature/trees_A_small.gltf`,
    localRel: 'nature/trees_A_small.gltf',
    targetHeight: 0.72,
    extraFiles: [
      {
        url: `${HEX_BASE}/decoration/nature/trees_A_small.bin`,
        localRel: 'nature/trees_A_small.bin',
      },
    ],
  },
  // Rocks
  {
    id: 'rock_single_a',
    category: 'rock',
    source: 'KayKit-Medieval-Hexagon-Pack-1.0',
    license: 'CC0-1.0',
    url: `${HEX_BASE}/decoration/nature/rock_single_A.gltf`,
    localRel: 'nature/rock_single_A.gltf',
    targetHeight: 0.92,
    extraFiles: [
      {
        url: `${HEX_BASE}/decoration/nature/rock_single_A.bin`,
        localRel: 'nature/rock_single_A.bin',
      },
    ],
  },
  {
    id: 'rock_single_b',
    category: 'rock',
    source: 'KayKit-Medieval-Hexagon-Pack-1.0',
    license: 'CC0-1.0',
    url: `${HEX_BASE}/decoration/nature/rock_single_B.gltf`,
    localRel: 'nature/rock_single_B.gltf',
    targetHeight: 0.85,
    extraFiles: [
      {
        url: `${HEX_BASE}/decoration/nature/rock_single_B.bin`,
        localRel: 'nature/rock_single_B.bin',
      },
    ],
  },
  // Village Houses & Bridge
  {
    id: 'house_a',
    category: 'house',
    source: 'KayKit-Medieval-Hexagon-Pack-1.0',
    license: 'CC0-1.0',
    url: `${HEX_BASE}/buildings/green/building_home_A_green.gltf`,
    localRel: 'buildings/green/building_home_A_green.gltf',
    targetHeight: 1.65,
    extraFiles: [
      {
        url: `${HEX_BASE}/buildings/green/building_home_A_green.bin`,
        localRel: 'buildings/green/building_home_A_green.bin',
      },
      {
        url: `${HEX_BASE}/buildings/green/hexagons_medieval.png`,
        localRel: 'buildings/green/hexagons_medieval.png',
      },
    ],
  },
  {
    id: 'bridge_a',
    category: 'bridge',
    source: 'KayKit-Medieval-Hexagon-Pack-1.0',
    license: 'CC0-1.0',
    url: `${HEX_BASE}/buildings/neutral/building_bridge_A.gltf`,
    localRel: 'buildings/neutral/building_bridge_A.gltf',
    targetHeight: 0.45,
    extraFiles: [
      {
        url: `${HEX_BASE}/buildings/neutral/building_bridge_A.bin`,
        localRel: 'buildings/neutral/building_bridge_A.bin',
      },
      {
        url: `${HEX_BASE}/buildings/neutral/hexagons_medieval.png`,
        localRel: 'buildings/neutral/hexagons_medieval.png',
      },
    ],
  },
  // Dungeon Remastered GLBs (self-contained binary GLBs)
  {
    id: 'chest',
    category: 'chest',
    source: 'KayKit-Dungeon-Remastered-1.0',
    license: 'CC0-1.0',
    url: `${DUNGEON_BASE}/chest.glb`,
    localRel: 'dungeon/chest.glb',
    targetHeight: 0.62,
    extraFiles: [],
  },
  {
    id: 'chest_gold',
    category: 'chest_gold',
    source: 'KayKit-Dungeon-Remastered-1.0',
    license: 'CC0-1.0',
    url: `${DUNGEON_BASE}/chest_gold.glb`,
    localRel: 'dungeon/chest_gold.glb',
    targetHeight: 0.65,
    extraFiles: [],
  },
  {
    id: 'barrel_large',
    category: 'barrel',
    source: 'KayKit-Dungeon-Remastered-1.0',
    license: 'CC0-1.0',
    url: `${DUNGEON_BASE}/barrel_large.gltf.glb`,
    localRel: 'dungeon/barrel_large.glb',
    targetHeight: 0.78,
    extraFiles: [],
  },
  {
    id: 'crates_stacked',
    category: 'crate',
    source: 'KayKit-Dungeon-Remastered-1.0',
    license: 'CC0-1.0',
    url: `${DUNGEON_BASE}/crates_stacked.gltf.glb`,
    localRel: 'dungeon/crates_stacked.glb',
    targetHeight: 0.85,
    extraFiles: [],
  },
  {
    id: 'pillar',
    category: 'pillar',
    source: 'KayKit-Dungeon-Remastered-1.0',
    license: 'CC0-1.0',
    url: `${DUNGEON_BASE}/pillar.gltf.glb`,
    localRel: 'dungeon/pillar.glb',
    targetHeight: 2.1,
    extraFiles: [],
  },
  {
    id: 'torch_lit',
    category: 'torch',
    source: 'KayKit-Dungeon-Remastered-1.0',
    license: 'CC0-1.0',
    url: `${DUNGEON_BASE}/torch_lit.gltf.glb`,
    localRel: 'dungeon/torch_lit.glb',
    targetHeight: 1.15,
    extraFiles: [],
  },
  {
    id: 'rubble_large',
    category: 'rubble',
    source: 'KayKit-Dungeon-Remastered-1.0',
    license: 'CC0-1.0',
    url: `${DUNGEON_BASE}/rubble_large.gltf.glb`,
    localRel: 'dungeon/rubble_large.glb',
    targetHeight: 0.72,
    extraFiles: [],
  },
];

async function ensureFile(url, destPath) {
  mkdirSync(dirname(destPath), { recursive: true });
  if (existsSync(destPath)) {
    return { buf: readFileSync(destPath), downloaded: false };
  }
  const res = await fetch(url, { signal: AbortSignal.timeout(25000) });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 16) {
    throw new Error(`File too small (${buf.length} bytes): ${url}`);
  }
  writeFileSync(destPath, buf);
  return { buf, downloaded: true };
}

function validateAssetBuffer(localRel, buf) {
  if (localRel.endsWith('.glb')) {
    if (buf.subarray(0, 4).toString('ascii') !== 'glTF') {
      throw new Error(`Invalid GLB header in ${localRel}`);
    }
  } else if (localRel.endsWith('.gltf')) {
    const parsed = JSON.parse(buf.toString('utf8'));
    if (!parsed.asset?.version) {
      throw new Error(`Invalid GLTF JSON in ${localRel}`);
    }
  } else if (localRel.endsWith('.png')) {
    if (buf[0] !== 0x89 || buf[1] !== 0x50) {
      throw new Error(`Invalid PNG header in ${localRel}`);
    }
  }
}

const entries = [];
for (const item of ASSETS) {
  const dest = resolve(outDir, item.localRel);
  const { buf, downloaded } = await ensureFile(item.url, dest);
  validateAssetBuffer(item.localRel, buf);

  for (const extra of item.extraFiles) {
    const extraDest = resolve(outDir, extra.localRel);
    const extraRes = await ensureFile(extra.url, extraDest);
    validateAssetBuffer(extra.localRel, extraRes.buf);
  }

  const sha256 = createHash('sha256').update(buf).digest('hex').slice(0, 16);
  entries.push({
    id: item.id,
    category: item.category,
    source: item.source,
    license: item.license,
    localPath: `assets/3d/environment/kaykit/${item.localRel}`,
    runtimeUrl: `/assets/3d/environment/kaykit/${item.localRel}`,
    targetHeight: item.targetHeight,
    bytes: buf.length,
    sha256,
    downloaded,
    status: 'validated',
  });
}

mkdirSync(dirname(manifestPath), { recursive: true });
writeFileSync(
  manifestPath,
  JSON.stringify(
    {
      schemaVersion: '1.0.0',
      generatedAt: new Date().toISOString(),
      entries,
    },
    null,
    2,
  ),
);

console.log(
  JSON.stringify({
    importedCount: entries.length,
    downloadedNow: entries.filter((e) => e.downloaded).length,
    manifestPath: 'assets/3d/manifests/environment-models.manifest.json',
  }),
);
