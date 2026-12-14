import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync, inflateSync } from 'node:zlib';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '..');

const TILE = 16;
const COLS = 16;
const ROWS = 16; // 256 tiles total (256x256 px)
const WIDTH = COLS * TILE;
const HEIGHT = ROWS * TILE;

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

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngRgba(filePath) {
  const buf = readFileSync(filePath);
  let pos = 8;
  let w = 0;
  let h = 0;
  const idats = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      if (data[8] !== 8 || data[9] !== 6) {
        throw new Error(`Unsupported PNG format bit=${data[8]} colorType=${data[9]}`);
      }
    } else if (type === 'IDAT') {
      idats.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idats));
  const bpp = 4;
  const stride = w * bpp;
  const out = Buffer.alloc(w * h * bpp);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)];
    const rowStart = y * (stride + 1) + 1;
    const outRow = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[rowStart + x];
      const a = x >= bpp ? out[outRow + x - bpp] : 0;
      const b = y > 0 ? out[outRow - stride + x] : 0;
      const c = x >= bpp && y > 0 ? out[outRow - stride + x - bpp] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paethPredictor(a, b, c)) & 0xff;
      out[outRow + x] = recon;
    }
  }
  return { width: w, height: h, rgba: out };
}

function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

function makeCanvas() {
  const rgba = Buffer.alloc(WIDTH * HEIGHT * 4);
  const px = (x, y, c) => {
    if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return;
    const i = (y * WIDTH + x) * 4;
    rgba[i] = c[0];
    rgba[i + 1] = c[1];
    rgba[i + 2] = c[2];
    rgba[i + 3] = c[3];
  };
  const drawTile = (idx, fn) => {
    const ox = (idx % COLS) * TILE;
    const oy = Math.floor(idx / COLS) * TILE;
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const c = fn(x, y);
        if (c) px(ox + x, oy + y, c);
      }
    }
  };
  const blitSrcTile = (src, srcCol, srcRow, dstIdx, alphaBlend = false) => {
    const sx0 = srcCol * TILE;
    const sy0 = srcRow * TILE;
    const dx0 = (dstIdx % COLS) * TILE;
    const dy0 = Math.floor(dstIdx / COLS) * TILE;
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const si = ((sy0 + y) * src.width + (sx0 + x)) * 4;
        const di = ((dy0 + y) * WIDTH + (dx0 + x)) * 4;
        const sa = src.rgba[si + 3];
        if (sa === 0) continue;
        if (!alphaBlend || sa === 255) {
          rgba[di] = src.rgba[si];
          rgba[di + 1] = src.rgba[si + 1];
          rgba[di + 2] = src.rgba[si + 2];
          rgba[di + 3] = sa;
        } else {
          const a = sa / 255;
          rgba[di] = Math.round(src.rgba[si] * a + rgba[di] * (1 - a));
          rgba[di + 1] = Math.round(src.rgba[si + 1] * a + rgba[di + 1] * (1 - a));
          rgba[di + 2] = Math.round(src.rgba[si + 2] * a + rgba[di + 2] * (1 - a));
          rgba[di + 3] = Math.max(rgba[di + 3], sa);
        }
      }
    }
  };
  return { rgba, drawTile, blitSrcTile };
}

const PAL = {
  grass1: hex('#569948'),
  grass2: hex('#48873d'),
  grass3: hex('#6cb256'),
  grassDark: hex('#346530'),
  dirt1: hex('#cfa46b'),
  dirt2: hex('#bc8d54'),
  dirtEdge: hex('#7a532c'),
  water1: hex('#2a72b5'),
  water2: hex('#3b8fd4'),
  waterFoam: hex('#cbeeff'),
  shore: hex('#dfc78c'),
  wood1: hex('#9e6b3e'),
  wood2: hex('#6e4421'),
  woodHi: hex('#c8925a'),
  leafOutline: hex('#1b4325'),
  leaf1: hex('#255c32'),
  leaf2: hex('#377d42'),
  leaf3: hex('#57a654'),
  leafHi: hex('#7bc768'),
  trunk1: hex('#6e4629'),
  trunk2: hex('#452915'),
  stone1: hex('#767e8c'),
  stone2: hex('#4d5361'),
  stoneHi: hex('#a6aebc'),
  dunFloor1: hex('#343746'),
  dunFloor2: hex('#272936'),
  dunWall1: hex('#4e546a'),
  dunWall2: hex('#1e202b'),
  flowerRed: hex('#eb5e60'),
  flowerYellow: hex('#f7d55c'),
  flowerWhite: hex('#f8fafc'),
  shadow: [10, 18, 28, 120],
};

