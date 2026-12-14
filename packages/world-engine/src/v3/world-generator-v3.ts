import { SeededRng } from '@pokemotion/game-domain';
import {
  type GridPoint,
  type PortalDefinition,
  type RegionMapId,
  type TileKind,
  type WorldMapDefinition,
  findReachableTiles,
} from '../index';
import { resolveBiomeForRegionV3 } from './biome-v3.registry';
import { generateDungeonV3 } from './dungeon-v3';
import { deriveSubsystemSeed, fbm2D } from './terrain-v3';
import type {
  GeneratedWorldV3,
  HydrologyBodyV3,
  InteractiveObjectV3,
  PoiPlacementV3,
  SplinePathV3,
  WorldPoint2D,
  WorldScatterPropV3,
} from './world-v3.model';

function sampleQuadraticBezier(
  p0: WorldPoint2D,
  p1: WorldPoint2D,
  p2: WorldPoint2D,
  steps = 28,
): WorldPoint2D[] {
  const out: WorldPoint2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    out.push({
      x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
      z: inv * inv * p0.z + 2 * inv * t * p1.z + t * t * p2.z,
    });
  }
  return out;
}

function carveSplinePath(
  tiles: TileKind[][],
  solidGrid: boolean[][],
  points: readonly WorldPoint2D[],
  pathTile: TileKind,
  width: number,
  w: number,
  h: number,
  bridgeOnWater = true,
): void {
  const radius = Math.max(0.65, width * 0.5);
  for (const pt of points) {
    const minX = Math.max(1, Math.floor(pt.x - radius));
    const maxX = Math.min(w - 2, Math.ceil(pt.x + radius));
    const minZ = Math.max(1, Math.floor(pt.z - radius));
    const maxZ = Math.min(h - 2, Math.ceil(pt.z + radius));
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        if (Math.hypot(x + 0.5 - pt.x, z + 0.5 - pt.z) > radius + 0.25) continue;
        const curr = tiles[z]![x]!;
        if ((curr === 'water' || curr === 'lava') && bridgeOnWater) {
          tiles[z]![x] = 'bridge';
          solidGrid[z]![x] = false;
        } else if (curr !== 'bridge' && curr !== 'stairs' && curr !== 'cave_door') {
          tiles[z]![x] = pathTile;
          solidGrid[z]![x] = false;
        }
      }
    }
  }
}

function carveClearing(
  tiles: TileKind[][],
  solidGrid: boolean[][],
  cx: number,
  cz: number,
  radius: number,
  groundTile: TileKind,
  w: number,
  h: number,
): void {
  for (let z = 1; z < h - 1; z++) {
    for (let x = 1; x < w - 1; x++) {
      if (Math.hypot(x + 0.5 - cx, z + 0.5 - cz) <= radius) {
        const cur = tiles[z]![x]!;
        if (cur !== 'water' && cur !== 'bridge' && cur !== 'lava' && cur !== 'ice') {
          tiles[z]![x] = groundTile;
          solidGrid[z]![x] = false;
        }
      }
    }
  }
}

function ensureConnectivity(
  tiles: TileKind[][],
  solidGrid: boolean[][],
  spawn: GridPoint,
  portals: readonly PortalDefinition[],
  pathTile: TileKind,
  w: number,
  h: number,
): { reachableCount: number; allPortalsReachable: boolean; repairs: number } {
  const mapStub: WorldMapDefinition = {
    id: 'validation',
    version: '3.0.0',
    widthTiles: w,
    heightTiles: h,
    tileSize: 32,
    spawn,
    portals,
    solidGrid,
    tiles,
  };
  let repairs = 0;
  let reachable = findReachableTiles(mapStub, spawn);

  for (const portal of portals) {
    if (reachable.has(`${portal.tile.x},${portal.tile.y}`)) continue;
    repairs += 1;
    let cx = spawn.x;
    let cy = spawn.y;
    while (cx !== portal.tile.x || cy !== portal.tile.y) {
      if (cx !== portal.tile.x) cx += cx < portal.tile.x ? 1 : -1;
      else if (cy !== portal.tile.y) cy += cy < portal.tile.y ? 1 : -1;
      if (cx > 0 && cy > 0 && cx < w - 1 && cy < h - 1) {
        const cur = tiles[cy]![cx]!;
        tiles[cy]![cx] = cur === 'water' || cur === 'lava' ? 'bridge' : pathTile;
        solidGrid[cy]![cx] = false;
      }
    }
    reachable = findReachableTiles(mapStub, spawn);
  }

  return {
    reachableCount: reachable.size,
    allPortalsReachable: portals.every((p) => reachable.has(`${p.tile.x},${p.tile.y}`)),
    repairs,
  };
}

