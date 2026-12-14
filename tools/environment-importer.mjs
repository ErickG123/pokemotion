import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, '..');

const TILE = 16;
const COLS = 16;
const ROWS = 8; // 128 tiles total (256x128 px)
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
  return { rgba, drawTile };
}

const PAL = {
  grass1: hex('#4f8f48'),
  grass2: hex('#447e3e'),
  grass3: hex('#61a453'),
  grassDark: hex('#356632'),
  dirt1: hex('#c79d66'),
  dirt2: hex('#b58953'),
  dirtEdge: hex('#8c6338'),
  water1: hex('#2e78b8'),
  water2: hex('#3b8fd4'),
  waterFoam: hex('#b8e6ff'),
  shore: hex('#d9c48b'),
  wood1: hex('#9b693c'),
  wood2: hex('#7a4e28'),
  woodHi: hex('#be8652'),
  leaf1: hex('#265b33'),
  leaf2: hex('#367841'),
  leaf3: hex('#539d52'),
  trunk1: hex('#6b4428'),
  trunk2: hex('#4e301b'),
  stone1: hex('#6f7684'),
  stone2: hex('#525866'),
  stoneHi: hex('#959dad'),
  dunFloor1: hex('#343746'),
  dunFloor2: hex('#2b2d3a'),
  dunWall1: hex('#4e546a'),
  dunWall2: hex('#222430'),
  flowerRed: hex('#e85d5d'),
  flowerYellow: hex('#f2cf52'),
  flowerWhite: hex('#f8fafc'),
  shadow: [10, 18, 28, 110],
};

function hash2d(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

function buildOriginalAtlas() {
  const { rgba, drawTile } = makeCanvas();

  // Row 0 (0..15): Grass variants (0..3), Tall grass (4..5), Flowers (6..7), Sand/Glade (8..9), Cobble (10..11), Logs/Mushrooms (12..13), Rocks (14..15)
  for (let v = 0; v < 4; v++) {
    drawTile(v, (x, y) => {
      const r = hash2d(x, y, 10 + v);
      if (r < 0.08) return PAL.grass3;
      if (r < 0.16) return PAL.grass2;
      if (v === 2 && (x + y) % 5 === 0 && r < 0.35) return PAL.grass3;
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
    return hash2d(x, y, 60) < 0.12 ? PAL.grass2 : PAL.grass1;
  });
  drawTile(7, (x, y) => {
    if ((x === 6 || x === 10) && (y === 6 || y === 11)) return PAL.flowerRed;
    if ((x === 5 || x === 7 || x === 9 || x === 11) && (y === 6 || y === 11)) return PAL.flowerYellow;
    return hash2d(x, y, 70) < 0.12 ? PAL.grass3 : PAL.grass1;
  });
  for (let v = 0; v < 2; v++) {
    drawTile(8 + v, (x, y) => (hash2d(x, y, 80 + v) < 0.14 ? PAL.dirt2 : PAL.shore));
  }
  for (let v = 0; v < 2; v++) {
    drawTile(10 + v, (x, y) => {
      const mortar = x % 8 === 0 || y % 8 === 0;
      if (mortar) return PAL.stone2;
      return hash2d(x, y, 100 + v) < 0.2 ? PAL.stoneHi : PAL.stone1;
    });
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
      const dx = x - 7.5;
      const dy = y - 8.5;
      const d = Math.hypot(dx, dy * 1.15);
      if (d <= 5.5) {
        if (d > 4.5) return PAL.stone2;
        return dx + dy < -2 ? PAL.stoneHi : PAL.stone1;
      }
      if (d <= 6.3 && y > 10) return PAL.shadow;
      return null;
    });
  }

  // Row 1 (16..31): 16 cardinal autotiled Path masks (N=1, E=2, S=4, W=8)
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
        const edge =
          (!n && y === 3) || (!s && y === 12) || (!w && x === 3) || (!e && x === 12);
        if (edge) return PAL.dirtEdge;
        return hash2d(x, y, 200 + mask) < 0.2 ? PAL.dirt2 : PAL.dirt1;
      }
      return hash2d(x, y, 250 + mask) < 0.14 ? PAL.grass2 : PAL.grass1;
    });
  }

  // Row 2 (32..47): 16 cardinal autotiled Water Shore masks (bit set = neighbor is ALSO water)
  for (let mask = 0; mask < 16; mask++) {
    const n = (mask & 1) !== 0;
    const e = (mask & 2) !== 0;
    const s = (mask & 4) !== 0;
    const w = (mask & 8) !== 0;
    drawTile(32 + mask, (x, y) => {
      const bankN = !n && y < 3;
      const bankS = !s && y > 12;
      const bankW = !w && x < 3;
      const bankE = !e && x > 12;
      if (bankN || bankS || bankW || bankE) {
        const rim = (!n && y === 2) || (!s && y === 13) || (!w && x === 2) || (!e && x === 13);
        return rim ? PAL.shore : PAL.grass2;
      }
      if ((!n && y === 3) || (!w && x === 3)) return PAL.waterFoam;
      return (x + y) % 7 === 0 ? PAL.water2 : PAL.water1;
    });
  }

  // Row 3 (48..63): Water animation frames (48..51), Wooden Bridges H/V (52..55), Tree 2x2 canopy + trunk (56..63)
  for (let f = 0; f < 4; f++) {
    drawTile(48 + f, (x, y) => {
      const wave = (x + f * 3 + Math.floor(y / 2)) % 8 === 0;
      if (wave && y % 4 === 1) return PAL.waterFoam;
      if ((x + y + f) % 5 === 0) return PAL.water2;
      return PAL.water1;
    });
  }
  // Horizontal bridge (52) & vertical bridge (53)
  drawTile(52, (x, y) => {
    if (y === 1 || y === 14) return PAL.wood2;
    if (y === 2 || y === 13) return PAL.woodHi;
    return x % 4 === 0 ? PAL.wood2 : PAL.wood1;
  });
  drawTile(53, (x, y) => {
    if (x === 1 || x === 14) return PAL.wood2;
    if (x === 2 || x === 13) return PAL.woodHi;
    return y % 4 === 0 ? PAL.wood2 : PAL.wood1;
  });
  // Tree trunk base (56) + Canopy TL/TR/BL/BR (57..60)
  drawTile(56, (x, y) => {
    if (x >= 4 && x <= 11 && y >= 2 && y <= 13) {
      if (x === 4 || x === 11) return PAL.trunk2;
      return x <= 6 ? PAL.woodHi : PAL.trunk1;
    }
    if (y >= 12 && y <= 15 && x >= 2 && x <= 13) return PAL.shadow;
    return null;
  });
  for (let q = 0; q < 4; q++) {
    const qx = q % 2;
    const qy = Math.floor(q / 2);
    drawTile(57 + q, (x, y) => {
      const cx = qx === 0 ? 15 : 0;
      const cy = qy === 0 ? 15 : 0;
      const d = Math.hypot(x - cx, y - cy);
      if (d <= 14.5) {
        if (d > 13.0) return PAL.leaf1;
        return x + y < 18 && qy === 0 ? PAL.leaf3 : PAL.leaf2;
      }
      return null;
    });
  }

  // Row 4 (64..79): Dungeon Floors (64..66), Stairs (67), Dungeon Walls 4-bit (68..83 -> rows 4..5)
  for (let v = 0; v < 3; v++) {
    drawTile(64 + v, (x, y) => {
      if (x === 0 || y === 0) return PAL.dunFloor2;
      return hash2d(x, y, 400 + v) < 0.12 ? PAL.stone2 : PAL.dunFloor1;
    });
  }
  drawTile(67, (x, y) => {
    if (x >= 2 && x <= 13 && y >= 2 && y <= 13) {
      return y % 3 === 0 ? PAL.stoneHi : PAL.stone2;
    }
    return PAL.dunFloor2;
  });
  for (let mask = 0; mask < 16; mask++) {
    drawTile(68 + mask, (x, y) => {
      const n = (mask & 1) !== 0;
      const e = (mask & 2) !== 0;
      const s = (mask & 4) !== 0;
      const w = (mask & 8) !== 0;
      const border = (!n && y < 2) || (!s && y > 13) || (!w && x < 2) || (!e && x > 13);
      if (border) return PAL.dunWall2;
      return (x + y) % 6 === 0 ? PAL.stoneHi : PAL.dunWall1;
    });
  }

  return rgba;
}