function hash2d(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

function buildAtlas(pixelHoleSrc, punyWorldSrc) {
  const { rgba, drawTile, blitSrcTile } = makeCanvas();

  // Base fallback tiles first (ensures 100% of 128 slots are valid)
  for (let v = 0; v < 4; v++) {
    drawTile(v, (x, y) => {
      const r = hash2d(x, y, 10 + v);
      if (r < 0.08) return PAL.grass3;
      if (r < 0.16) return PAL.grass2;
      return PAL.grass1;
    });
  }
  for (let v = 0; v < 2; v++) {
    drawTile(4 + v, (x, y) => {
      const blade = (x % 4 === 1 || x % 4 === 2) && y >= 4 && y <= 13;
      if (blade && (y + v) % 3 === 0) return PAL.grass3;
      if (blade) return PAL.grassDark;
      return PAL.grass1;
    });
  }
  drawTile(6, (x, y) => {
    if ((x === 5 || x === 11) && (y === 5 || y === 10)) return PAL.flowerYellow;
    if ((x === 4 || x === 6 || x === 10 || x === 12) && (y === 5 || y === 10)) return PAL.flowerWhite;
    return PAL.grass1;
  });
  drawTile(7, (x, y) => {
    if ((x === 6 || x === 10) && (y === 6 || y === 11)) return PAL.flowerRed;
    if ((x === 5 || x === 7 || x === 9 || x === 11) && (y === 6 || y === 11)) return PAL.flowerYellow;
    return PAL.grass1;
  });
  for (let v = 0; v < 2; v++) {
    drawTile(8 + v, (x, y) => (hash2d(x, y, 80 + v) < 0.14 ? PAL.dirt2 : PAL.shore));
  }
  for (let v = 0; v < 2; v++) {
    drawTile(10 + v, (x, y) => (x % 8 === 0 || y % 8 === 0 ? PAL.stone2 : PAL.stone1));
  }
  drawTile(12, (x, y) => {
    if (y >= 6 && y <= 12 && x >= 2 && x <= 13) {
      if (x === 2 || x === 13) return PAL.dirtEdge;
      return y === 7 ? PAL.woodHi : PAL.trunk1;
    }
    return null;
  });
  drawTile(13, (x, y) => {
    if (y >= 8 && y <= 13 && x >= 5 && x <= 10) return y <= 10 ? PAL.flowerRed : PAL.flowerWhite;
    return null;
  });
  for (let v = 0; v < 2; v++) {
    drawTile(14 + v, (x, y) => {
      const d = Math.hypot(x - 7.5, (y - 8.5) * 1.15);
      if (d <= 5.5) return d > 4.5 ? PAL.stone2 : PAL.stone1;
      return null;
    });
  }
  for (let mask = 0; mask < 16; mask++) {
    const n = (mask & 1) !== 0;
    const e = (mask & 2) !== 0;
    const s = (mask & 4) !== 0;
    const w = (mask & 8) !== 0;
    drawTile(16 + mask, (x, y) => {
      const inCore = x >= 3 && x <= 12 && y >= 3 && y <= 12;
      const inArm =
        (n && y < 3 && x >= 3 && x <= 12) ||
        (s && y > 12 && x >= 3 && x <= 12) ||
        (w && x < 3 && y >= 3 && y <= 12) ||
        (e && x > 12 && y >= 3 && y <= 12);
      if (inCore || inArm) {
        const edge = (!n && y === 3) || (!s && y === 12) || (!w && x === 3) || (!e && x === 12);
        return edge ? PAL.dirtEdge : hash2d(x, y, 200 + mask) < 0.2 ? PAL.dirt2 : PAL.dirt1;
      }
      return PAL.grass1;
    });
  }
  for (let mask = 0; mask < 16; mask++) {
    const n = (mask & 1) !== 0;
    const e = (mask & 2) !== 0;
    const s = (mask & 4) !== 0;
    const w = (mask & 8) !== 0;
    drawTile(32 + mask, (x, y) => {
      if ((!n && y < 3) || (!s && y > 12) || (!w && x < 3) || (!e && x > 12)) {
        const rim = (!n && y === 2) || (!s && y === 13) || (!w && x === 2) || (!e && x === 13);
        return rim ? PAL.shore : PAL.grass2;
      }
      if ((!n && y === 3) || (!w && x === 3)) return PAL.waterFoam;
      return PAL.water1;
    });
  }
  for (let f = 0; f < 4; f++) {
    drawTile(48 + f, (x, y) => {
      const wave = (x + f * 3 + Math.floor(y / 2)) % 8 === 0;
      if (wave && y % 4 === 1) return PAL.waterFoam;
      return (x + y + f) % 5 === 0 ? PAL.water2 : PAL.water1;
    });
  }
  drawTile(52, (x, y) => (y === 1 || y === 14 ? PAL.wood2 : x % 4 === 0 ? PAL.wood2 : PAL.wood1));
  drawTile(53, (x, y) => (x === 1 || x === 14 ? PAL.wood2 : y % 4 === 0 ? PAL.wood2 : PAL.wood1));
  drawTile(56, (x, y) => (x >= 4 && x <= 11 && y >= 2 && y <= 13 ? PAL.trunk1 : null));
  for (let q = 0; q < 4; q++) {
    const qx = q % 2;
    const qy = Math.floor(q / 2);
    drawTile(57 + q, (x, y) => {
      const d = Math.hypot(x - (qx === 0 ? 15 : 0), y - (qy === 0 ? 15 : 0));
      return d <= 14.5 ? (d > 13.0 ? PAL.leafOutline : PAL.leaf2) : null;
    });
  }
  for (let v = 0; v < 3; v++) {
    drawTile(64 + v, (x, y) => (x === 0 || y === 0 ? PAL.dunFloor2 : PAL.dunFloor1));
  }
  drawTile(67, (x, y) => (x >= 2 && x <= 13 && y >= 2 && y <= 13 ? (y % 3 === 0 ? PAL.stoneHi : PAL.stone2) : PAL.dunFloor2));
  for (let mask = 0; mask < 16; mask++) {
    const n = (mask & 1) !== 0;
    const e = (mask & 2) !== 0;
    const s = (mask & 4) !== 0;
    const w = (mask & 8) !== 0;
    drawTile(68 + mask, (x, y) => ((!n && y < 2) || (!s && y > 13) || (!w && x < 2) || (!e && x > 13) ? PAL.dunWall2 : PAL.dunWall1));
  }

  // If PixelHole MasterSimple.png is supplied locally, composite its real 16x16 tiles!
  if (pixelHoleSrc) {
    // Grass variants from PixelHole (col 0..2, row 0..2)
    blitSrcTile(pixelHoleSrc, 1, 1, 0);
    blitSrcTile(pixelHoleSrc, 1, 1, 1);
    blitSrcTile(pixelHoleSrc, 1, 1, 2);
    blitSrcTile(pixelHoleSrc, 1, 1, 3);
    // Tall grass (7,0) & Flowers (8,0) composited over PixelHole grass
    blitSrcTile(pixelHoleSrc, 1, 1, 4);
    blitSrcTile(pixelHoleSrc, 7, 0, 4, true);
    blitSrcTile(pixelHoleSrc, 1, 1, 5);
    blitSrcTile(pixelHoleSrc, 7, 0, 5, true);
    blitSrcTile(pixelHoleSrc, 1, 1, 6);
    blitSrcTile(pixelHoleSrc, 8, 0, 6, true);
    blitSrcTile(pixelHoleSrc, 1, 1, 7);
    blitSrcTile(pixelHoleSrc, 8, 0, 7, true);
    // Sand / Dirt ground (1, 8)
    blitSrcTile(pixelHoleSrc, 1, 8, 8);
    blitSrcTile(pixelHoleSrc, 1, 8, 9);
    // Wooden crate/log (7, 6) & Boulders (9, 3), (6, 3) with transparent background
    blitSrcTile(pixelHoleSrc, 7, 6, 12, false);
    blitSrcTile(pixelHoleSrc, 9, 3, 14, false);
    blitSrcTile(pixelHoleSrc, 6, 3, 15, false);
    // PixelHole Water tiles (row 5..6, col 1..2) for 4-frame animation
    blitSrcTile(pixelHoleSrc, 1, 5, 48);
    blitSrcTile(pixelHoleSrc, 2, 5, 49);
    blitSrcTile(pixelHoleSrc, 1, 6, 50);
    blitSrcTile(pixelHoleSrc, 2, 6, 51);
    // Clean PixelHole shore transitions (32..47) without yellow grid lines
    const waterPx = [
      pixelHoleSrc.rgba[(5 * 16 * pixelHoleSrc.width + 1 * 16 + 4) * 4],
      pixelHoleSrc.rgba[(5 * 16 * pixelHoleSrc.width + 1 * 16 + 4) * 4 + 1],
      pixelHoleSrc.rgba[(5 * 16 * pixelHoleSrc.width + 1 * 16 + 4) * 4 + 2],
      255,
    ];
    for (let mask = 0; mask < 16; mask++) {
      const n = (mask & 1) !== 0;
      const e = (mask & 2) !== 0;
      const s = (mask & 4) !== 0;
      const w = (mask & 8) !== 0;
      blitSrcTile(pixelHoleSrc, 1, 5, 32 + mask);
      const ox = ((32 + mask) % COLS) * TILE;
      const oy = Math.floor((32 + mask) / COLS) * TILE;
      for (let y = 0; y < TILE; y++) {
        for (let x = 0; x < TILE; x++) {
          const bank = (!n && y < 3) || (!s && y > 12) || (!w && x < 3) || (!e && x > 12);
          const foam = (!n && y === 3) || (!s && y === 12 && false) || (!w && x === 3);
          const di = ((oy + y) * WIDTH + (ox + x)) * 4;
          if (bank) {
            const rim = (!n && y === 2) || (!s && y === 13) || (!w && x === 2) || (!e && x === 13);
            const c = rim ? PAL.shore : PAL.grass2;
            rgba[di] = c[0];
            rgba[di + 1] = c[1];
            rgba[di + 2] = c[2];
            rgba[di + 3] = 255;
          } else if (foam && waterPx[0] >= 0) {
            rgba[di] = PAL.waterFoam[0];
            rgba[di + 1] = PAL.waterFoam[1];
            rgba[di + 2] = PAL.waterFoam[2];
            rgba[di + 3] = 255;
          }
        }
      }
    }
    // PixelHole Wooden Bridges H (11, 5) & V (12, 4) composited cleanly over PixelHole water
    blitSrcTile(pixelHoleSrc, 1, 5, 52);
    blitSrcTile(pixelHoleSrc, 11, 5, 52, true);
    blitSrcTile(pixelHoleSrc, 1, 5, 53);
    blitSrcTile(pixelHoleSrc, 12, 4, 53, true);
    // PixelHole Oak & Pine Trees stored cleanly in 61 (Oak) and 62 (Pine) + shadow base in 56
    blitSrcTile(pixelHoleSrc, 7, 1, 61);
    blitSrcTile(pixelHoleSrc, 6, 1, 62);
    blitSrcTile(pixelHoleSrc, 8, 1, 63);
    // Composite PixelHole tan path tint onto the 16 path autotile masks over PixelHole grass
    const samplePathColor = [
      pixelHoleSrc.rgba[(8 * pixelHoleSrc.width + (13 * 16 + 8)) * 4],
      pixelHoleSrc.rgba[(8 * pixelHoleSrc.width + (13 * 16 + 8)) * 4 + 1],
      pixelHoleSrc.rgba[(8 * pixelHoleSrc.width + (13 * 16 + 8)) * 4 + 2],
      255,
    ];
    if (samplePathColor[0] > 0) {
      for (let mask = 0; mask < 16; mask++) {
        const n = (mask & 1) !== 0;
        const e = (mask & 2) !== 0;
        const s = (mask & 4) !== 0;
        const w = (mask & 8) !== 0;
        blitSrcTile(pixelHoleSrc, 1, 1, 16 + mask);
        const ox = ((16 + mask) % COLS) * TILE;
        const oy = Math.floor((16 + mask) / COLS) * TILE;
        for (let y = 0; y < TILE; y++) {
          for (let x = 0; x < TILE; x++) {
            const inCore = x >= 3 && x <= 12 && y >= 3 && y <= 12;
            const inArm =
              (n && y < 3 && x >= 3 && x <= 12) ||
              (s && y > 12 && x >= 3 && x <= 12) ||
              (w && x < 3 && y >= 3 && y <= 12) ||
              (e && x > 12 && y >= 3 && y <= 12);
            if (inCore || inArm) {
              const di = ((oy + y) * WIDTH + (ox + x)) * 4;
              const edge = (!n && y === 3) || (!s && y === 12) || (!w && x === 3) || (!e && x === 12);
              rgba[di] = edge ? Math.max(0, samplePathColor[0] - 42) : samplePathColor[0];
              rgba[di + 1] = edge ? Math.max(0, samplePathColor[1] - 36) : samplePathColor[1];
              rgba[di + 2] = edge ? Math.max(0, samplePathColor[2] - 28) : samplePathColor[2];
              rgba[di + 3] = 255;
            }
          }
        }
      }
    }
  }

  // Row 6 (96..111) & Row 7 (112..127): Multi-biome, Village, Interiors & Props (Puny World CC0 + Original)
  if (punyWorldSrc) {
    // 96..99: Puny World wooden interior floors
    blitSrcTile(punyWorldSrc, 22, 26, 96);
    blitSrcTile(punyWorldSrc, 23, 26, 97);
    blitSrcTile(punyWorldSrc, 24, 26, 98);
    blitSrcTile(punyWorldSrc, 22, 27, 99);
    // 100..103: Puny World village cottage roof & wall
    blitSrcTile(punyWorldSrc, 4, 25, 100);
    blitSrcTile(punyWorldSrc, 5, 25, 101);
    blitSrcTile(punyWorldSrc, 4, 26, 102);
    blitSrcTile(punyWorldSrc, 5, 26, 103);
    // 112..117: Desert sand, cliff, palm & fruit tree
    blitSrcTile(punyWorldSrc, 19, 1, 112);
    blitSrcTile(punyWorldSrc, 19, 1, 113);
    blitSrcTile(punyWorldSrc, 4, 4, 114);
    blitSrcTile(punyWorldSrc, 5, 4, 115);
    blitSrcTile(punyWorldSrc, 0, 28, 116, true);
    blitSrcTile(punyWorldSrc, 2, 25, 117, true);
  }
  // 104: Closed treasure chest (transparent bg)
  drawTile(104, (x, y) => {
    if (x < 2 || x > 13 || y < 4 || y > 13) return null;
    if (x === 2 || x === 13 || y === 4 || y === 13) return hex('#3b2313');
    if (y === 8) return x === 7 || x === 8 ? hex('#fde047') : hex('#1c1917');
    if (y === 9 && (x === 7 || x === 8)) return hex('#eab308');
    if (x === 4 || x === 11) return hex('#eab308');
    return y < 8 ? hex('#b45309') : hex('#92400e');
  });
  // 105: Open treasure chest (transparent bg)
  drawTile(105, (x, y) => {
    if (x < 2 || x > 13 || y < 2 || y > 13) return null;
    if (y <= 5 && (x === 2 || x === 13 || y === 2)) return hex('#3b2313');
    if (y >= 3 && y <= 5 && x > 2 && x < 13) return hex('#b45309');
    if (y === 6 || y === 7) return x > 2 && x < 13 ? hex('#1c1917') : hex('#3b2313');
    if (y >= 8 && y <= 13) {
      if (x === 2 || x === 13 || y === 13) return hex('#3b2313');
      if (x === 4 || x === 11) return hex('#eab308');
      return hex('#92400e');
    }
    return null;
  });
  // 106: Wooden signpost (transparent bg)
  drawTile(106, (x, y) => {
    if (y >= 2 && y <= 8 && x >= 2 && x <= 13) {
      if (x === 2 || x === 13 || y === 2 || y === 8) return hex('#451a03');
      if (y === 4 || y === 6) return hex('#92400e');
      return hex('#b45309');
    }
    if (y >= 9 && y <= 14 && (x === 7 || x === 8)) return hex('#78350f');
    return null;
  });
  // 107: Guild stone & timber wall
  drawTile(107, (x, y) => {
    if (y === 0 || y === 15 || y === 7) return hex('#451a03');
    if (y < 7) return x % 5 === 0 ? hex('#d6d3d1') : hex('#e7e5e4');
    return (x + (y > 11 ? 3 : 0)) % 6 === 0 || y === 11 ? hex('#475569') : hex('#64748b');
  });
  // 108: Cave / Guild arched door
  drawTile(108, (x, y) => {
    const inArch = x >= 3 && x <= 12 && y >= 2 && (y >= 6 || Math.hypot(x - 7.5, y - 6) <= 4.8);
    if (!inArch) return hex('#57534e');
    if (x === 3 || x === 12 || Math.hypot(x - 7.5, y - 6) > 3.9 && y < 6) return hex('#292524');
    return hex('#0c0a09');
  });
  // 109: Interior Guild carpet
  drawTile(109, (x, y) => {
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) return hex('#f59e0b');
    return (x + y) % 4 === 0 ? hex('#991b1b') : hex('#b91c1c');
  });
  // 110: Wooden table (transparent bg)
  drawTile(110, (x, y) => {
    if (y >= 3 && y <= 9 && x >= 1 && x <= 14) {
      if (x === 1 || x === 14 || y === 3 || y === 9) return hex('#451a03');
      return y < 7 ? hex('#b45309') : hex('#92400e');
    }
    if (y >= 10 && y <= 14 && (x === 3 || x === 4 || x === 11 || x === 12)) return hex('#451a03');
    return null;
  });
  // 111: Desert cactus (transparent bg)
  drawTile(111, (x, y) => {
    const trunk = x >= 6 && x <= 9 && y >= 2 && y <= 14;
    const leftArm = (x >= 2 && x <= 3 && y >= 5 && y <= 9) || (x >= 3 && x <= 6 && y >= 8 && y <= 9);
    const rightArm = (x >= 12 && x <= 13 && y >= 4 && y <= 8) || (x >= 9 && x <= 12 && y >= 7 && y <= 8);
    if (!trunk && !leftArm && !rightArm) return null;
    if (x === 6 || x === 9 || y === 2) return hex('#14532d');
    return (x + y) % 3 === 0 ? hex('#22c55e') : hex('#16a34a');
  });
  // 118..127: Snow, Ice, Snow Pine, Ice Crystal, Volcano Ash, Lava, Swamp, Ruins Pillar, Ruins Floor
  drawTile(118, (x, y) => (hash2d(x, y, 501) < 0.14 ? hex('#cbd5e1') : hex('#f1f5f9')));
  drawTile(119, (x, y) => ((x + y) % 6 === 0 ? hex('#bae6fd') : hex('#7dd3fc')));
  drawTile(120, (x, y) => (Math.abs(x - 7.5) <= y * 0.5 && y >= 2 && y <= 13 ? (y < 6 ? hex('#f8fafc') : hex('#1e3a5f')) : null));
  drawTile(121, (x, y) => (Math.abs(x - 7.5) + Math.abs(y - 7.5) <= 5 ? hex('#67e8f9') : null));
  drawTile(122, (x, y) => (hash2d(x, y, 520) < 0.18 ? hex('#44403c') : hex('#292524')));
  drawTile(123, (x, y) => ((x + y) % 5 === 0 ? hex('#facc15') : hex('#ef4444')));
  drawTile(124, (x, y) => (hash2d(x, y, 530) < 0.2 ? hex('#4d5e37') : hex('#3b4a2b')));
  drawTile(125, (x, y) => ((x * 3 + y) % 7 === 0 ? hex('#4d6b43') : hex('#2b3b24')));
  drawTile(126, (x, y) => (x >= 3 && x <= 12 && y >= 2 && y <= 14 ? (y % 4 === 0 ? hex('#64748b') : hex('#94a3b8')) : null));
  drawTile(127, (x, y) => (x === 0 || y === 0 ? hex('#334155') : hex('#475569')));
  // 128..129: 3/4 Cliff vertical face & navigable cliff stairs
  drawTile(128, (x, y) => {
    if (y <= 2) return y === 2 ? hex('#15803d') : hex('#22c55e');
    if (y === 3 || y === 15) return hex('#292524');
    if (y >= 13) return hex('#44403c');
    return (x + y * 2) % 5 === 0 ? hex('#78716c') : hex('#57534e');
  });
  drawTile(129, (x, y) => {
    if (x <= 1 || x >= 14) return hex('#44403c');
    if (y % 4 === 0) return hex('#57534e');
    return y % 4 === 1 ? hex('#d6d3d1') : hex('#a8a29e');
  });

  return rgba;
}

