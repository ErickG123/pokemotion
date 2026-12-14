import type { TileKind, WorldMapDefinition } from '../index';
import type { BiomeIdV3, SurfaceClassV3 } from './world-v3.model';

export type SubsystemRngKind =
  | 'topology'
  | 'terrain'
  | 'hydrology'
  | 'paths'
  | 'structures'
  | 'vegetation'
  | 'encounters'
  | 'dungeon';

const SUBSYSTEM_SALTS: Readonly<Record<SubsystemRngKind, number>> = {
  topology: 0x1b873593,
  terrain: 0x2c9268a1,
  hydrology: 0x3d4f91b7,
  paths: 0x4e71a2c3,
  structures: 0x5f83b4d9,
  vegetation: 0x6a95c5e5,
  encounters: 0x7b07d6f1,
  dungeon: 0x8c19e70d,
};

/**
 * Derives an isolated deterministic seed per generation subsystem so that
 * adding/changing vegetation assets never shifts topology, exits, or objectives.
 */
export function deriveSubsystemSeed(baseSeed: number, subsystem: SubsystemRngKind): number {
  const s = (baseSeed ^ SUBSYSTEM_SALTS[subsystem]) >>> 0;
  return Math.imul(s ^ (s >>> 16), 0x45d9f3b) >>> 0 || 1;
}

function hashGrid(ix: number, iz: number, seed: number): number {
  let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/**
 * Continuous 2D value noise with cubic Hermite interpolation.
 */
export function valueNoise2D(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fz = smoothstep(z - iz);

  const n00 = hashGrid(ix, iz, seed);
  const n10 = hashGrid(ix + 1, iz, seed);
  const n01 = hashGrid(ix, iz + 1, seed);
  const n11 = hashGrid(ix + 1, iz + 1, seed);

  const nx0 = n00 + (n10 - n00) * fx;
  const nx1 = n01 + (n11 - n01) * fx;
  return nx0 + (nx1 - nx0) * fz;
}

/**
 * Multi-octave Fractal Brownian Motion in range [0, 1].
 */
export function fbm2D(x: number, z: number, seed: number, octaves = 3): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += valueNoise2D(x * frequency, z * frequency, seed + i * 97) * amplitude;
    norm += amplitude;
    amplitude *= 0.5;
    frequency *= 2.02;
  }
  return norm > 0 ? value / norm : 0;
}

export function classifyTileToSurfaceV3(tile: TileKind, biomeId?: BiomeIdV3): SurfaceClassV3 {
  switch (tile) {
    case 'path':
      return 'dirt_path';
    case 'cobble':
      return 'cobble';
    case 'sand':
      return 'sand';
    case 'snow':
      return 'snow';
    case 'ice':
      return 'ice';
    case 'swamp':
    case 'swamp_reeds':
      return 'mud_swamp';
    case 'volcanic_ash':
      return 'volcanic_rock';
    case 'water':
      return biomeId === 'coastal_shore' ? 'shallow_water' : 'deep_water';
    case 'lava':
      return 'lava';
    case 'bridge':
      return 'bridge_wood';
    case 'dungeon_floor':
    case 'ruin_floor':
    case 'stairs':
      return 'stone_floor';
    case 'wood_floor':
    case 'carpet':
      return 'wood_floor';
    case 'cliff':
    case 'cliff_stairs':
      return 'cliff_rock';
    default:
      return biomeId === 'snowy_valley'
        ? 'snow'
        : biomeId === 'golden_desert'
          ? 'sand'
          : biomeId === 'volcanic_crater'
            ? 'volcanic_rock'
            : biomeId === 'misty_swamp'
              ? 'mud_swamp'
              : 'grass';
  }
}

export interface TerrainSampleV3 {
  readonly height: number;
  readonly surface: SurfaceClassV3;
  readonly slope: number;
  readonly moisture: number;
  readonly walkable: boolean;
}

