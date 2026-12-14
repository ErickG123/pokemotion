import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '..');

const SOURCES = [
  {
    id: 'puny-world-cc0',
    url: 'https://opengameart.org/sites/default/files/punyworld-overworld-tileset_0.png',
    dest: 'assets/environment/sources/puny-world/punyworld-overworld-tileset.png',
    license: 'CC0 (Public Domain)',
  },
];

async function downloadWithTimeout(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'Pokemotion-Asset-Downloader' } });
    if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
    return Buffer.from(await res.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }
}

for (const src of SOURCES) {
  const absDest = resolve(repoRoot, src.dest);
  mkdirSync(dirname(absDest), { recursive: true });
  if (existsSync(absDest)) {
    const hash = createHash('sha256').update(readFileSync(absDest)).digest('hex').slice(0, 16);
    console.log(`[asset-downloader] cached ${src.id} (${src.license}) sha256=${hash}`);
    continue;
  }
  const data = await downloadWithTimeout(src.url);
  writeFileSync(absDest, data);
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 16);
  console.log(`[asset-downloader] downloaded ${src.id} (${data.length} bytes) sha256=${hash}`);
}
