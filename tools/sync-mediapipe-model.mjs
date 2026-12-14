import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '..');
const modelPath = resolve(repoRoot, 'assets/models/hand_landmarker.task');
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

async function main() {
  if (existsSync(modelPath)) {
    console.log(`[sync-mediapipe-model] Cached at ${modelPath}`);
    return;
  }
  const res = await fetch(MODEL_URL);
  if (!res.ok) {
    console.error(`[sync-mediapipe-model] HTTP ${res.status} downloading model`);
    process.exit(1);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  mkdirSync(dirname(modelPath), { recursive: true });
  writeFileSync(modelPath, buf);
  const sha = createHash('sha256').update(buf).digest('hex');
  console.log(`[sync-mediapipe-model] Downloaded ${buf.length} bytes (sha256=${sha})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
