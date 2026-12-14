import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '../..');
const outPng = resolve(repoRoot, 'assets/generated/world/vfx-library.png');
const outManifest = resolve(repoRoot, 'content/worlds/vfx-manifest.json');

const FRAME = 32;
const FRAMES_PER_ROW = 4;
const CATEGORIES = [
  { id: 'physical_impact', rgb: [238, 244, 252] },
  { id: 'grass_vine', rgb: [74, 222, 128] },
  { id: 'grass_leaf', rgb: [34, 197, 94] },
  { id: 'fire_ember', rgb: [251, 146, 60] },
  { id: 'fire_spin', rgb: [239, 68, 68] },
  { id: 'water_jet', rgb: [56, 189, 248] },
  { id: 'water_bubble', rgb: [125, 211, 252] },
  { id: 'electric_spark', rgb: [250, 204, 21] },
  { id: 'electric_orb', rgb: [253, 224, 71] },
  { id: 'normal_star', rgb: [245, 235, 214] },
  { id: 'ground_sand', rgb: [212, 168, 79] },
  { id: 'poison_cloud', rgb: [192, 132, 252] },
];

const WIDTH = FRAME * FRAMES_PER_ROW;
const HEIGHT = FRAME * CATEGORIES.length;

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function setPx(buf, x, y, r, g, b, a = 255) {
  const idx = y * (WIDTH * 4 + 1) + 1 + x * 4;
  buf[idx] = r;
  buf[idx + 1] = g;
  buf[idx + 2] = b;
  buf[idx + 3] = a;
}

const raw = Buffer.alloc((WIDTH * 4 + 1) * HEIGHT);
for (let y = 0; y < HEIGHT; y++) {
  raw[y * (WIDTH * 4 + 1)] = 0;
}

CATEGORIES.forEach((cat, row) => {
  const [r, g, b] = cat.rgb;
  for (let f = 0; f < FRAMES_PER_ROW; f++) {
    const ox = f * FRAME;
    const oy = row * FRAME;
    const radius = 5 + f * 2.5;
    for (let ly = 0; ly < FRAME; ly++) {
      for (let lx = 0; lx < FRAME; lx++) {
        const dx = lx - 16;
        const dy = ly - 16;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx) + f * 0.6;

        let draw = false;
        if (cat.id === 'grass_vine') {
          draw = Math.abs(dy - Math.sin((lx + f * 4) * 0.35) * 6) < 2.2 && lx > 4 && lx < 28;
        } else if (cat.id === 'electric_spark') {
          draw = Math.abs(dy - (lx % 6 < 3 ? 4 : -4)) < 2.0 && lx > 3 && lx < 29;
        } else if (cat.id === 'water_bubble') {
          const bDist = Math.hypot(dx - (f - 1.5) * 3, dy + f * 2);
          draw = bDist > 4 && bDist < 7;
        } else if (cat.id === 'normal_star') {
          draw = dist < 11 && (Math.abs(Math.cos(angle * 2.5)) > 0.55 || dist < 4);
        } else {
          draw = dist < radius && (dist > radius - 4 || dist < 4 || Math.abs(Math.sin(angle * 3)) > 0.65);
        }

        if (draw) {
          const core = dist < 4;
          setPx(raw, ox + lx, oy + ly, core ? 255 : r, core ? 255 : g, core ? 255 : b, 255);
        }
      }
    }
  }
});

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(WIDTH, 0);
ihdr.writeUInt32BE(HEIGHT, 4);
ihdr[8] = 8;
ihdr[9] = 6;

mkdirSync(dirname(outPng), { recursive: true });
mkdirSync(dirname(outManifest), { recursive: true });
writeFileSync(
  outPng,
  Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', deflateSync(raw)),
    makeChunk('IEND', Buffer.alloc(0)),
  ]),
);
writeFileSync(
  outManifest,
  JSON.stringify(
    {
      version: '1.0.0',
      frameSize: FRAME,
      framesPerRow: FRAMES_PER_ROW,
      categories: CATEGORIES.map((c, row) => ({ id: c.id, row, frames: FRAMES_PER_ROW })),
    },
    null,
    2,
  ),
);
console.log(`[generate-vfx-library] Generated 12x4 animated VFX atlas at ${outPng}`);
