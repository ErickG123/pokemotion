export const BLOB_47_MASKS: readonly number[] = [
  0, 2, 8, 10, 11, 16, 18, 22, 24, 26, 27, 30, 31, 64, 66, 72, 74, 75, 80, 82, 86, 88, 90, 91, 94,
  95, 104, 106, 107, 120, 122, 123, 126, 127, 208, 210, 214, 216, 218, 219, 222, 223, 248, 250, 251,
  254, 255,
];

const BLOB_47_INDEX = new Map<number, number>(BLOB_47_MASKS.map((mask, idx) => [mask, idx]));

/**
 * Normalizes an 8-bit neighbor mask (N=1, NE=2, E=4, SE=8, S=16, SW=32, W=64, NW=128)
 * into one of the 47 canonical blob masks by gating diagonals on adjacent cardinals.
 */
export function normalizeBlobMask(rawMask8: number): number {
  const n = (rawMask8 & 2) !== 0;
  const e = (rawMask8 & 16) !== 0;
  const s = (rawMask8 & 64) !== 0;
  const w = (rawMask8 & 8) !== 0;

  let out = 0;
  if ((rawMask8 & 1) !== 0 && n && w) out |= 1; // NW
  if (n) out |= 2; // N
  if ((rawMask8 & 4) !== 0 && n && e) out |= 4; // NE
  if (w) out |= 8; // W
  if (e) out |= 16; // E
  if ((rawMask8 & 32) !== 0 && s && w) out |= 32; // SW
  if (s) out |= 64; // S
  if ((rawMask8 & 128) !== 0 && s && e) out |= 128; // SE
  return out;
}

export function getBlob47FrameIndex(normalizedMask8: number): number {
  return BLOB_47_INDEX.get(normalizedMask8) ?? 0;
}

/**
 * Computes 4-bit cardinal mask (N=1, E=2, S=4, W=8) for path/shore/wall tiles.
 */
export function computeCardinalMask4<T>(
  grid: readonly (readonly T[])[],
  gx: number,
  gy: number,
  matches: (tile: T | undefined) => boolean,
  outOfBoundsMatches = false,
): number {
  const h = grid.length;
  const w = grid[0]?.length ?? 0;
  const at = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= w || y >= h) return outOfBoundsMatches;
    return matches(grid[y]?.[x]);
  };
  let mask = 0;
  if (at(gx, gy - 1)) mask |= 1;
  if (at(gx + 1, gy)) mask |= 2;
  if (at(gx, gy + 1)) mask |= 4;
  if (at(gx - 1, gy)) mask |= 8;
  return mask;
}

/**
 * Computes normalized 8-neighbor blob mask for dungeon walls.
 */
export function computeBlobMask8<T>(
  grid: readonly (readonly T[])[],
  gx: number,
  gy: number,
  matches: (tile: T | undefined) => boolean,
  outOfBoundsMatches = true,
): number {
  const h = grid.length;
  const w = grid[0]?.length ?? 0;
  const at = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= w || y >= h) return outOfBoundsMatches;
    return matches(grid[y]?.[x]);
  };

  let raw = 0;
  if (at(gx - 1, gy - 1)) raw |= 1;
  if (at(gx, gy - 1)) raw |= 2;
  if (at(gx + 1, gy - 1)) raw |= 4;
  if (at(gx - 1, gy)) raw |= 8;
  if (at(gx + 1, gy)) raw |= 16;
  if (at(gx - 1, gy + 1)) raw |= 32;
  if (at(gx, gy + 1)) raw |= 64;
  if (at(gx + 1, gy + 1)) raw |= 128;

  return normalizeBlobMask(raw);
}
