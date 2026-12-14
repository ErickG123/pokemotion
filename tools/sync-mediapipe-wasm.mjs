import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '..');
const sourceWasmDir = resolve(repoRoot, 'node_modules/@mediapipe/tasks-vision/wasm');
const targetWasmDir = resolve(repoRoot, 'apps/desktop/src/assets/wasm/mediapipe');

if (!existsSync(sourceWasmDir)) {
  console.error(`[sync-mediapipe-wasm] Missing source directory: ${sourceWasmDir}`);
  process.exit(1);
}

mkdirSync(targetWasmDir, { recursive: true });
cpSync(sourceWasmDir, targetWasmDir, { recursive: true, force: true });
console.log(`[sync-mediapipe-wasm] Synced local WASM assets to ${targetWasmDir}`);
