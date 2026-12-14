import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '..');

const FRAME = 32;
const FRAMES_PER_ROW = 6;
const ROWS = 24;
const WIDTH = FRAMES_PER_ROW * FRAME;
const HEIGHT = ROWS * FRAME;

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePngRgba(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const idat = deflateSync(raw);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function hex(c, a = 255) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
}

const EFFECTS = [
  { id: 'tackle_impact', primary: '#fde047', secondary: '#ffffff', mode: 'burst', directional: false },
  { id: 'scratch_slash', primary: '#f8fafc', secondary: '#ef4444', mode: 'slash', directional: true },
  { id: 'quick_dash', primary: '#e2e8f0', secondary: '#38bdf8', mode: 'streak', directional: true },
  { id: 'vine_whip', primary: '#22c55e', secondary: '#86efac', mode: 'vine', directional: true },
  { id: 'razor_leaf', primary: '#16a34a', secondary: '#bbf7d0', mode: 'leaf', directional: true },
  { id: 'leech_seed', primary: '#4ade80', secondary: '#a3e635', mode: 'aura', directional: false },
  { id: 'fire_ember', primary: '#f97316', secondary: '#fef08a', mode: 'orb', directional: true },
  { id: 'fire_flamethrower', primary: '#ef4444', secondary: '#fde047', mode: 'cone', directional: true },
  { id: 'fire_spin', primary: '#fb923c', secondary: '#fef08a', mode: 'vortex', directional: false },
  { id: 'water_gun', primary: '#38bdf8', secondary: '#e0f2fe', mode: 'beam', directional: true },
  { id: 'water_bubble', primary: '#60a5fa', secondary: '#ffffff', mode: 'bubbles', directional: true },
  { id: 'water_pulse', primary: '#0ea5e9', secondary: '#bae6fd', mode: 'ring', directional: false },
  { id: 'electric_shock', primary: '#facc15', secondary: '#fef9c3', mode: 'bolt', directional: true },
  { id: 'electric_bolt', primary: '#eab308', secondary: '#ffffff', mode: 'pillar', directional: false },
  { id: 'electric_orb', primary: '#fde047', secondary: '#38bdf8', mode: 'orb', directional: true },
  { id: 'normal_star', primary: '#fde68a', secondary: '#ffffff', mode: 'star', directional: true },
  { id: 'ground_sand', primary: '#d97706', secondary: '#fde68a', mode: 'scatter', directional: true },
  { id: 'poison_cloud', primary: '#a855f7', secondary: '#e9d5ff', mode: 'bubbles', directional: false },
  { id: 'flying_gust', primary: '#cbd5e1', secondary: '#f8fafc', mode: 'crescent', directional: true },
  { id: 'rock_throw', primary: '#94a3b8', secondary: '#475569', mode: 'orb', directional: true },
  { id: 'ice_frost', primary: '#67e8f9', secondary: '#ecfeff', mode: 'star', directional: false },
  { id: 'psychic_wave', primary: '#ec4899', secondary: '#fbcfe8', mode: 'ring', directional: false },
  { id: 'dark_bite', primary: '#6366f1', secondary: '#1e1b4b', mode: 'slash', directional: true },
  { id: 'steel_flash', primary: '#e2e8f0', secondary: '#64748b', mode: 'burst', directional: false },
];

