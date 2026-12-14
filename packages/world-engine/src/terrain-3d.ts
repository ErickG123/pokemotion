import type { WorldMapDefinition } from './index';

export type SurfaceLayerId = 'ground' | 'bridge' | 'elevated' | 'water';

export interface TerrainSample3D {
  readonly height: number;
  readonly surfaceId: SurfaceLayerId;
  readonly walkable: boolean;
}

export interface PoissonPropPlacement {
  readonly kind: 'bush' | 'mushroom' | 'flower_clump' | 'pebble';
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly rotationY: number;
}

function hash2d(ix: number, iz: number, seed: number): number {
  let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

/**
 * Deterministic heightfield shared by both Three.js visual terrain mesh and Rapier3D physics.
 * Ensures spawn, paths, bridges, interiors, and dungeons remain smooth and connected.
 */
export function sampleTerrain3D(
  map: WorldMapDefinition,
  x: number,
  z: number,
  seed = 2002,
): TerrainSample3D {
  const gx = Math.max(0, Math.min(map.widthTiles - 1, Math.floor(x)));
  const gz = Math.max(0, Math.min(map.heightTiles - 1, Math.floor(z)));
  const tile = map.tiles[gz]?.[gx] ?? 'grass';
  const solid = map.solidGrid[gz]?.[gx] ?? false;

  if (tile === 'bridge') {
    return { height: 0.08, surfaceId: 'bridge', walkable: true };
  }
  if (tile === 'water' || tile === 'lava') {
    return { height: -0.26, surfaceId: 'water', walkable: false };
  }
  if (tile === 'cliff_stairs') {
    const fracZ = Math.max(0, Math.min(1, 1 - (z - gz)));
    return { height: fracZ * 0.55, surfaceId: 'elevated', walkable: true };
  }
  if (tile === 'cliff') {
    return { height: 0.55, surfaceId: 'elevated', walkable: false };
  }
  // Elevated plateau north of cliff in 2.5D ref
  if (map.id === 'floresta-verdejante-25d-ref' && gx >= 20 && gx <= 25 && gz <= 5) {
    return { height: 0.55, surfaceId: 'elevated', walkable: !solid };
  }

  // Keep interiors, village, dungeons, paths, spawns, and portals flat for clean navigation
  if (
    map.id.startsWith('interior') ||
    map.id.startsWith('dungeon') ||
    map.id === 'vila-inicial' ||
    tile === 'path' ||
    tile === 'cobble' ||
    tile === 'stairs' ||
    tile === 'wood_floor' ||
    tile === 'carpet'
  ) {
    return { height: 0, surfaceId: 'ground', walkable: !solid };
  }

  // Gentle organic rolling elevation along outer edges, fading to 0 near spawn & paths
  const distSpawn = Math.hypot(x - (map.spawn.x + 0.5), z - (map.spawn.y + 0.5));
  const edgeWeight = Math.min(1, Math.max(0, (distSpawn - 3.2) / 4.5));
  let pathProximity = 1;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nt = map.tiles[gz + dz]?.[gx + dx];
      if (nt === 'path' || nt === 'cobble' || nt === 'bridge') {
        pathProximity = Math.min(pathProximity, 0.35);
      }
    }
  }
  const hill =
    (Math.sin(x * 0.28 + (seed % 17)) * 0.2 +
      Math.cos(z * 0.26 + (seed % 29)) * 0.2 +
      Math.sin((x + z) * 0.55) * 0.08 +
      0.16) *
    edgeWeight *
    pathProximity;

  // Depress slightly adjacent to water banks
  let nearWater = false;
  for (let dz = -1; dz <= 1 && !nearWater; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (map.tiles[gz + dz]?.[gx + dx] === 'water') {
        nearWater = true;
        break;
      }
    }
  }
  const height = nearWater ? -0.04 : Math.max(0, Number(hill.toFixed(3)));
  return { height, surfaceId: 'ground', walkable: !solid };
}

export function generatePoissonVegetation3D(
  map: WorldMapDefinition,
  seed = 2002,
  targetCount = 48,
): PoissonPropPlacement[] {
  if (map.id.startsWith('interior')) return [];
  const placements: PoissonPropPlacement[] = [];
  const minSpacing = 1.6;
  const maxAttempts = targetCount * 6;

  for (let i = 0; i < maxAttempts && placements.length < targetCount; i++) {
    const rx = 1.3 + hash2d(i, 11, seed) * (map.widthTiles - 2.6);
    const rz = 1.3 + hash2d(i, 37, seed) * (map.heightTiles - 2.6);
    const gx = Math.floor(rx);
    const gz = Math.floor(rz);
    const tile = map.tiles[gz]?.[gx];
    const solid = map.solidGrid[gz]?.[gx] ?? true;

    if (
      solid ||
      tile === 'path' ||
      tile === 'bridge' ||
      tile === 'water' ||
      tile === 'lava' ||
      tile === 'stairs' ||
      tile === 'cliff_stairs'
    ) {
      continue;
    }
    if (Math.hypot(rx - (map.spawn.x + 0.5), rz - (map.spawn.y + 0.5)) < 2.5) {
      continue;
    }
    if (placements.some((p) => Math.hypot(p.x - rx, p.z - rz) < minSpacing)) {
      continue;
    }

    const rKind = hash2d(i, 73, seed);
    const kind: PoissonPropPlacement['kind'] = map.id.startsWith('dungeon')
      ? rKind < 0.65
        ? 'pebble'
        : 'mushroom'
      : rKind < 0.35
        ? 'bush'
        : rKind < 0.65
          ? 'flower_clump'
          : rKind < 0.85
            ? 'mushroom'
            : 'pebble';

    placements.push({
      kind,
      x: Number(rx.toFixed(2)),
      z: Number(rz.toFixed(2)),
      scale: Number((0.75 + hash2d(i, 91, seed) * 0.5).toFixed(2)),
      rotationY: Number((hash2d(i, 109, seed) * Math.PI * 2).toFixed(2)),
    });
  }

  return placements;
}
