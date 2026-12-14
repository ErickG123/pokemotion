import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '../..');
const outPng = resolve(repoRoot, 'assets/generated/world/vfx-v1.png');

const FRAME = 32;
const COLS = 8;
const WIDTH = FRAME * COLS;
const HEIGHT = FRAME;

const VFX_COLORS = [
  [238, 244, 252], // 0: physical impact
  [251, 146, 60],  // 1: fire
  [56, 189, 248],  // 2: water
  [74, 222, 128],  // 3: grass
  [250, 204, 21],  // 4: electric
  [192, 132, 252], // 5: poison
  [129, 140, 248], // 6: ghost
  [52, 211, 153],  // 7: heal
];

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

const raw = Buffer.alloc((WIDTH * 4 + 1) * HEIGHT);
for (let y = 0; y < HEIGHT; y++) {
  raw[y * (WIDTH * 4 + 1)] = 0;
  for (let col = 0; col < COLS; col++) {
    const [r, g, b] = VFX_COLORS[col] ?? [255, 255, 255];
    for (let lx = 0; lx < FRAME; lx++) {
      const gx = col * FRAME + lx;
      const dx = lx - 16;
      const dy = y - 16;
      const dist = Math.hypot(dx, dy);
      const star = Math.abs(dx) < 3 || Math.abs(dy) < 3 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 2;
      const idx = y * (WIDTH * 4 + 1) + 1 + gx * 4;
      if (dist < 6 || (dist < 13 && star)) {
        raw[idx] = dist < 5 ? 255 : r;
        raw[idx + 1] = dist < 5 ? 255 : g;
        raw[idx + 2] = dist < 5 ? 255 : b;
        raw[idx + 3] = 255;
      } else {
        raw[idx + 3] = 0;
      }
    }
  }
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(WIDTH, 0);
ihdr.writeUInt32BE(HEIGHT, 4);
ihdr[8] = 8;
ihdr[9] = 6;

mkdirSync(dirname(outPng), { recursive: true });
writeFileSync(
  outPng,
  Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', deflateSync(raw)),
    makeChunk('IEND', Buffer.alloc(0)),
  ]),
);
console.log(`[generate-vfx] Generated ${outPng}`);