function renderVfxAtlas() {
  const rgba = Buffer.alloc(WIDTH * HEIGHT * 4);
  const put = (gx, gy, c) => {
    if (gx < 0 || gy < 0 || gx >= WIDTH || gy >= HEIGHT) return;
    const i = (gy * WIDTH + gx) * 4;
    rgba[i] = c[0];
    rgba[i + 1] = c[1];
    rgba[i + 2] = c[2];
    rgba[i + 3] = c[3];
  };

  for (let row = 0; row < EFFECTS.length; row++) {
    const eff = EFFECTS[row];
    const c1 = hex(eff.primary, 245);
    const c2 = hex(eff.secondary, 255);
    const cSoft = hex(eff.primary, 150);
    const cOut = [16, 22, 34, 220];

    for (let f = 0; f < FRAMES_PER_ROW; f++) {
      const ox = f * FRAME;
      const oy = row * FRAME;
      const t = (f + 1) / FRAMES_PER_ROW;

      for (let y = 0; y < FRAME; y++) {
        for (let x = 0; x < FRAME; x++) {
          const dx = x - 15.5;
          const dy = y - 15.5;
          const dist = Math.hypot(dx, dy);
          let color = null;

          if (eff.mode === 'burst' || eff.mode === 'ring') {
            const radius = 4 + t * 10;
            if (Math.abs(dist - radius) <= 1.8) color = c2;
            else if (dist < radius * 0.45 && f < 4) color = c1;
          } else if (eff.mode === 'slash') {
            const reach = 6 + t * 18;
            for (const offset of [-5, 0, 5]) {
              const distLine = Math.abs(dx - dy - offset);
              if (Math.abs(dx) <= reach * 0.55) {
                if (distLine <= 0.7) color = c2;
                else if (distLine <= 1.5) color = c1;
                else if (distLine <= 2.2) color = cOut;
              }
            }
          } else if (eff.mode === 'vine') {
            const ext = 4 + t * 24;
            const wave1 = 12 + Math.sin((x + f * 3) * 0.35) * 3;
            const wave2 = 20 + Math.cos((x + f * 3) * 0.35) * 3;
            if (x <= ext) {
              const d1 = Math.abs(y - wave1);
              const d2 = Math.abs(y - wave2);
              const minD = Math.min(d1, d2);
              if (minD <= 0.8) color = c2;
              else if (minD <= 1.8) color = c1;
              else if (minD <= 2.5) color = cOut;
            }
          } else if (eff.mode === 'leaf' || eff.mode === 'star') {
            const rot = f * 0.9;
            const rx = dx * Math.cos(rot) - dy * Math.sin(rot);
            const ry = dx * Math.sin(rot) + dy * Math.cos(rot);
            if ((Math.abs(rx) < 2 && Math.abs(ry) < 9) || (Math.abs(ry) < 2 && Math.abs(rx) < 9)) {
              color = dist < 4 ? c2 : c1;
            }
          } else if (eff.mode === 'orb') {
            const r = 6 + Math.sin(t * Math.PI) * 3;
            if (dist <= r) color = dist <= r * 0.45 ? c2 : c1;
            else if (dist <= r + 2 && (x + y + f) % 2 === 0) color = cSoft;
          } else if (eff.mode === 'cone' || eff.mode === 'beam' || eff.mode === 'streak') {
            const spread = eff.mode === 'beam' ? 4 : 2 + (x / FRAME) * 8;
            if (x >= 2 && x <= 6 + t * 24 && Math.abs(dy) <= spread) {
              color = Math.abs(dy) <= spread * 0.45 ? c2 : c1;
            }
          } else if (eff.mode === 'vortex' || eff.mode === 'aura') {
            const angle = Math.atan2(dy, dx) + f * 0.8;
            const spiral = Math.abs((dist % 6) - 3) < 1.5 && Math.sin(angle * 3) > -0.2;
            if (dist < 13 && spiral) color = dist < 6 ? c2 : c1;
          } else if (eff.mode === 'bolt' || eff.mode === 'pillar') {
            const zig = 16 + ((Math.floor(y / 4) + f) % 2 === 0 ? -3 : 3);
            if (Math.abs(x - zig) <= 2 && y <= 4 + t * 26) color = Math.abs(x - zig) < 1 ? c2 : c1;
          } else if (eff.mode === 'bubbles' || eff.mode === 'scatter') {
            for (const [bx, by, br] of [
              [10 + f, 12 - f, 4],
              [20 - f, 18 - f, 3.5],
              [15, 10 + f, 3],
            ]) {
              const bd = Math.hypot(x - bx, y - by);
              if (bd <= br) color = bd > br - 1.2 ? c2 : cSoft;
            }
          } else if (eff.mode === 'crescent') {
            if (dist >= 7 && dist <= 11 && dx > -2) color = dist < 9 ? c2 : c1;
          }

          if (color) put(ox + x, oy + y, color);
        }
      }
    }
  }
  return rgba;
}

const outAtlasDir = resolve(repoRoot, 'assets/vfx/atlases');
const outManifestDir = resolve(repoRoot, 'assets/vfx/manifests');
mkdirSync(outAtlasDir, { recursive: true });
mkdirSync(outManifestDir, { recursive: true });

const rgba = renderVfxAtlas();
const pngBuf = encodePngRgba(WIDTH, HEIGHT, rgba);
const atlasPath = resolve(outAtlasDir, 'vfx-pmd-v2.png');
writeFileSync(atlasPath, pngBuf);

const sha256 = createHash('sha256').update(pngBuf).digest('hex');

const manifest = {
  schemaVersion: 2,
  source: {
    id: 'pokemotion-original-vfx-v2',
    author: 'PokéMotion Tools (vfx-builder.mjs)',
    license: 'MIT / Project Original',
    references: [
      'PMDCollab SpriteCollab',
      'https://github.com/patch-gg/pixelfx',
      'https://nerijs.itch.io/pvfx-foundry (CC0 reference)',
    ],
  },
  atlas: {
    file: 'vfx-pmd-v2.png',
    widthPx: WIDTH,
    heightPx: HEIGHT,
    frameWidth: FRAME,
    frameHeight: FRAME,
    framesPerRow: FRAMES_PER_ROW,
    rows: ROWS,
    sha256,
  },
  effects: EFFECTS.map((eff, row) => ({
    id: eff.id,
    row,
    frames: FRAMES_PER_ROW,
    frameDurationMs: 45,
    directional: eff.directional,
    pivot: { x: 0.5, y: 0.5 },
  })),
};

writeFileSync(
  resolve(outManifestDir, 'vfx-atlas.manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8',
);

console.log(
  '[vfx-builder]',
  JSON.stringify({
    atlas: 'assets/vfx/atlases/vfx-pmd-v2.png',
    bytes: pngBuf.length,
    rows: ROWS,
    sha256: sha256.slice(0, 16),
  }),
);
