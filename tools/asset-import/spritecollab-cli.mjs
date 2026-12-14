import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '../..');
const manifestsDir = resolve(repoRoot, 'assets/manifests/spritecollab');
const generatedDir = resolve(repoRoot, 'assets/generated/spritecollab');

const PINNED_COMMIT = 'master';
const STARTER_IDS = ['0001', '0004', '0007', '0025', '0133'];
const EVOLUTION_IDS = [
  '0002', '0003', '0005', '0006', '0008', '0009', '0026',
  '0134', '0135', '0136', '0196', '0197', '0470', '0471', '0700',
];
const WILD_IDS = [
  '0010', '0011', '0012', '0013', '0014', '0015',
  '0016', '0017', '0019', '0020', '0021', '0027',
  '0029', '0032', '0041', '0043', '0044', '0046',
  '0047', '0050', '0054', '0060', '0069', '0074',
  '0092',
];
const ALL_IDS = [...STARTER_IDS, ...EVOLUTION_IDS, ...WILD_IDS];

function safeJoin(base, rel) {
  const target = resolve(base, normalize(rel));
  if (!target.startsWith(base)) {
    throw new Error(`Path traversal rejected: ${rel}`);
  }
  return target;
}

function atomicWrite(targetPath, content) {
  mkdirSync(dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp-${process.pid}`;
  writeFileSync(tmpPath, content);
  renameSync(tmpPath, targetPath);
}

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

async function fetchWithRetry(url, retries = 3) {
  let attempt = 0;
  while (attempt < retries) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        return Buffer.from(await res.arrayBuffer());
      }
      if (res.status === 404) {
        return null;
      }
      throw new Error(`HTTP ${res.status} for ${url}`);
    } catch (err) {
      attempt += 1;
      if (attempt >= retries) throw err;
      await new Promise((r) => setTimeout(r, 300 * 2 ** (attempt - 1)));
    }
  }
  return null;
}

async function syncSpecies(speciesId, offlineOnly) {
  const manifestPath = safeJoin(manifestsDir, `${speciesId}.json`);
  const animXmlPath = safeJoin(generatedDir, `${speciesId}/AnimData.xml`);

  if (existsSync(manifestPath) && existsSync(animXmlPath)) {
    const existing = JSON.parse(readFileSync(manifestPath, 'utf8'));
    if (existing.version === '1.1.0') {
      return { speciesId, status: 'cached' };
    }
  }
  if (offlineOnly && !existsSync(animXmlPath)) {
    return { speciesId, status: 'missing-offline' };
  }

  const baseUrl = `https://raw.githubusercontent.com/PMDCollab/SpriteCollab/${PINNED_COMMIT}/sprite/${speciesId}`;
  const animBuf = existsSync(animXmlPath)
    ? readFileSync(animXmlPath)
    : await fetchWithRetry(`${baseUrl}/AnimData.xml`);
  if (!animBuf) {
    return { speciesId, status: 'not-found' };
  }

  atomicWrite(animXmlPath, animBuf);

  const optionalFiles = [
    ['Idle-Anim.png', 'idleSheet'],
    ['Walk-Anim.png', 'walkSheet'],
    ['Attack-Anim.png', 'attackSheet'],
    ['Hurt-Anim.png', 'hurtSheet'],
    ['Sleep-Anim.png', 'sleepSheet'],
    ['Idle-Shadow.png', 'idleShadow'],
    ['Walk-Shadow.png', 'walkShadow'],
  ];

  const files = {
    animDataXml: `spritecollab/${speciesId}/AnimData.xml`,
    idleSheet: null,
    walkSheet: null,
    attackSheet: null,
    hurtSheet: null,
    sleepSheet: null,
    idleShadow: null,
    walkShadow: null,
    portrait: null,
  };

  for (const [fileName, key] of optionalFiles) {
    const dest = safeJoin(generatedDir, `${speciesId}/${fileName}`);
    if (existsSync(dest)) {
      files[key] = `spritecollab/${speciesId}/${fileName}`;
    } else if (!offlineOnly) {
      const buf = await fetchWithRetry(`${baseUrl}/${fileName}`);
      if (buf) {
        atomicWrite(dest, buf);
        files[key] = `spritecollab/${speciesId}/${fileName}`;
      }
    }
  }

  const portraitDest = safeJoin(generatedDir, `${speciesId}/Portrait-Normal.png`);
  if (existsSync(portraitDest)) {
    files.portrait = `spritecollab/${speciesId}/Portrait-Normal.png`;
  } else if (!offlineOnly) {
    const portraitUrl = `https://raw.githubusercontent.com/PMDCollab/SpriteCollab/${PINNED_COMMIT}/portrait/${speciesId}/Normal.png`;
    const pBuf = await fetchWithRetry(portraitUrl);
    if (pBuf) {
      atomicWrite(portraitDest, pBuf);
      files.portrait = `spritecollab/${speciesId}/Portrait-Normal.png`;
    }
  }

  const manifest = {
    version: '1.1.0',
    speciesId: Number.parseInt(speciesId, 10),
    pmdId: speciesId,
    form: 'normal',
    shiny: false,
    originCommit: PINNED_COMMIT,
    path: `sprite/${speciesId}`,
    sha256: sha256(animBuf),
    license: 'CC BY-NC 4.0 (PMDCollab/SpriteCollab)',
    conditions: 'Non-commercial attribution required; Pokémon IP belongs to respective owners.',
    credits: [
      {
        author: 'PMDCollab Contributors',
        role: 'Sprite & AnimData',
        sourceUrl: `https://sprites.pmdcollab.org/#/${speciesId}`,
      },
    ],
    files,
  };

  atomicWrite(manifestPath, JSON.stringify(manifest, null, 2));
  return { speciesId, status: 'synced' };
}

async function main() {
  const command = process.argv[2] ?? 'inspect';
  const offline = process.argv.includes('--offline');

  if (command === 'sync' || command === 'build') {
    const results = [];
    for (const id of ALL_IDS) {
      results.push(await syncSpecies(id, offline));
    }
    console.log(JSON.stringify({ command, count: results.length, results }, null, 2));
    return;
  }

  if (command === 'inspect' || command === 'validate') {
    const report = ALL_IDS.map((id) => {
      const manifestPath = safeJoin(manifestsDir, `${id}.json`);
      if (!existsSync(manifestPath)) {
        return { speciesId: id, valid: false, reason: 'manifest_missing' };
      }
      const parsed = JSON.parse(readFileSync(manifestPath, 'utf8'));
      return {
        speciesId: id,
        valid: Boolean(parsed.sha256 && parsed.license && parsed.credits?.length),
        license: parsed.license,
      };
    });
    console.log(JSON.stringify({ command, report }, null, 2));
    return;
  }

  console.error('Usage: node spritecollab-cli.mjs <sync|inspect|validate|build> [--offline]');
  process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