const outAtlasDir = resolve(repoRoot, 'assets/environment/atlases');
const outManifestDir = resolve(repoRoot, 'assets/environment/manifests');
mkdirSync(outAtlasDir, { recursive: true });
mkdirSync(outManifestDir, { recursive: true });

const localPixelHoleDir = resolve(repoRoot, 'assets/environment/sources/pixelhole');
const hasLocalPixelHole = existsSync(resolve(localPixelHoleDir, 'overworld.png'));

const rgba = buildOriginalAtlas();
const pngBuf = encodePngRgba(WIDTH, HEIGHT, rgba);
const atlasPath = resolve(outAtlasDir, 'overworld-pmd-v2.png');
writeFileSync(atlasPath, pngBuf);

const atlasSha256 = createHash('sha256').update(pngBuf).digest('hex');

const manifest = {
  schemaVersion: 2,
  activeSourceId: hasLocalPixelHole ? 'pixelhole-overworld-tileset' : 'pokemotion-original-env-v2',
  pixelHoleLocalDetected: hasLocalPixelHole,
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
    dungeonFloor: { frames: [64, 65, 66], walkable: true, material: 'stone' },
    dungeonStairs: { frames: [67], walkable: true, material: 'stone' },
    dungeonWallAutotileBase: { baseFrame: 68, masks: 16, walkable: false, material: 'stone' },
  },
};

const manifestPath = resolve(outManifestDir, 'environment-atlas.manifest.json');
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log('[environment-importer]', JSON.stringify({
  atlas: 'assets/environment/atlases/overworld-pmd-v2.png',
  bytes: pngBuf.length,
  sha256: atlasSha256.slice(0, 16),
  activeSourceId: manifest.activeSourceId,
}));