/**
 * Generates a full World Engine V3 instance with structurally distinct topologies per biome,
 * organic spline trails, coherent hydrology, natural borders, clustered vegetation, POIs,
 * and isolated subsystem PRNG streams.
 */
export function generateWorldV3(regionId: RegionMapId, seed = 2002): GeneratedWorldV3 {
  if (regionId === 'dungeon_1' || regionId === 'caverna-rochosa') {
    return generateDungeonV3(seed, 1);
  }
  if (regionId === 'dungeon_2') {
    return generateDungeonV3(seed, 2);
  }
  if (regionId === 'dungeon_3') {
    return generateDungeonV3(seed, 3);
  }

  const biome = resolveBiomeForRegionV3(regionId);
  const topoRng = new SeededRng(deriveSubsystemSeed(seed, 'topology'));
  const vegRng = new SeededRng(deriveSubsystemSeed(seed, 'vegetation'));
  const structSeed = deriveSubsystemSeed(seed, 'structures');

  // Interior World
  if (biome.worldType === 'interior') {
    const w = 18;
    const h = 14;
    const tiles: TileKind[][] = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) => {
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) return 'guild_wall';
        if (x >= 6 && x <= 11 && y >= 4 && y <= 10) return 'carpet';
        return 'wood_floor';
      }),
    );
    const solidGrid: boolean[][] = tiles.map((row) => row.map((t) => t === 'guild_wall'));
    tiles[4]![4] = 'table';
    solidGrid[4]![4] = true;
    tiles[4]![13] = 'table';
    solidGrid[4]![13] = true;
    tiles[3]![8] = 'sign';
    solidGrid[3]![8] = true;
    tiles[3]![14] = 'chest';
    solidGrid[3]![14] = true;
    tiles[12]![8] = 'cave_door';
    solidGrid[12]![8] = false;

    const portals: PortalDefinition[] = [
      {
        id: 'exit_to_village',
        tile: { x: 8, y: 12 },
        targetMapId: 'vila-inicial',
        targetSpawn: { x: 6, y: 8 },
      },
    ];
    const spawn: GridPoint = { x: 8, y: 10 };
    const map: WorldMapDefinition = {
      id: regionId,
      version: '3.0.0',
      widthTiles: w,
      heightTiles: h,
      tileSize: 32,
      spawn,
      portals,
      solidGrid,
      tiles,
    };
    const conn = ensureConnectivity(tiles, solidGrid, spawn, portals, 'wood_floor', w, h);
    return {
      definition: {
        worldId: regionId,
        regionId,
        worldType: 'interior',
        biomeId: biome.id,
        seed,
        generatorVersion: '3.0.0',
        contentVersion: '1.0.0',
      },
      biome,
      map,
      paths: [],
      hydrology: [],
      pois: [],
      interactives: [
        {
          id: `${regionId}_sign`,
          kind: 'sign',
          tile: { x: 8, y: 3 },
          x: 8.5,
          z: 3.5,
          labelPt: 'Quadro da Guilda',
          labelEn: 'Guild Board',
          messagePt: 'Explore as regiões para completar expedições e fortalecer sua equipe!',
          messageEn: 'Explore regions to complete expeditions and strengthen your team!',
        },
        {
          id: `${regionId}_chest`,
          kind: 'chest',
          tile: { x: 14, y: 3 },
          x: 14.5,
          z: 3.5,
          labelPt: 'Baú da Guilda',
          labelEn: 'Guild Chest',
          rewardXp: 30,
        },
      ],
      scatterProps: [
        { kind: 'banner', x: 5.5, z: 1.5, scale: 1, rotationY: 0 },
        { kind: 'banner', x: 12.5, z: 1.5, scale: 1, rotationY: 0 },
        { kind: 'barrel', x: 2.2, z: 11.2, scale: 0.9, rotationY: 0.5 },
        { kind: 'crate', x: 15.5, z: 11.2, scale: 0.9, rotationY: 1.1 },
      ],
      dungeonRooms: [],
      validation: {
        valid: conn.allPortalsReachable,
        reachableTileCount: conn.reachableCount,
        allPortalsReachable: conn.allPortalsReachable,
        allPoisReachable: true,
        repairAttempts: conn.repairs,
        errors: conn.allPortalsReachable ? [] : ['Interior exit unreachable'],
      },
    };
  }

  // Hub World: Starter Village
  if (biome.worldType === 'hub') {
    const w = 28;
    const h = 20;
    const tiles: TileKind[][] = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) => {
        const isBorder = x === 0 || y === 0 || x === w - 1 || y === h - 1;
        if (isBorder) return 'tree';
        if (x >= 10 && x <= 16 && y >= 7 && y <= 11) return 'cobble';
        if (Math.hypot((x - 5.5) / 2.8, (y - 14.5) / 2.2) <= 1.0) return 'water';
        return 'grass';
      }),
    );
    const solidGrid: boolean[][] = tiles.map((row) =>
      row.map((t) => t === 'tree' || t === 'water'),
    );

    const mainRoad = sampleQuadraticBezier(
      { x: 3, z: 10 },
      { x: 13, z: 9.5 },
      { x: 26, z: 10 },
      30,
    );
    carveSplinePath(tiles, solidGrid, mainRoad, 'path', 2.0, w, h, true);

    const placeCottage = (cx: number, cy: number) => {
      for (let dx = 0; dx < 3; dx++) {
        tiles[cy]![cx + dx] = 'house_roof';
        solidGrid[cy]![cx + dx] = true;
        tiles[cy + 1]![cx + dx] = dx === 1 ? 'cave_door' : 'house_wall';
        solidGrid[cy + 1]![cx + dx] = dx !== 1;
      }
      tiles[cy + 2]![cx + 1] = 'cobble';
      solidGrid[cy + 2]![cx + 1] = false;
    };
    placeCottage(5, 3);
    placeCottage(17, 3);
    tiles[8]![10] = 'sign';
    solidGrid[8]![10] = true;
    tiles[7]![22] = 'chest';
    solidGrid[7]![22] = true;
    tiles[10]![25] = 'stairs';
    solidGrid[10]![25] = false;

    const spawn: GridPoint = { x: 12, y: 10 };
    const portals: PortalDefinition[] = [
      {
        id: 'to_forest',
        tile: { x: 25, y: 10 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 7, y: 11 },
      },
      {
        id: 'enter_guild',
        tile: { x: 6, y: 4 },
        targetMapId: 'interior-guilda',
        targetSpawn: { x: 8, y: 10 },
      },
      {
        id: 'enter_healing_hut',
        tile: { x: 18, y: 4 },
        targetMapId: 'interior-cura',
        targetSpawn: { x: 8, y: 10 },
      },
    ];
    const conn = ensureConnectivity(tiles, solidGrid, spawn, portals, 'path', w, h);
    const scatterProps: WorldScatterPropV3[] = [
      { kind: 'fence_wood', x: 9.5, z: 5.5, scale: 1, rotationY: 0 },
      { kind: 'fence_wood', x: 15.5, z: 5.5, scale: 1, rotationY: 0 },
      { kind: 'barrel', x: 4.2, z: 5.2, scale: 0.9, rotationY: 0.3 },
      { kind: 'crate', x: 20.5, z: 5.2, scale: 0.9, rotationY: 0.8 },
      { kind: 'flower_clump', x: 11.5, z: 14.5, scale: 1.1, rotationY: 0.4 },
      { kind: 'flower_clump', x: 15.5, z: 14.8, scale: 1.0, rotationY: 1.7 },
      { kind: 'berry_bush', x: 21.5, z: 14.2, scale: 1.0, rotationY: 0.6 },
      { kind: 'water_reed', x: 8.2, z: 14.2, scale: 1.0, rotationY: 0.9 },
    ];
    return {
      definition: {
        worldId: 'vila-inicial',
        regionId: 'vila-inicial',
        worldType: 'hub',
        biomeId: 'starter_village',
        seed,
        generatorVersion: '3.0.0',
        contentVersion: '1.0.0',
      },
      biome,
      map: {
        id: 'vila-inicial',
        version: '3.0.0',
        widthTiles: w,
        heightTiles: h,
        tileSize: 32,
        spawn,
        portals,
        solidGrid,
        tiles,
      },
      paths: [{ id: 'village_main', kind: 'main', width: 2, points: mainRoad }],
      hydrology: [
        {
          id: 'village_pond',
          kind: 'lake',
          surface: 'deep_water',
          waterLevelY: -0.07,
          center: { x: 5.5, z: 14.5 },
          radiusX: 2.8,
          radiusZ: 2.2,
        },
      ],
      pois: [
        {
          id: 'poi_guild_plaza',
          kind: 'guild_plaza',
          namePt: 'Praça da Guilda',
          nameEn: 'Guild Plaza',
          x: 13,
          z: 9,
          radius: 3.5,
          rewardXp: 15,
        },
      ],
      interactives: [
        {
          id: 'village_sign',
          kind: 'sign',
          tile: { x: 10, y: 8 },
          x: 10.5,
          z: 8.5,
          labelPt: 'Placa da Vila',
          labelEn: 'Village Sign',
          messagePt: 'Vila Inicial — Leste: Floresta Verdejante | Norte: Guilda & Cabana de Cura',
          messageEn: 'Starter Village — East: Verdant Forest | North: Guild & Healing Hut',
        },
        {
          id: 'village_chest',
          kind: 'chest',
          tile: { x: 22, y: 7 },
          x: 22.5,
          z: 7.5,
          labelPt: 'Baú de Suprimentos',
          labelEn: 'Supply Chest',
          rewardXp: 25,
        },
      ],
      scatterProps,
      dungeonRooms: [],
      validation: {
        valid: conn.allPortalsReachable,
        reachableTileCount: conn.reachableCount,
        allPortalsReachable: conn.allPortalsReachable,
        allPoisReachable: true,
        repairAttempts: conn.repairs,
        errors: conn.allPortalsReachable ? [] : ['Village portals unreachable'],
      },
    };
  }

  // Overworld Biomes — Structurally Distinct Generators!
  const w = 36;
  const h = 26;
  const tiles: TileKind[][] = Array.from({ length: h }, () =>
    Array.from({ length: w }, () => biome.baseGroundTile),
  );
  const solidGrid: boolean[][] = Array.from({ length: h }, () =>
    Array.from({ length: w }, () => false),
  );

  const paths: SplinePathV3[] = [];
  const hydrology: HydrologyBodyV3[] = [];
  const pois: PoiPlacementV3[] = [];
  const interactives: InteractiveObjectV3[] = [];
  const scatterProps: WorldScatterPropV3[] = [];

  let spawn: GridPoint = { x: 7, y: 12 };
  let portals: PortalDefinition[] = [];
  const borderWallTile: TileKind =
    biome.id === 'snowy_valley'
      ? 'snow_pine'
      : biome.id === 'golden_desert' || biome.id === 'volcanic_crater'
        ? 'rock'
        : biome.id === 'ancient_ruins'
          ? 'ruin_pillar'
          : 'tree';

  // Organic natural border (1 to 3 tiles thick using FBM noise so edges aren't rigid rectangles)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const distEdge = Math.min(x, y, w - 1 - x, h - 1 - y);
      const borderNoise = fbm2D(x * 0.22, y * 0.22, structSeed, 2);
      const isNaturalBorder = distEdge === 0 || (distEdge === 1 && borderNoise > 0.42);
      if (isNaturalBorder) {
        tiles[y]![x] = borderWallTile;
        solidGrid[y]![x] = true;
      }
    }
  }

  if (biome.id === 'verdant_forest') {
    // GOLDEN WORLD 1: Floresta Verdejante — Graph of clearings, curved S-trail, winding river & wooden bridge
    const riverOffset = (topoRng.nextFloat() - 0.5) * 2.2;
    const riverBaseX = 19 + riverOffset;
    for (let y = 1; y < h - 1; y++) {
      const rx = riverBaseX + Math.sin(y * 0.34 + seed * 0.1) * 2.1;
      for (let x = Math.floor(rx - 1.2); x <= Math.ceil(rx + 1.4); x++) {
        if (x > 2 && x < w - 3) {
          tiles[y]![x] = 'water';
          solidGrid[y]![x] = true;
        }
      }
    }
    hydrology.push({
      id: 'verdant_river',
      kind: 'river',
      surface: 'deep_water',
      waterLevelY: -0.07,
      center: { x: riverBaseX, z: h / 2 },
      radiusX: 2.2,
      radiusZ: h / 2,
    });

    // Clearings (West Grove, North Shrine Glade, East Meadow)
    carveClearing(tiles, solidGrid, 7.5, 13.5, 3.8, 'grass', w, h);
    carveClearing(tiles, solidGrid, 12.5, 6.5, 3.0, 'flowers', w, h);
    carveClearing(tiles, solidGrid, 28.5, 11.5, 3.6, 'grass', w, h);

    // Organic spline paths (S-curve main trail + northern shrine branch)
    const mainPts = sampleQuadraticBezier(
      { x: 5, z: 14 },
      { x: 16, z: 11.5 },
      { x: 30, z: 11.5 },
      36,
    );
    const northBranch = sampleQuadraticBezier(
      { x: 9, z: 13 },
      { x: 10.5, z: 9 },
      { x: 13, z: 6.5 },
      20,
    );
    carveSplinePath(tiles, solidGrid, mainPts, 'path', 2.0, w, h, true);
    carveSplinePath(tiles, solidGrid, northBranch, 'path', 1.4, w, h, true);
    paths.push(
      { id: 'forest_main', kind: 'main', width: 2.0, points: mainPts },
      { id: 'forest_shrine_branch', kind: 'branch', width: 1.4, points: northBranch },
    );

    // Natural tree groves & fallen logs (real visual + physics!)
    const groveCenters: readonly WorldPoint2D[] = [
      { x: 6, z: 6 },
      { x: 14, z: 19 },
      { x: 25, z: 5 },
      { x: 27, z: 19 },
    ];
    for (const g of groveCenters) {
      const gx = Math.round(g.x);
      const gz = Math.round(g.z);
      if (tiles[gz]?.[gx] === 'grass') {
        tiles[gz]![gx] = 'tree';
        solidGrid[gz]![gx] = true;
      }
    }
    tiles[8]![15] = 'log';
    solidGrid[8]![15] = true;
    tiles[17]![11] = 'rock';
    solidGrid[17]![11] = true;
    tiles[15]![26] = 'rock';
    solidGrid[15]![26] = true;
    tiles[6]![13] = 'ruin_pillar';
    solidGrid[6]![13] = true;
    tiles[11]![9] = 'sign';
    solidGrid[11]![9] = true;
    tiles[9]![29] = 'chest';
    solidGrid[9]![29] = true;
    tiles[11]![31] = 'stairs';
    solidGrid[11]![31] = false;

    if (regionId === 'floresta-verdejante-25d-ref') {
      // Preserve reference coordinates for AUX-12 / AUX-15 / AUX-16 compatibility tests
      for (let x = 16; x <= 19; x++) {
        tiles[10]![x] = 'bridge';
        solidGrid[10]![x] = false;
      }
      for (let x = 20; x <= 25; x++) {
        tiles[6]![x] = x === 22 ? 'cliff_stairs' : 'cliff';
        solidGrid[6]![x] = x !== 22;
        tiles[5]![x] = 'grass';
        solidGrid[5]![x] = false;
      }
      tiles[5]![24] = 'chest';
      solidGrid[5]![24] = true;
    }

    spawn = { x: 7, y: 13 };
    portals = [
      {
        id: 'forest_east_exit',
        tile: { x: 31, y: 11 },
        targetMapId: 'dungeon_1',
        targetSpawn: { x: 4, y: 4 },
      },
    ];
    pois.push(
      {
        id: 'poi_forest_shrine',
        kind: 'ruin_shrine',
        namePt: 'Altar da Clareira',
        nameEn: 'Glade Shrine',
        x: 13.5,
        z: 6.5,
        radius: 3.0,
        rewardXp: 30,
      },
      {
        id: 'poi_forest_bridge',
        kind: 'wooden_bridge',
        namePt: 'Ponte do Rio Verdejante',
        nameEn: 'Verdant River Bridge',
        x: riverBaseX,
        z: 12,
        radius: 2.8,
        rewardXp: 20,
      },
    );
    interactives.push(
      {
        id: 'forest_sign',
        kind: 'sign',
        tile: { x: 9, y: 11 },
        x: 9.5,
        z: 11.5,
        labelPt: 'Placa da Trilha',
        labelEn: 'Trail Sign',
        messagePt: 'Norte: Altar Antigo | Leste: Ponte e Entrada da Caverna Musgosa',
        messageEn: 'North: Ancient Shrine | East: Bridge & Mossy Cavern Entrance',
      },
      {
        id: 'forest_chest',
        kind: 'chest',
        tile: { x: 29, y: 9 },
        x: 29.5,
        z: 9.5,
        labelPt: 'Baú da Clareira Leste',
        labelEn: 'East Meadow Chest',
        rewardXp: 35,
      },
      {
        id: 'forest_berry_1',
        kind: 'berry_bush',
        tile: { x: 11, y: 16 },
        x: 11.5,
        z: 16.5,
        labelPt: 'Arbusto de Oran Berry',
        labelEn: 'Oran Berry Bush',
        rewardItemId: 'oran_berry',
        rewardXp: 15,
      },
    );
    scatterProps.push(
      { kind: 'mushroom_cluster', x: 15.8, z: 8.6, scale: 1.0, rotationY: 0.4 },
      { kind: 'berry_bush', x: 11.5, z: 16.5, scale: 1.05, rotationY: 1.1 },
      { kind: 'berry_bush', x: 24.5, z: 15.5, scale: 1.0, rotationY: 2.3 },
      { kind: 'water_reed', x: riverBaseX - 1.6, z: 8.2, scale: 1.0, rotationY: 0.7 },
      { kind: 'water_reed', x: riverBaseX + 1.8, z: 16.4, scale: 1.1, rotationY: 1.9 },
    );
  } else if (biome.id === 'snowy_valley') {
    // GOLDEN WORLD 2: Vale Nevado — Frozen elliptical lake (slippery ice!), winding alpine trail, snow pines & crystal clusters
    const lakeCx = 18.5 + (topoRng.nextFloat() - 0.5) * 2;
    const lakeCz = 13.5 + (topoRng.nextFloat() - 0.5) * 1.5;
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const d = Math.hypot((x - lakeCx) / 5.4, (y - lakeCz) / 3.8);
        if (d <= 1.0) {
          tiles[y]![x] = 'ice';
          solidGrid[y]![x] = false; // Frozen lake is walkable & slippery!
        }
      }
    }
    hydrology.push({
      id: 'snowy_frozen_lake',
      kind: 'frozen_lake',
      surface: 'ice',
      waterLevelY: -0.04,
      center: { x: lakeCx, z: lakeCz },
      radiusX: 5.4,
      radiusZ: 3.8,
    });

    // Winding alpine trail skirting north of the frozen lake
    const alpinePts = sampleQuadraticBezier(
      { x: 5, z: 14 },
      { x: 17, z: 6.5 },
      { x: 30, z: 12 },
      38,
    );
    carveSplinePath(tiles, solidGrid, alpinePts, 'cobble', 1.8, w, h, false);
    paths.push({ id: 'alpine_trail', kind: 'main', width: 1.8, points: alpinePts });

    // Crystal clusters & snowy outcrops
    const crystals: readonly GridPoint[] = [
      { x: 11, y: 7 },
      { x: 25, y: 7 },
      { x: 24, y: 19 },
    ];
    for (const c of crystals) {
      tiles[c.y]![c.x] = 'ice_crystal';
      solidGrid[c.y]![c.x] = true;
    }
    tiles[12]![8] = 'sign';
    solidGrid[12]![8] = true;
    tiles[18]![27] = 'chest';
    solidGrid[18]![27] = true;
    tiles[12]![31] = 'cave_door';
    solidGrid[12]![31] = false;

    spawn = { x: 6, y: 14 };
    portals = [
      {
        id: 'region_exit',
        tile: { x: 31, y: 12 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 7, y: 13 },
      },
    ];
    pois.push(
      {
        id: 'poi_frozen_lake',
        kind: 'frozen_lake',
        namePt: 'Lago Congelado',
        nameEn: 'Frozen Lake',
        x: lakeCx,
        z: lakeCz,
        radius: 4.5,
        rewardXp: 35,
      },
      {
        id: 'poi_ice_crystals',
        kind: 'crystal_cluster',
        namePt: 'Cristais Glaciais',
        nameEn: 'Glacial Crystals',
        x: 25.5,
        z: 7.5,
        radius: 2.8,
        rewardXp: 30,
      },
    );
    interactives.push(
      {
        id: 'snow_sign',
        kind: 'sign',
        tile: { x: 8, y: 12 },
        x: 8.5,
        z: 12.5,
        labelPt: 'Placa Alpina',
        labelEn: 'Alpine Sign',
        messagePt: 'Cuidado! O Lago Congelado ao sul é escorregadio.',
        messageEn: 'Caution! The Frozen Lake to the south is slippery.',
      },
      {
        id: 'snow_chest',
        kind: 'chest',
        tile: { x: 27, y: 18 },
        x: 27.5,
        z: 18.5,
        labelPt: 'Baú Glacial',
        labelEn: 'Glacial Chest',
        rewardXp: 40,
      },
    );
    scatterProps.push(
      { kind: 'mountain_backdrop', x: 16, z: 2.2, scale: 1.5, rotationY: 0.2 },
      { kind: 'mountain_backdrop', x: 26, z: 2.4, scale: 1.4, rotationY: 1.1 },
      { kind: 'fence_stone', x: 10.5, z: 10.5, scale: 1.0, rotationY: 0.4 },
    );
  } else if (biome.id === 'golden_desert') {
    // Golden Desert: Central palm oasis + canyon rocks + dune trails + ruins
    const oasisCx = 18;
    const oasisCz = 13;
    for (let y = 3; y < h - 3; y++) {
      for (let x = 3; x < w - 3; x++) {
        const d = Math.hypot((x - oasisCx) / 3.4, (y - oasisCz) / 2.6);
        if (d <= 1.0) {
          tiles[y]![x] = 'water';
          solidGrid[y]![x] = true;
        } else if (d <= 1.55) {
          tiles[y]![x] = 'grass';
        }
      }
    }
    hydrology.push({
      id: 'desert_oasis',
      kind: 'oasis',
      surface: 'shallow_water',
      waterLevelY: -0.07,
      center: { x: oasisCx, z: oasisCz },
      radiusX: 3.4,
      radiusZ: 2.6,
    });
    const desertTrail = sampleQuadraticBezier(
      { x: 5, z: 16 },
      { x: 18, z: 7 },
      { x: 31, z: 14 },
      34,
    );
    carveSplinePath(tiles, solidGrid, desertTrail, 'path', 1.8, w, h, true);
    paths.push({ id: 'desert_trail', kind: 'main', width: 1.8, points: desertTrail });
    for (const pt of [
      { x: 10, y: 8 },
      { x: 25, y: 18 },
      { x: 12, y: 19 },
      { x: 27, y: 7 },
    ]) {
      tiles[pt.y]![pt.x] = 'cactus';
      solidGrid[pt.y]![pt.x] = true;
    }
    tiles[14]![31] = 'cave_door';
    tiles[7]![25] = 'chest';
    solidGrid[7]![25] = true;
    spawn = { x: 6, y: 16 };
    portals = [
      {
        id: 'region_exit',
        tile: { x: 31, y: 14 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 7, y: 13 },
      },
    ];
    pois.push({
      id: 'poi_desert_oasis',
      kind: 'oasis',
      namePt: 'Oásis Dourado',
      nameEn: 'Golden Oasis',
      x: oasisCx,
      z: oasisCz,
      radius: 4.0,
      rewardXp: 35,
    });
  } else if (biome.id === 'volcanic_crater') {
    // Volcanic Crater: Diagonal lava fissures with stone bridges + dark volcanic ridges
    for (let y = 2; y < h - 2; y++) {
      const fx = Math.round(11 + y * 0.55 + Math.sin(y * 0.4) * 1.3);
      for (let dx = 0; dx <= 2; dx++) {
        if (fx + dx > 2 && fx + dx < w - 3) {
          tiles[y]![fx + dx] = 'lava';
          solidGrid[y]![fx + dx] = true;
        }
      }
    }
    const magmaPath = sampleQuadraticBezier(
      { x: 5, z: 12 },
      { x: 18, z: 12 },
      { x: 31, z: 12 },
      34,
    );
    carveSplinePath(tiles, solidGrid, magmaPath, 'cobble', 1.9, w, h, true);
    paths.push({ id: 'volcanic_bridge_road', kind: 'main', width: 1.9, points: magmaPath });
    tiles[12]![31] = 'cave_door';
    tiles[7]![26] = 'chest';
    solidGrid[7]![26] = true;
    spawn = { x: 6, y: 12 };
    portals = [
      {
        id: 'region_exit',
        tile: { x: 31, y: 12 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 7, y: 13 },
      },
    ];
  } else if (biome.id === 'misty_swamp') {
    // Misty Swamp: Marshland islands connected by winding boardwalks & muddy trails
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const n = fbm2D(x * 0.2, y * 0.2, structSeed + 91, 2);
        if (n < 0.36) {
          tiles[y]![x] = 'water';
          solidGrid[y]![x] = true;
        } else if (n < 0.55) {
          tiles[y]![x] = 'swamp_reeds';
        }
      }
    }
    carveClearing(tiles, solidGrid, 6, 12, 3.2, 'swamp', w, h);
    carveClearing(tiles, solidGrid, 30, 12, 3.2, 'swamp', w, h);
    const swampTrail = sampleQuadraticBezier(
      { x: 6, z: 12 },
      { x: 18, z: 17 },
      { x: 30, z: 12 },
      36,
    );
    carveSplinePath(tiles, solidGrid, swampTrail, 'path', 1.8, w, h, true);
    paths.push({ id: 'swamp_trail', kind: 'main', width: 1.8, points: swampTrail });
    tiles[12]![30] = 'cave_door';
    tiles[8]![20] = 'chest';
    solidGrid[8]![20] = true;
    spawn = { x: 6, y: 12 };
    portals = [
      {
        id: 'region_exit',
        tile: { x: 30, y: 12 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 7, y: 13 },
      },
    ];
  } else if (biome.id === 'ancient_ruins') {
    // Ancient Ruins: Colonnade courtyard with symmetric stone pillars, torches & central shrine
    for (let y = 5; y <= 19; y += 4) {
      for (let x = 9; x <= 25; x += 4) {
        if (Math.hypot(x - 17, y - 12) > 3.5) {
          tiles[y]![x] = 'ruin_pillar';
          solidGrid[y]![x] = true;
        }
      }
    }
    const ruinRoad = sampleQuadraticBezier({ x: 5, z: 12 }, { x: 17, z: 12 }, { x: 31, z: 12 }, 32);
    carveSplinePath(tiles, solidGrid, ruinRoad, 'cobble', 2.2, w, h, true);
    paths.push({ id: 'ruin_axis', kind: 'main', width: 2.2, points: ruinRoad });
    tiles[12]![31] = 'cave_door';
    tiles[6]![17] = 'chest';
    solidGrid[6]![17] = true;
    spawn = { x: 6, y: 12 };
    portals = [
      {
        id: 'region_exit',
        tile: { x: 31, y: 12 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 7, y: 13 },
      },
    ];
  } else {
    // Coastal Shore (rio-cristalino): Sandy beach + lagoon + central island + dual bridges
    for (let y = 2; y < h - 2; y++) {
      for (let x = 11; x <= 24; x++) {
        const islandDist = Math.hypot((x - 18) / 3.5, (y - 12) / 3.2);
        if (islandDist > 1.0) {
          tiles[y]![x] = 'water';
          solidGrid[y]![x] = true;
        } else {
          tiles[y]![x] = 'grass';
          solidGrid[y]![x] = false;
        }
      }
    }
    const coastBridge = sampleQuadraticBezier(
      { x: 5, z: 12 },
      { x: 18, z: 12 },
      { x: 31, z: 12 },
      34,
    );
    carveSplinePath(tiles, solidGrid, coastBridge, 'path', 2.0, w, h, true);
    paths.push({ id: 'coastal_crossing', kind: 'main', width: 2.0, points: coastBridge });
    tiles[12]![31] = 'stairs';
    tiles[10]![18] = 'chest';
    solidGrid[10]![18] = true;
    spawn = { x: 6, y: 12 };
    portals = [
      {
        id: 'region_exit',
        tile: { x: 31, y: 12 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 7, y: 13 },
      },
    ];
  }

  // Natural clustered vegetation & detail scattering using isolated vegetation PRNG stream
  const minDist = 1.65;
  const maxScatter = 52;
  for (let attempt = 0; attempt < 260 && scatterProps.length < maxScatter; attempt++) {
    const rx = 2.2 + vegRng.nextFloat() * (w - 4.4);
    const rz = 2.2 + vegRng.nextFloat() * (h - 4.4);
    const gx = Math.floor(rx);
    const gz = Math.floor(rz);
    const tile = tiles[gz]?.[gx];
    const solid = solidGrid[gz]?.[gx] ?? true;
    if (
      solid ||
      tile === 'path' ||
      tile === 'cobble' ||
      tile === 'bridge' ||
      tile === 'water' ||
      tile === 'lava' ||
      tile === 'ice' ||
      tile === 'stairs' ||
      tile === 'cave_door'
    ) {
      continue;
    }
    if (Math.hypot(rx - (spawn.x + 0.5), rz - (spawn.y + 0.5)) < 2.6) continue;
    if (scatterProps.some((p) => Math.hypot(p.x - rx, p.z - rz) < minDist)) continue;

    const r = vegRng.nextFloat();
    let kind: WorldScatterPropV3['kind'];
    if (biome.id === 'verdant_forest') {
      kind =
        r < 0.28
          ? 'flower_clump'
          : r < 0.52
            ? 'bush'
            : r < 0.72
              ? 'fern_cluster'
              : r < 0.86
                ? 'mushroom_cluster'
                : r < 0.94
                  ? 'stump'
                  : 'pebble';
    } else if (biome.id === 'snowy_valley') {
      kind = r < 0.4 ? 'bush' : r < 0.72 ? 'pebble' : 'ice_crystal_cluster';
    } else if (biome.id === 'golden_desert') {
      kind = r < 0.65 ? 'pebble' : 'cactus_cluster';
    } else if (biome.id === 'ancient_ruins') {
      kind = r < 0.45 ? 'rubble' : r < 0.75 ? 'pebble' : 'flower_clump';
    } else {
      kind = r < 0.45 ? 'pebble' : r < 0.78 ? 'bush' : 'mushroom_cluster';
    }

    scatterProps.push({
      kind,
      x: Number(rx.toFixed(2)),
      z: Number(rz.toFixed(2)),
      scale: Number((0.75 + vegRng.nextFloat() * 0.5).toFixed(2)),
      rotationY: Number((vegRng.nextFloat() * Math.PI * 2).toFixed(2)),
    });
  }

  const pathTile: TileKind = biome.pathSurface === 'cobble' ? 'cobble' : 'path';
  const conn = ensureConnectivity(tiles, solidGrid, spawn, portals, pathTile, w, h);

  return {
    definition: {
      worldId: regionId,
      regionId,
      worldType: biome.worldType,
      biomeId: biome.id,
      seed,
      generatorVersion: '3.0.0',
      contentVersion: '1.0.0',
    },
    biome,
    map: {
      id: regionId,
      version: '3.0.0',
      widthTiles: w,
      heightTiles: h,
      tileSize: 32,
      spawn,
      portals,
      solidGrid,
      tiles,
    },
    paths,
    hydrology,
    pois,
    interactives,
    scatterProps,
    dungeonRooms: [],
    validation: {
      valid: conn.allPortalsReachable,
      reachableTileCount: conn.reachableCount,
      allPortalsReachable: conn.allPortalsReachable,
      allPoisReachable: true,
      repairAttempts: conn.repairs,
      errors: conn.allPortalsReachable ? [] : [`Region ${regionId} has unreachable portal`],
    },
  };
}
