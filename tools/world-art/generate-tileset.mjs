import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '../..');
const outPng = resolve(repoRoot, 'assets/generated/world/tileset-v1.png');
const outMeta = resolve(repoRoot, 'content/worlds/tileset-v1.json');

const TILE = 32;
const COLS = 12;
const WIDTH = TILE * COLS;
const HEIGHT = TILE;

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

function hash2d(x, y, seed = 1337) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

function paintPixel(buf, x, y, r, g, b, a = 255) {
  const idx = y * (WIDTH * 4 + 1) + 1 + x * 4;
  buf[idx] = r;
  buf[idx + 1] = g;
  buf[idx + 2] = b;
  buf[idx + 3] = a;
}

const raw = Buffer.alloc((WIDTH * 4 + 1) * HEIGHT);
for (let y = 0; y < HEIGHT; y++) {
  raw[y * (WIDTH * 4 + 1)] = 0;
  for (let tileIdx = 0; tileIdx < COLS; tileIdx++) {
    for (let lx = 0; lx < TILE; lx++) {
      const gx = tileIdx * TILE + lx;
      const n = hash2d(lx, y, tileIdx + 1);
      const blade = (lx % 6 === 2 && y % 5 === 3) || (lx % 7 === 4 && y % 6 === 1);

      if (tileIdx === 0 || tileIdx === 1) {
        // Grass A & B
        const base = tileIdx === 0 ? [44, 110, 62] : [48, 118, 66];
        if (blade && n > 0.35) paintPixel(raw, gx, y, 64, 142, 82);
        else if (n < 0.15) paintPixel(raw, gx, y, 36, 94, 52);
        else paintPixel(raw, gx, y, base[0], base[1], base[2]);
      } else if (tileIdx === 2) {
        // Tall grass
        if (lx % 4 === 1 && y > 4 && y < 28) paintPixel(raw, gx, y, 28, 82, 42);
        else if (lx % 4 === 2 && y > 6 && y < 28) paintPixel(raw, gx, y, 78, 158, 88);
        else paintPixel(raw, gx, y, 42, 108, 58);
      } else if (tileIdx === 3) {
        // Dirt path
        if (n < 0.12) paintPixel(raw, gx, y, 108, 82, 54);
        else if (n > 0.88) paintPixel(raw, gx, y, 162, 132, 92);
        else paintPixel(raw, gx, y, 138, 108, 72);
      } else if (tileIdx === 4 || tileIdx === 5) {
        // Water frames 1 & 2
        const shift = tileIdx === 4 ? 0 : 4;
        const ripple = (lx + shift) % 10 < 3 && y % 8 === 2;
        if (ripple) paintPixel(raw, gx, y, 112, 186, 232);
        else if (n < 0.2) paintPixel(raw, gx, y, 30, 88, 142);
        else paintPixel(raw, gx, y, 38, 108, 168);
      } else if (tileIdx === 6) {
        // Wooden bridge
        if (y < 3 || y > 28) paintPixel(raw, gx, y, 88, 58, 34);
        else if (lx % 6 === 0) paintPixel(raw, gx, y, 96, 66, 38);
        else paintPixel(raw, gx, y, 152, 110, 68);
      } else if (tileIdx === 7) {
        // Flowers on grass
        const dist = Math.hypot(lx - 16, y - 16);
        if (dist < 2.5) paintPixel(raw, gx, y, 250, 212, 68);
        else if (dist < 5.5 && (Math.abs(lx - 16) < 2 || Math.abs(y - 16) < 2))
          paintPixel(raw, gx, y, 240, 96, 112);
        else paintPixel(raw, gx, y, 46, 114, 64);
      } else if (tileIdx === 8) {
        // Bush on grass
        const dist = Math.hypot(lx - 16, y - 18);
        if (dist < 11) {
          if (y < 14) paintPixel(raw, gx, y, 56, 140, 74);
          else paintPixel(raw, gx, y, 32, 96, 48);
        } else paintPixel(raw, gx, y, 44, 110, 62);
      } else if (tileIdx === 9) {
        // Mossy rock on grass
        const dist = Math.hypot((lx - 16) * 0.9, (y - 18) * 1.1);
        if (dist < 11) {
          if (y < 13 && n > 0.3) paintPixel(raw, gx, y, 138, 148, 160);
          else if (y > 22) paintPixel(raw, gx, y, 72, 80, 92);
          else paintPixel(raw, gx, y, 108, 118, 130);
        } else paintPixel(raw, gx, y, 44, 110, 62);
      } else if (tileIdx === 10) {
        // Tree trunk on grass
        if (lx >= 11 && lx <= 20 && y >= 6) {
          if (lx === 11 || lx === 20) paintPixel(raw, gx, y, 64, 42, 24);
          else if (lx % 3 === 0) paintPixel(raw, gx, y, 86, 56, 32);
          else paintPixel(raw, gx, y, 112, 74, 44);
        } else paintPixel(raw, gx, y, 44, 110, 62);
      } else if (tileIdx === 11) {
        // Tree canopy (transparent background for y-sort occlusion)
        const dist = Math.hypot(lx - 16, y - 17);
        if (dist < 14) {
          if (y < 13) paintPixel(raw, gx, y, 64, 152, 82, 255);
          else if (y > 24) paintPixel(raw, gx, y, 24, 78, 42, 255);
          else paintPixel(raw, gx, y, 38, 114, 58, 255);
        } else paintPixel(raw, gx, y, 0, 0, 0, 0);
      }
    }
  }
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(WIDTH, 0);
ihdr.writeUInt32BE(HEIGHT, 4);
ihdr[8] = 8;
ihdr[9] = 6;

const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  makeChunk('IHDR', ihdr),
  makeChunk('IDAT', deflateSync(raw)),
  makeChunk('IEND', Buffer.alloc(0)),
]);

mkdirSync(dirname(outPng), { recursive: true });
mkdirSync(dirname(outMeta), { recursive: true });
writeFileSync(outPng, png);
writeFileSync(
  outMeta,
  JSON.stringify(
    {
      version: '2.0.0',
      tileSize: TILE,
      license: 'CC0-1.0 (Original Procedural PokéMotion)',
      tiles: [
        'grass_a',
        'grass_b',
        'tall_grass',
        'path',
        'water_1',
        'water_2',
        'bridge',
        'flower',
        'bush',
        'rock',
        'tree_trunk',
        'tree_canopy',
      ],
    },
    null,
    2,
  ),
);
console.log(`[generate-tileset] Generated 12-tile pixel-art atlas at ${outPng}`);
