import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const cacheDir = resolve(currentDir, '../../content/encounters/pokeapi-cache');
const IDS = [
  1, 4, 7, 25, 133,
  10, 11, 12, 13, 14, 15,
  16, 17, 19, 20, 21, 27,
  29, 32, 41, 43, 44, 46,
  47, 50, 54, 60, 69, 74,
  92,
];

async function main() {
  mkdirSync(cacheDir, { recursive: true });
  const summary = [];

  for (const id of IDS) {
    const outFile = resolve(cacheDir, `${id}.json`);
    if (existsSync(outFile)) {
      summary.push({ id, status: 'cached' });
      continue;
    }
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!res.ok) {
      summary.push({ id, status: `http-${res.status}` });
      continue;
    }
    const json = await res.json();
    const payload = {
      schemaVersion: '1.0.0',
      nationalId: json.id,
      name: json.name,
      types: json.types.map((t) => t.type.name),
      baseStats: Object.fromEntries(json.stats.map((s) => [s.stat.name, s.base_stat])),
      fetchedAt: new Date().toISOString(),
    };
    const text = JSON.stringify(payload, null, 2);
    payload.sha256 = createHash('sha256').update(text).digest('hex');
    writeFileSync(outFile, JSON.stringify(payload, null, 2));
    summary.push({ id, status: 'synced' });
    await new Promise((r) => setTimeout(r, 250));
  }

  console.log(JSON.stringify({ count: summary.length, summary }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