const outAtlasDir = resolve(repoRoot, 'assets/environment/atlases');
const outManifestDir = resolve(repoRoot, 'assets/environment/manifests');
mkdirSync(outAtlasDir, { recursive: true });
mkdirSync(outManifestDir, { recursive: true });

const localMasterPath = resolve(repoRoot, 'assets/environment/sources/pixelhole/MasterSimple.png');
const punyWorldPath = resolve(repoRoot, 'assets/environment/sources/puny-world/punyworld-overworld-tileset.png');
const hasLocalPixelHole = existsSync(localMasterPath);
const hasPunyWorld = existsSync(punyWorldPath);
const pixelHoleSrc = hasLocalPixelHole ? decodePngRgba(localMasterPath) : null;
const punyWorldSrc = hasPunyWorld ? decodePngRgba(punyWorldPath) : null;
const sourceSha256 = hasLocalPixelHole
  ? createHash('sha256').update(readFileSync(localMasterPath)).digest('hex')
  : null;

const rgba = buildAtlas(pixelHoleSrc, punyWorldSrc);
const pngBuf = encodePngRgba(WIDTH, HEIGHT, rgba);
const atlasPath = resolve(outAtlasDir, 'overworld-pmd-v2.png');
writeFileSync(atlasPath, pngBuf);