export function sampleTerrainV3(
  map: WorldMapDefinition,
  x: number,
  z: number,
  seed: number,
  biomeId: BiomeIdV3 = 'verdant_forest',
  elevationScale = 0.55,
): TerrainSampleV3 {
  const gx = Math.max(0, Math.min(map.widthTiles - 1, Math.floor(x)));
  const gz = Math.max(0, Math.min(map.heightTiles - 1, Math.floor(z)));
  const tile = map.tiles[gz]?.[gx] ?? 'grass';
  const solid = map.solidGrid[gz]?.[gx] ?? false;
  const surface = classifyTileToSurfaceV3(tile, biomeId);
  const terrainSeed = deriveSubsystemSeed(seed, 'terrain');
  const moisture = fbm2D(x * 0.14, z * 0.14, terrainSeed + 313, 2);

  if (tile === 'bridge') {
    return { height: 0.08, surface, slope: 0, moisture: 0.8, walkable: true };
  }
  if (tile === 'water' || tile === 'lava') {
    return { height: -0.24, surface, slope: 0, moisture: 1, walkable: false };
  }
  if (tile === 'ice') {
    return { height: -0.04, surface, slope: 0, moisture: 0.9, walkable: !solid };
  }
  if (tile === 'cliff_stairs') {
    const fracZ = Math.max(0, Math.min(1, 1 - (z - gz)));
    return { height: fracZ * 0.58, surface, slope: 0.58, moisture, walkable: true };
  }
  if (tile === 'cliff') {
    return { height: 0.58, surface, slope: 1.0, moisture, walkable: false };
  }
  if (map.id === 'floresta-verdejante-25d-ref' && gx >= 20 && gx <= 25 && gz <= 5) {
    return { height: 0.58, surface, slope: 0, moisture, walkable: !solid };
  }

  if (
    map.id.startsWith('interior') ||
    map.id.startsWith('dungeon') ||
    map.id === 'vila-inicial' ||
    tile === 'wood_floor' ||
    tile === 'carpet'
  ) {
    return { height: 0, surface, slope: 0, moisture: 0.3, walkable: !solid };
  }

  // Smooth topological weight: flatten gently near spawn, portals, paths, and water banks
  const distSpawn = Math.hypot(x - (map.spawn.x + 0.5), z - (map.spawn.y + 0.5));
  const spawnMask = Math.min(1, Math.max(0, (distSpawn - 2.6) / 3.8));

  let pathFactor = 1;
  let nearWater = false;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nt = map.tiles[gz + dz]?.[gx + dx];
      if (nt === 'path' || nt === 'cobble' || nt === 'bridge' || nt === 'stairs') {
        pathFactor = Math.min(pathFactor, 0.25);
      }
      if (nt === 'water' || nt === 'lava' || nt === 'ice') {
        nearWater = true;
      }
    }
  }
  if (tile === 'path' || tile === 'cobble' || tile === 'stairs') {
    pathFactor = 0.08;
  }

  const edgeDist = Math.min(x, z, map.widthTiles - x, map.heightTiles - z);
  const rimLift = edgeDist < 2.5 ? ((2.5 - edgeDist) / 2.5) * 0.45 : 0;
  const fbm = fbm2D(x * 0.16, z * 0.16, terrainSeed, 3);
  const rawHeight = (fbm * elevationScale + rimLift) * spawnMask * pathFactor;
  const height = nearWater ? Math.min(-0.03, rawHeight * 0.15) : Number(rawHeight.toFixed(3));

  // Estimate local slope via finite difference
  const hDx = fbm2D((x + 0.25) * 0.16, z * 0.16, terrainSeed, 2) * elevationScale;
  const hDz = fbm2D(x * 0.16, (z + 0.25) * 0.16, terrainSeed, 2) * elevationScale;
  const slope = Math.min(1, Math.hypot(hDx - fbm * elevationScale, hDz - fbm * elevationScale) * 2);

  return {
    height,
    surface,
    slope: Number(slope.toFixed(3)),
    moisture: Number(moisture.toFixed(3)),
    walkable: !solid,
  };
}
