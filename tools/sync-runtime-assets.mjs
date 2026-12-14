import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '..');

const wasmSrc = resolve(repoRoot, 'node_modules/@mediapipe/tasks-vision/wasm');
const wasmDst = resolve(repoRoot, 'apps/desktop/src/assets/wasm/mediapipe');
if (existsSync(wasmSrc)) {
  mkdirSync(wasmDst, { recursive: true });
  cpSync(wasmSrc, wasmDst, { recursive: true, force: true });
}

const spriteSrc = resolve(repoRoot, 'assets/generated/spritecollab');
const spriteDst = resolve(repoRoot, 'apps/desktop/src/assets/sprites/spritecollab');
if (existsSync(spriteSrc)) {
  mkdirSync(spriteDst, { recursive: true });
  cpSync(spriteSrc, spriteDst, { recursive: true, force: true });
}

const manifestSrc = resolve(repoRoot, 'assets/manifests/spritecollab');
const manifestDst = resolve(repoRoot, 'apps/desktop/src/assets/manifests/spritecollab');
if (existsSync(manifestSrc)) {
  mkdirSync(manifestDst, { recursive: true });
  cpSync(manifestSrc, manifestDst, { recursive: true, force: true });
}

const modelSrc = resolve(repoRoot, 'assets/models');
const modelDst = resolve(repoRoot, 'apps/desktop/src/assets/models');
if (existsSync(modelSrc)) {
  mkdirSync(modelDst, { recursive: true });
  cpSync(modelSrc, modelDst, { recursive: true, force: true });
}

const contentSrc = resolve(repoRoot, 'content');
const contentDst = resolve(repoRoot, 'apps/desktop/src/assets/content');
if (existsSync(contentSrc)) {
  mkdirSync(contentDst, { recursive: true });
  cpSync(contentSrc, contentDst, { recursive: true, force: true });
}

const envSrc = resolve(repoRoot, 'assets/environment');
const envDst = resolve(repoRoot, 'apps/desktop/src/assets/environment');
if (existsSync(envSrc)) {
  mkdirSync(envDst, { recursive: true });
  cpSync(envSrc, envDst, { recursive: true, force: true });
}

const vfxSrc = resolve(repoRoot, 'assets/vfx');
const vfxDst = resolve(repoRoot, 'apps/desktop/src/assets/vfx');
if (existsSync(vfxSrc)) {
  mkdirSync(vfxDst, { recursive: true });
  cpSync(vfxSrc, vfxDst, { recursive: true, force: true });
}

const assets3dSrc = resolve(repoRoot, 'assets/3d');
const assets3dDst = resolve(repoRoot, 'apps/desktop/src/assets/3d');
if (existsSync(assets3dSrc)) {
  mkdirSync(assets3dDst, { recursive: true });
  cpSync(assets3dSrc, assets3dDst, { recursive: true, force: true });
}

const dracoSrc = resolve(repoRoot, 'node_modules/three/examples/jsm/libs/draco/gltf');
const dracoDst = resolve(repoRoot, 'apps/desktop/src/assets/draco');
if (existsSync(dracoSrc)) {
  mkdirSync(dracoDst, { recursive: true });
  cpSync(dracoSrc, dracoDst, { recursive: true, force: true });
}

console.log('[sync-runtime-assets] Synced WASM, models, world tiles, SpriteCollab sprites, manifests, content, environment, and vfx.');