const atlasSha256 = createHash('sha256').update(pngBuf).digest('hex');

const manifest = {
  schemaVersion: 2,
  activeSourceId: hasLocalPixelHole ? 'pixelhole-overworld-tileset' : 'pokemotion-original-env-v2',
  pixelHoleLocalDetected: hasLocalPixelHole,
  sourceFileSha256: sourceSha256,
  logicalTilePx: 32,
  overworldNativeTilePx: 16,
  dungeonNativeTilePx: 24,
  atlas: {
    file: 'overworld-pmd-v2.png',
    widthPx: WIDTH,
    heightPx: HEIGHT,
    tileWidth: TILE,
    tileHeight: TILE,
    columns: COLS,
    rows: ROWS,
    sha256: atlasSha256,
  },
  semantics: {
    grass: { frames: [0, 1, 2, 3], walkable: true, material: 'grass' },
    tallGrass: { frames: [4, 5], walkable: true, material: 'foliage' },
    flowers: { frames: [6, 7], walkable: true, material: 'decoration' },
    sand: { frames: [8, 9], walkable: true, material: 'sand' },
    cobble: { frames: [10, 11], walkable: true, material: 'stone' },
    log: { frames: [12], walkable: false, material: 'wood' },
    mushroom: { frames: [13], walkable: true, material: 'decoration' },
    rock: { frames: [14, 15], walkable: false, material: 'stone' },
    pathAutotileBase: { baseFrame: 16, masks: 16, walkable: true, material: 'dirt' },
    shoreAutotileBase: { baseFrame: 32, masks: 16, walkable: false, material: 'water' },
    waterAnimated: { frames: [48, 49, 50, 51], frameDurationMs: 260, walkable: false, material: 'water' },
    bridgeH: { frames: [52], walkable: true, material: 'wood' },
    bridgeV: { frames: [53], walkable: true, material: 'wood' },
    treeTrunk: { frames: [56], walkable: false, material: 'wood' },
    treeCanopy: { frames: [57, 58, 59, 60], walkable: true, occlusion: true, material: 'foliage' },
    pixelHoleTrees: { frames: [61, 62, 63], walkable: false, material: 'foliage' },
    dungeonFloor: { frames: [64, 65, 66], walkable: true, material: 'stone' },
    dungeonStairs: { frames: [67], walkable: true, material: 'stone' },
    dungeonWallAutotileBase: { baseFrame: 68, masks: 16, walkable: false, material: 'stone' },
  },
};

const manifestPath = resolve(outManifestDir, 'environment-atlas.manifest.json');
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(
  '[environment-importer]',
  JSON.stringify({
    atlas: 'assets/environment/atlases/overworld-pmd-v2.png',
    bytes: pngBuf.length,
    sha256: atlasSha256.slice(0, 16),
    activeSourceId: manifest.activeSourceId,
    pixelHoleLocalDetected: hasLocalPixelHole,
  }),
);
