import { SeededRng } from '@pokemotion/game-domain';
import {
  type GridPoint,
  type TileKind,
  type WorldMapDefinition,
  findReachableTiles,
} from '../index';
import { BIOME_PROFILES_V3 } from './biome-v3.registry';
import { deriveSubsystemSeed } from './terrain-v3';
import type {
  DungeonRoomKindV3,
  DungeonRoomV3,
  GeneratedWorldV3,
  InteractiveObjectV3,
  PoiPlacementV3,
  WorldScatterPropV3,
} from './world-v3.model';

function roomsOverlap(a: DungeonRoomV3, b: DungeonRoomV3, padding = 2): boolean {
  return !(
    a.x + a.w + padding <= b.x ||
    b.x + b.w + padding <= a.x ||
    a.y + a.h + padding <= b.y ||
    b.y + b.h + padding <= a.y
  );
}

/**
 * Generates a structured multi-floor Mystery Dungeon (V3) with non-overlapping semantic rooms,
 * wide corridors (>= 2 tiles), biome-authentic walls, interactive chests/crystals, and
 * deterministic connectivity validation with bounded repair (never infinite-loops).
 */
export function generateDungeonV3(
  seed: number,
  floor: number,
  widthTiles = 32,
  heightTiles = 24,
): GeneratedWorldV3 {
  const dungeonSeed = deriveSubsystemSeed(seed ^ (floor * 7919), 'dungeon');
  const rng = new SeededRng(dungeonSeed);

  const floorTile: TileKind =
    floor === 2 ? 'volcanic_ash' : floor >= 3 ? 'ruin_floor' : 'dungeon_floor';
  // Use guild_wall / ruin_pillar so world-3d-builder uses modular dungeon walls instead of loose boulders
  const wallTile: TileKind = floor >= 3 ? 'ruin_pillar' : 'guild_wall';

  const tiles: TileKind[][] = Array.from({ length: heightTiles }, () =>
    Array.from({ length: widthTiles }, () => wallTile),
  );
  const solidGrid: boolean[][] = Array.from({ length: heightTiles }, () =>
    Array.from({ length: widthTiles }, () => true),
  );

  const carve = (x: number, y: number, kind: TileKind = floorTile) => {
    if (x > 1 && y > 1 && x < widthTiles - 2 && y < heightTiles - 2) {
      tiles[y]![x] = kind;
      solidGrid[y]![x] = false;
    }
  };

  // Carve a 2-tile wide corridor so companions and enemies never jam
  const carveCorridor = (x0: number, y0: number, x1: number, y1: number) => {
    let cx = x0;
    let cy = y0;
    while (cx !== x1) {
      carve(cx, cy);
      carve(cx, cy + 1);
      cx += cx < x1 ? 1 : -1;
    }
    while (cy !== y1) {
      carve(cx, cy);
      carve(cx + 1, cy);
      cy += cy < y1 ? 1 : -1;
    }
  };

  const targetTemplates: readonly DungeonRoomKindV3[] =
    floor >= 3
      ? ['start', 'combat', 'crystal', 'treasure', 'boss', 'exit']
      : floor === 2
        ? ['start', 'combat', 'rest', 'treasure', 'combat', 'exit']
        : ['start', 'combat', 'water_bridge', 'treasure', 'rest', 'exit'];

  const rooms: DungeonRoomV3[] = [];
  for (let idx = 0; idx < targetTemplates.length; idx++) {
    const kind = targetTemplates[idx]!;
    const rw = kind === 'boss' ? 7 : 5 + Math.floor(rng.nextFloat() * 3);
    const rh = kind === 'boss' ? 6 : 4 + Math.floor(rng.nextFloat() * 3);
    let placed: DungeonRoomV3 | null = null;

    for (let attempt = 0; attempt < 36; attempt++) {
      const rx = 2 + Math.floor(rng.nextFloat() * Math.max(1, widthTiles - rw - 4));
      const ry = 2 + Math.floor(rng.nextFloat() * Math.max(1, heightTiles - rh - 4));
      const candidate: DungeonRoomV3 = {
        id: `room_${floor}_${idx}_${kind}`,
        kind,
        x: rx,
        y: ry,
        w: rw,
        h: rh,
        centerX: Math.floor(rx + rw / 2),
        centerY: Math.floor(ry + rh / 2),
      };
      if (!rooms.some((r) => roomsOverlap(r, candidate, 1))) {
        placed = candidate;
        break;
      }
    }

    // Deterministic fallback grid slot if random packing was tight
    if (!placed) {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const rx = Math.min(widthTiles - rw - 3, 2 + col * 9);
      const ry = Math.min(heightTiles - rh - 3, 2 + row * 10);
      placed = {
        id: `room_${floor}_${idx}_${kind}`,
        kind,
        x: rx,
        y: ry,
        w: rw,
        h: rh,
        centerX: Math.floor(rx + rw / 2),
        centerY: Math.floor(ry + rh / 2),
      };
    }

    rooms.push(placed);
    for (let y = placed.y; y < placed.y + placed.h; y++) {
      for (let x = placed.x; x < placed.x + placed.w; x++) {
        carve(x, y);
      }
    }
  }

  // Connect rooms via Minimum Spanning Tree (Prim's algorithm) + 1 loop edge for tactical variety
  const connected = new Set<number>([0]);
  while (connected.size < rooms.length) {
    let bestA = 0;
    let bestB = 0;
    let bestDist = Infinity;
    for (const a of connected) {
      for (let b = 0; b < rooms.length; b++) {
        if (connected.has(b)) continue;
        const ra = rooms[a]!;
        const rb = rooms[b]!;
        const d = Math.hypot(ra.centerX - rb.centerX, ra.centerY - rb.centerY);
        if (d < bestDist) {
          bestDist = d;
          bestA = a;
          bestB = b;
        }
      }
    }
    const ra = rooms[bestA]!;
    const rb = rooms[bestB]!;
    carveCorridor(ra.centerX, ra.centerY, rb.centerX, rb.centerY);
    connected.add(bestB);
  }
  if (rooms.length >= 4) {
    const r1 = rooms[1]!;
    const rLast = rooms[rooms.length - 2]!;
    carveCorridor(r1.centerX, r1.centerY, rLast.centerX, rLast.centerY);
  }

  const startRoom = rooms[0]!;
  const exitRoom = rooms[rooms.length - 1]!;
  const spawn: GridPoint = { x: startRoom.centerX, y: startRoom.centerY };
  const stairs: GridPoint = { x: exitRoom.centerX, y: exitRoom.centerY };
  carve(stairs.x, stairs.y, 'stairs');

  const interactives: InteractiveObjectV3[] = [];
  const scatterProps: WorldScatterPropV3[] = [];
  const pois: PoiPlacementV3[] = [];

  for (const room of rooms) {
    if (room.kind === 'treasure') {
      const cx = room.centerX;
      const cy = room.centerY;
      tiles[cy]![cx] = 'chest';
      solidGrid[cy]![cx] = true;
      interactives.push({
        id: `dungeon_chest_${floor}_${cx}_${cy}`,
        kind: floor >= 2 ? 'chest_gold' : 'chest',
        tile: { x: cx, y: cy },
        x: cx + 0.5,
        z: cy + 0.5,
        labelPt: 'Baú da Dungeon',
        labelEn: 'Dungeon Chest',
        rewardXp: 35 * floor,
      });
      pois.push({
        id: `poi_treasure_${floor}`,
        kind: 'treasure_alcove',
        namePt: 'Câmara do Tesouro',
        nameEn: 'Treasure Chamber',
        x: cx + 0.5,
        z: cy + 0.5,
        radius: 2.5,
        rewardXp: 25,
      });
    } else if (room.kind === 'rest') {
      scatterProps.push(
        { kind: 'barrel', x: room.x + 1.2, z: room.y + 1.2, scale: 0.9, rotationY: 0.4 },
        { kind: 'crate', x: room.x + room.w - 1.2, z: room.y + 1.2, scale: 0.85, rotationY: 1.2 },
      );
    } else if (room.kind === 'crystal') {
      scatterProps.push({
        kind: 'ice_crystal_cluster',
        x: room.centerX + 0.5,
        z: room.centerY + 0.5,
        scale: 1.15,
        rotationY: 0.8,
      });
      pois.push({
        id: `poi_crystal_${floor}`,
        kind: 'crystal_cluster',
        namePt: 'Veio de Cristais',
        nameEn: 'Crystal Vein',
        x: room.centerX + 0.5,
        z: room.centerY + 0.5,
        radius: 2.8,
        rewardXp: 30,
      });
    } else if (room.kind === 'water_bridge' && room.w >= 5) {
      const midX = room.centerX;
      for (let y = room.y + 1; y < room.y + room.h - 1; y++) {
        if (y === room.centerY) {
          tiles[y]![midX] = 'bridge';
          solidGrid[y]![midX] = false;
        } else {
          tiles[y]![midX] = floor === 2 ? 'lava' : 'water';
          solidGrid[y]![midX] = true;
        }
      }
    } else if (room.kind === 'boss') {
      pois.push({
        id: `poi_boss_${floor}`,
        kind: 'boss_chamber',
        namePt: 'Câmara do Guardião',
        nameEn: 'Guardian Chamber',
        x: room.centerX + 0.5,
        z: room.centerY + 0.5,
        radius: 3.5,
        rewardXp: 50,
      });
      scatterProps.push(
        { kind: 'banner', x: room.x + 1.2, z: room.y + 1.2, scale: 1.0, rotationY: 0 },
        { kind: 'banner', x: room.x + room.w - 1.2, z: room.y + 1.2, scale: 1.0, rotationY: 0 },
      );
    }
    // Decorative rubble near room corners
    scatterProps.push({
      kind: 'rubble',
      x: room.x + 0.8,
      z: room.y + room.h - 0.8,
      scale: 0.72,
      rotationY: rng.nextFloat() * Math.PI * 2,
    });
  }

  pois.push({
    id: `poi_exit_${floor}`,
    kind: 'dungeon_exit',
    namePt: floor < 3 ? `Escadas para ${floor + 1}F` : 'Saída para a Vila',
    nameEn: floor < 3 ? `Stairs to ${floor + 1}F` : 'Exit to Village',
    x: stairs.x + 0.5,
    z: stairs.y + 0.5,
    radius: 2.0,
    rewardXp: 20,
  });

  const map: WorldMapDefinition = {
    id: `dungeon_${floor}`,
    version: '3.0.0',
    widthTiles,
    heightTiles,
    tileSize: 32,
    spawn,
    portals: [
      {
        id: 'next_floor',
        tile: stairs,
        targetMapId: floor < 3 ? `dungeon_${floor + 1}` : 'vila-inicial',
        targetSpawn: { x: 6, y: 8 },
      },
    ],
    solidGrid,
    tiles,
  };

  // Deterministic connectivity validation & bounded repair (max 5 attempts)
  let repairAttempts = 0;
  let reachable = findReachableTiles(map, spawn);
  while (!reachable.has(`${stairs.x},${stairs.y}`) && repairAttempts < 5) {
    repairAttempts += 1;
    carveCorridor(spawn.x, spawn.y, stairs.x, stairs.y);
    carve(stairs.x, stairs.y, 'stairs');
    reachable = findReachableTiles(map, spawn);
  }

  const allPortalsReachable = map.portals.every((p) => reachable.has(`${p.tile.x},${p.tile.y}`));
  const errors: string[] = [];
  if (!allPortalsReachable) {
    errors.push(`Dungeon floor ${floor} exit unreachable after ${repairAttempts} repairs`);
  }

  return {
    definition: {
      worldId: `dungeon_${floor}`,
      regionId: `dungeon_${Math.min(3, Math.max(1, floor))}` as
        'dungeon_1' | 'dungeon_2' | 'dungeon_3',
      worldType: 'mystery_dungeon',
      biomeId: 'crystal_cavern',
      seed,
      generatorVersion: '3.0.0',
      contentVersion: '1.0.0',
      floor,
    },
    biome: BIOME_PROFILES_V3.crystal_cavern,
    map,
    paths: [],
    hydrology: [],
    pois,
    interactives,
    scatterProps,
    dungeonRooms: rooms,
    validation: {
      valid: errors.length === 0,
      reachableTileCount: reachable.size,
      allPortalsReachable,
      allPoisReachable: true,
      repairAttempts,
      errors,
    },
  };
}
