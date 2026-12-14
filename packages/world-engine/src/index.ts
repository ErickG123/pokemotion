import { SeededRng, type WorldBounds } from '@pokemotion/game-domain';

export type TileKind =
  | 'grass'
  | 'tall_grass'
  | 'flowers'
  | 'sand'
  | 'cobble'
  | 'path'
  | 'water'
  | 'bridge'
  | 'tree'
  | 'rock'
  | 'log'
  | 'dungeon_floor'
  | 'stairs'
  | 'wood_floor'
  | 'carpet'
  | 'house_wall'
  | 'house_roof'
  | 'guild_wall'
  | 'table'
  | 'cactus'
  | 'snow'
  | 'ice'
  | 'snow_pine'
  | 'ice_crystal'
  | 'volcanic_ash'
  | 'lava'
  | 'swamp'
  | 'swamp_reeds'
  | 'ruin_floor'
  | 'ruin_pillar'
  | 'chest'
  | 'sign'
  | 'cave_door'
  | 'cliff'
  | 'cliff_stairs';

export interface GridPoint {
  readonly x: number;
  readonly y: number;
}

export interface PortalDefinition {
  readonly id: string;
  readonly tile: GridPoint;
  readonly targetMapId: string;
  readonly targetSpawn: GridPoint;
}

export interface WorldMapDefinition {
  readonly id: string;
  readonly version: string;
  readonly widthTiles: number;
  readonly heightTiles: number;
  readonly tileSize: number;
  readonly spawn: GridPoint;
  readonly portals: readonly PortalDefinition[];
  readonly solidGrid: readonly (readonly boolean[])[];
  readonly tiles: readonly (readonly TileKind[])[];
}

export interface ZoneDescriptor {
  readonly id: string;
  readonly bounds: WorldBounds;
}

export interface MapValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

export function isWalkable(map: WorldMapDefinition, gx: number, gy: number): boolean {
  if (gx < 0 || gy < 0 || gx >= map.widthTiles || gy >= map.heightTiles) {
    return false;
  }
  return !(map.solidGrid[gy]?.[gx] ?? true);
}

export function findReachableTiles(map: WorldMapDefinition, start: GridPoint): Set<string> {
  const visited = new Set<string>();
  if (!isWalkable(map, start.x, start.y)) {
    return visited;
  }
  const queue: GridPoint[] = [start];
  visited.add(`${start.x},${start.y}`);

  const dirs: readonly GridPoint[] = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const d of dirs) {
      const nx = curr.x + d.x;
      const ny = curr.y + d.y;
      const key = `${nx},${ny}`;
      if (!visited.has(key) && isWalkable(map, nx, ny)) {
        visited.add(key);
        queue.push({ x: nx, y: ny });
      }
    }
  }
  return visited;
}

export function validateWorldMap(map: WorldMapDefinition): MapValidationResult {
  const errors: string[] = [];
  if (!isWalkable(map, map.spawn.x, map.spawn.y)) {
    errors.push(`Spawn (${map.spawn.x},${map.spawn.y}) is blocked`);
  }
  const reachable = findReachableTiles(map, map.spawn);
  for (const portal of map.portals) {
    if (!reachable.has(`${portal.tile.x},${portal.tile.y}`)) {
      errors.push(`Portal "${portal.id}" at (${portal.tile.x},${portal.tile.y}) is unreachable`);
    }
  }
  return { valid: errors.length === 0, errors };
}

export function findAStarPath(
  map: WorldMapDefinition,
  start: GridPoint,
  goal: GridPoint,
  maxIterations = 400,
): GridPoint[] {
  if (!isWalkable(map, goal.x, goal.y)) {
    return [];
  }
  const key = (p: GridPoint) => `${p.x},${p.y}`;
  const open: GridPoint[] = [start];
  const cameFrom = new Map<string, GridPoint>();
  const gScore = new Map<string, number>([[key(start), 0]]);
  const fScore = new Map<string, number>([
    [key(start), Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y)],
  ]);
  const closed = new Set<string>();

  const dirs: readonly GridPoint[] = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];

  let iter = 0;
  while (open.length > 0 && iter < maxIterations) {
    iter += 1;
    let bestIdx = 0;
    let bestF = fScore.get(key(open[0]!)) ?? Infinity;
    for (let i = 1; i < open.length; i++) {
      const f = fScore.get(key(open[i]!)) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        bestIdx = i;
      }
    }
    const current = open.splice(bestIdx, 1)[0]!;
    const currKey = key(current);
    if (current.x === goal.x && current.y === goal.y) {
      const path: GridPoint[] = [current];
      let walkKey = currKey;
      while (cameFrom.has(walkKey)) {
        const prev = cameFrom.get(walkKey)!;
        path.unshift(prev);
        walkKey = key(prev);
      }
      return path;
    }
    closed.add(currKey);

    for (const d of dirs) {
      const neighbor = { x: current.x + d.x, y: current.y + d.y };
      const nKey = key(neighbor);
      if (closed.has(nKey) || !isWalkable(map, neighbor.x, neighbor.y)) continue;
      const tentativeG = (gScore.get(currKey) ?? Infinity) + 1;
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, current);
        gScore.set(nKey, tentativeG);
        fScore.set(
          nKey,
          tentativeG + Math.abs(goal.x - neighbor.x) + Math.abs(goal.y - neighbor.y),
        );
        if (!open.some((p) => p.x === neighbor.x && p.y === neighbor.y)) {
          open.push(neighbor);
        }
      }
    }
  }
  return [];
}

export function createVillageMap(): WorldMapDefinition {
  const w = 24;
  const h = 16;
  const tiles: TileKind[][] = [];
  const solidGrid: boolean[][] = [];

  for (let y = 0; y < h; y++) {
    const rowT: TileKind[] = [];
    const rowS: boolean[] = [];
    for (let x = 0; x < w; x++) {
      const border = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const lake = x >= 3 && x <= 6 && y >= 10 && y <= 13;
      const road = y === 8 && x >= 2 && x <= 22;
      if (border) {
        rowT.push('tree');
        rowS.push(true);
      } else if (lake) {
        rowT.push('water');
        rowS.push(true);
      } else if (road) {
        rowT.push('path');
        rowS.push(false);
      } else {
        rowT.push('grass');
        rowS.push(false);
      }
    }
    tiles.push(rowT);
    solidGrid.push(rowS);
  }

  // Village cottages (Puny World CC0 roof + wall), guild door, healing door, signpost & supply chest
  const placeCottage = (cx: number, cy: number, targetInterior: string) => {
    for (let dx = 0; dx < 3; dx++) {
      tiles[cy]![cx + dx] = 'house_roof';
      solidGrid[cy]![cx + dx] = true;
      tiles[cy + 1]![cx + dx] = dx === 1 ? 'cave_door' : 'house_wall';
      solidGrid[cy + 1]![cx + dx] = dx !== 1;
    }
    tiles[cy + 2]![cx + 1] = 'cobble';
    solidGrid[cy + 2]![cx + 1] = false;
    void targetInterior;
  };
  placeCottage(4, 3, 'interior-guilda');
  placeCottage(13, 3, 'interior-cura');
  tiles[7]![9] = 'sign';
  solidGrid[7]![9] = true;
  tiles[6]![18] = 'chest';
  solidGrid[6]![18] = true;
  tiles[8]![22] = 'stairs';
  return {
    id: 'vila-inicial',
    version: '2.0.0',
    widthTiles: w,
    heightTiles: h,
    tileSize: 32,
    spawn: { x: 6, y: 8 },
    portals: [
      {
        id: 'to_forest',
        tile: { x: 22, y: 8 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 8, y: 10 },
      },
      {
        id: 'enter_guild',
        tile: { x: 5, y: 4 },
        targetMapId: 'interior-guilda',
        targetSpawn: { x: 8, y: 11 },
      },
      {
        id: 'enter_healing_hut',
        tile: { x: 14, y: 4 },
        targetMapId: 'interior-cura',
        targetSpawn: { x: 8, y: 11 },
      },
    ],
    solidGrid,
    tiles,
  };
}

export interface FlorestaVerdejanteMap extends WorldMapDefinition {
  readonly namePt: string;
  readonly nameEn: string;
  readonly treeTrunks: readonly GridPoint[];
}

export function createFlorestaVerdejanteMap(seed = 2002): FlorestaVerdejanteMap {
  const w = 32;
  const h = 22;
  const rng = new SeededRng(seed);
  const tiles: TileKind[][] = [];
  const solidGrid: boolean[][] = [];
  const treeTrunks: GridPoint[] = [];

  for (let y = 0; y < h; y++) {
    const rowT: TileKind[] = [];
    const rowS: boolean[] = [];
    const riverCenter = Math.round(17 + Math.sin(y * 0.42) * 1.4);
    for (let x = 0; x < w; x++) {
      const isBorder = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const isRiver = !isBorder && x >= riverCenter && x <= riverCenter + 2;
      const isBridge = isRiver && (y === 10 || y === 11);
      const trailY = Math.round(10 + Math.sin(x * 0.25) * 0.9);
      const isApproachToBridge = !isBorder && (y === 10 || y === 11) && x >= 14 && x <= 22;
      const isMainTrail = !isBorder && x >= 3 && x <= 28 && y === trailY;
      const isNorthBranch = !isBorder && x === 8 && y >= 5 && y <= 14;
      const isEastBranch = !isBorder && x === 24 && y >= 5 && y <= 15;
      const isPath = isMainTrail || isApproachToBridge || isNorthBranch || isEastBranch;

      const isClearing = Math.hypot(x - 8, y - 10) <= 2.6 || Math.hypot(x - 24, y - 10) <= 2.2;
      const isTreeCluster =
        !isBorder &&
        !isPath &&
        !isRiver &&
        !isClearing &&
        ((x === 5 && y === 5) ||
          (x === 12 && y === 4) ||
          (x === 13 && y === 16) ||
          (x === 22 && y === 4) ||
          (x === 27 && y === 16) ||
          (x === 6 && y === 15));
      const isRock =
        !isBorder &&
        !isPath &&
        !isRiver &&
        !isClearing &&
        ((x === 11 && y === 13) || (x === 23 && y === 13));
      const isLog = !isBorder && !isPath && !isRiver && !isClearing && x === 14 && y === 7;

      if (isBorder || isTreeCluster) {
        rowT.push('tree');
        rowS.push(true);
        if (!isBorder) treeTrunks.push({ x, y });
      } else if (isBridge) {
        rowT.push('bridge');
        rowS.push(false);
      } else if (isRiver) {
        rowT.push('water');
        rowS.push(true);
      } else if (isRock) {
        rowT.push('rock');
        rowS.push(true);
      } else if (isLog) {
        rowT.push('log');
        rowS.push(true);
      } else if (isPath) {
        rowT.push('path');
        rowS.push(false);
      } else {
        const r = rng.nextFloat();
        rowT.push(r < 0.09 ? 'flowers' : r < 0.24 ? 'tall_grass' : 'grass');
        rowS.push(false);
      }
    }
    tiles.push(rowT);
    solidGrid.push(rowS);
  }

  return {
    id: 'floresta_verdejante',
    namePt: 'Floresta Verdejante',
    nameEn: 'Verdant Forest',
    version: '2.0.0',
    widthTiles: w,
    heightTiles: h,
    tileSize: 32,
    spawn: { x: 8, y: 10 },
    portals: [
      {
        id: 'forest_east_exit',
        tile: { x: 27, y: 10 },
        targetMapId: 'dungeon_1',
        targetSpawn: { x: 2, y: 2 },
      },
    ],
    solidGrid,
    tiles,
    treeTrunks,
  };
}

export type RegionMapId =
  | 'vila-inicial'
  | 'floresta-verdejante'
  | 'floresta-verdejante-25d-ref'
  | 'clareira-dos-ventos'
  | 'rio-cristalino'
  | 'caverna-rochosa'
  | 'deserto-dourado'
  | 'vale-nevado'
  | 'cratera-vulcanica'
  | 'pantano-nebuloso'
  | 'ruinas-antigas'
  | 'interior-guilda'
  | 'interior-cura'
  | 'interior-treino'
  | 'dungeon_1'
  | 'dungeon_2'
  | 'dungeon_3';

export interface RegionMetadata {
  readonly id: RegionMapId;
  readonly category: 'biome' | 'interior' | 'dungeon';
  readonly namePt: string;
  readonly nameEn: string;
  readonly baseGround: TileKind;
}

export const REGION_CATALOG: readonly RegionMetadata[] = [
  {
    id: 'vila-inicial',
    category: 'biome',
    namePt: 'Vila Inicial',
    nameEn: 'Starter Village',
    baseGround: 'grass',
  },
  {
    id: 'floresta-verdejante',
    category: 'biome',
    namePt: 'Floresta Verdejante',
    nameEn: 'Verdant Forest',
    baseGround: 'grass',
  },
  {
    id: 'floresta-verdejante-25d-ref',
    category: 'biome',
    namePt: 'Floresta Verdejante (Ref. 2.5D)',
    nameEn: 'Verdant Forest (2.5D Ref)',
    baseGround: 'grass',
  },
  {
    id: 'clareira-dos-ventos',
    category: 'biome',
    namePt: 'Clareira dos Ventos',
    nameEn: 'Windy Clearing',
    baseGround: 'grass',
  },
  {
    id: 'rio-cristalino',
    category: 'biome',
    namePt: 'Rio Cristalino',
    nameEn: 'Crystal River',
    baseGround: 'grass',
  },
  {
    id: 'deserto-dourado',
    category: 'biome',
    namePt: 'Deserto Dourado',
    nameEn: 'Golden Desert',
    baseGround: 'sand',
  },
  {
    id: 'vale-nevado',
    category: 'biome',
    namePt: 'Vale Nevado',
    nameEn: 'Snowy Valley',
    baseGround: 'snow',
  },
  {
    id: 'cratera-vulcanica',
    category: 'biome',
    namePt: 'Cratera Vulcanica',
    nameEn: 'Volcanic Crater',
    baseGround: 'volcanic_ash',
  },
  {
    id: 'pantano-nebuloso',
    category: 'biome',
    namePt: 'Pantano Nebuloso',
    nameEn: 'Misty Swamp',
    baseGround: 'swamp',
  },
  {
    id: 'ruinas-antigas',
    category: 'biome',
    namePt: 'Ruinas Antigas',
    nameEn: 'Ancient Ruins',
    baseGround: 'ruin_floor',
  },
  {
    id: 'interior-guilda',
    category: 'interior',
    namePt: 'Guilda dos Exploradores',
    nameEn: 'Explorers Guild',
    baseGround: 'wood_floor',
  },
  {
    id: 'interior-cura',
    category: 'interior',
    namePt: 'Cabana de Cura',
    nameEn: 'Healing Hut',
    baseGround: 'wood_floor',
  },
  {
    id: 'interior-treino',
    category: 'interior',
    namePt: 'Dojo de Treino',
    nameEn: 'Training Dojo',
    baseGround: 'wood_floor',
  },
  {
    id: 'dungeon_1',
    category: 'dungeon',
    namePt: 'Caverna Musgosa (1F)',
    nameEn: 'Mossy Cavern (1F)',
    baseGround: 'dungeon_floor',
  },
  {
    id: 'dungeon_2',
    category: 'dungeon',
    namePt: 'Abismo de Brasas (2F)',
    nameEn: 'Ember Abyss (2F)',
    baseGround: 'volcanic_ash',
  },
  {
    id: 'dungeon_3',
    category: 'dungeon',
    namePt: 'Santuario Gelido (3F)',
    nameEn: 'Frost Sanctum (3F)',
    baseGround: 'ruin_floor',
  },
];

function createInteriorMap(
  regionId: 'interior-guilda' | 'interior-cura' | 'interior-treino',
): WorldMapDefinition {
  const w = 18;
  const h = 14;
  const tiles: TileKind[][] = [];
  const solidGrid: boolean[][] = [];
  for (let y = 0; y < h; y++) {
    const rowT: TileKind[] = [];
    const rowS: boolean[] = [];
    for (let x = 0; x < w; x++) {
      const border = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const isCarpet = !border && x >= 6 && x <= 11 && y >= 4 && y <= 10;
      const isTable =
        (x === 4 && y === 4) ||
        (x === 13 && y === 4) ||
        (x === 8 && y === 5 && regionId === 'interior-guilda');
      if (border) {
        rowT.push('guild_wall');
        rowS.push(true);
      } else if (isTable) {
        rowT.push('table');
        rowS.push(true);
      } else if (isCarpet) {
        rowT.push('carpet');
        rowS.push(false);
      } else {
        rowT.push('wood_floor');
        rowS.push(false);
      }
    }
    tiles.push(rowT);
    solidGrid.push(rowS);
  }
  tiles[12]![8] = 'cave_door';
  solidGrid[12]![8] = false;
  tiles[3]![8] = 'sign';
  solidGrid[3]![8] = true;
  tiles[3]![14] = 'chest';
  solidGrid[3]![14] = true;

  return {
    id: regionId,
    version: '2.0.0',
    widthTiles: w,
    heightTiles: h,
    tileSize: 32,
    spawn: { x: 8, y: 10 },
    portals: [
      {
        id: 'exit_to_village',
        tile: { x: 8, y: 12 },
        targetMapId: 'vila-inicial',
        targetSpawn: { x: 6, y: 8 },
      },
    ],
    solidGrid,
    tiles,
  };
}

function createThemedBiomeMap(
  regionId:
    'deserto-dourado' | 'vale-nevado' | 'cratera-vulcanica' | 'pantano-nebuloso' | 'ruinas-antigas',
  seed: number,
): WorldMapDefinition {
  const w = 32;
  const h = 22;
  const rng = new SeededRng(seed);
  const tiles: TileKind[][] = [];
  const solidGrid: boolean[][] = [];

  const theme = {
    'deserto-dourado': {
      wall: 'rock' as TileKind,
      ground: 'sand' as TileKind,
      accent: 'sand' as TileKind,
      prop: 'cactus' as TileKind,
      hazard: 'water' as TileKind,
    },
    'vale-nevado': {
      wall: 'snow_pine' as TileKind,
      ground: 'snow' as TileKind,
      accent: 'ice' as TileKind,
      prop: 'ice_crystal' as TileKind,
      hazard: 'water' as TileKind,
    },
    'cratera-vulcanica': {
      wall: 'rock' as TileKind,
      ground: 'volcanic_ash' as TileKind,
      accent: 'cobble' as TileKind,
      prop: 'rock' as TileKind,
      hazard: 'lava' as TileKind,
    },
    'pantano-nebuloso': {
      wall: 'tree' as TileKind,
      ground: 'swamp' as TileKind,
      accent: 'swamp_reeds' as TileKind,
      prop: 'log' as TileKind,
      hazard: 'water' as TileKind,
    },
    'ruinas-antigas': {
      wall: 'ruin_pillar' as TileKind,
      ground: 'ruin_floor' as TileKind,
      accent: 'cobble' as TileKind,
      prop: 'ruin_pillar' as TileKind,
      hazard: 'water' as TileKind,
    },
  }[regionId];

  for (let y = 0; y < h; y++) {
    const rowT: TileKind[] = [];
    const rowS: boolean[] = [];
    const bandX = Math.round(16 + Math.sin(y * 0.35) * 2);
    for (let x = 0; x < w; x++) {
      const border = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const isHazardBand = !border && x >= bandX && x <= bandX + 2;
      const isBridge = isHazardBand && (y === 10 || y === 11);
      const isMainPath = !border && y === 10 && x >= 3 && x <= 28;
      const isClearing = Math.hypot(x - 6, y - 10) <= 2.4 || Math.hypot(x - 25, y - 10) <= 2.4;

      if (border) {
        rowT.push(theme.wall);
        rowS.push(true);
      } else if (isBridge) {
        rowT.push('bridge');
        rowS.push(false);
      } else if (isHazardBand) {
        rowT.push(theme.hazard);
        rowS.push(true);
      } else if (isMainPath) {
        rowT.push(theme.accent);
        rowS.push(false);
      } else if (
        !isClearing &&
        ((x === 10 && y === 6) || (x === 22 && y === 15) || (x === 12 && y === 15))
      ) {
        rowT.push(theme.prop);
        rowS.push(true);
      } else {
        rowT.push(rng.nextFloat() < 0.16 ? theme.accent : theme.ground);
        rowS.push(false);
      }
    }
    tiles.push(rowT);
    solidGrid.push(rowS);
  }

  tiles[8]![7] = 'sign';
  solidGrid[8]![7] = true;
  tiles[7]![25] = 'chest';
  solidGrid[7]![25] = true;
  tiles[10]![28] = 'cave_door';
  solidGrid[10]![28] = false;

  return {
    id: regionId,
    version: '2.0.0',
    widthTiles: w,
    heightTiles: h,
    tileSize: 32,
    spawn: { x: 6, y: 10 },
    portals: [
      {
        id: 'region_exit',
        tile: { x: 28, y: 10 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 8, y: 10 },
      },
    ],
    solidGrid,
    tiles,
  };
}

export function createRegionMap(regionId: RegionMapId, seed = 2002): WorldMapDefinition {
  if (regionId === 'floresta-verdejante') return createFlorestaVerdejanteMap(seed);
  if (regionId === 'floresta-verdejante-25d-ref') {
    const base = createFlorestaVerdejanteMap(seed);
    const tiles = base.tiles.map((r) => [...r]);
    const solidGrid = base.solidGrid.map((r) => [...r]);
    tiles[9]![9] = 'sign';
    solidGrid[9]![9] = true;
    tiles[8]![12] = 'chest';
    solidGrid[8]![12] = true;
    tiles[7]![11] = 'ruin_pillar';
    solidGrid[7]![11] = true;
    // Elevated plateau at x = 20..25, y = 4..6 with 3/4 cliff face at y = 6 and navigable cliff_stairs at (22, 6)
    for (let x = 20; x <= 25; x++) {
      tiles[6]![x] = x === 22 ? 'cliff_stairs' : 'cliff';
      solidGrid[6]![x] = x !== 22;
      tiles[5]![x] = 'grass';
      solidGrid[5]![x] = false;
    }
    tiles[5]![24] = 'chest';
    solidGrid[5]![24] = true;
    tiles[10]![27] = 'stairs';
    solidGrid[10]![27] = false;
    return {
      ...base,
      id: 'floresta-verdejante-25d-ref',
      tiles,
      solidGrid,
    };
  }
  if (regionId === 'vila-inicial') return createVillageMap();
  if (regionId === 'caverna-rochosa' || regionId === 'dungeon_1')
    return generateProceduralDungeon(seed, 1, 30, 20);
  if (regionId === 'dungeon_2') return generateProceduralDungeon(seed, 2, 30, 20);
  if (regionId === 'dungeon_3') return generateProceduralDungeon(seed, 3, 30, 20);
  if (
    regionId === 'interior-guilda' ||
    regionId === 'interior-cura' ||
    regionId === 'interior-treino'
  ) {
    return createInteriorMap(regionId);
  }
  if (
    regionId === 'deserto-dourado' ||
    regionId === 'vale-nevado' ||
    regionId === 'cratera-vulcanica' ||
    regionId === 'pantano-nebuloso' ||
    regionId === 'ruinas-antigas'
  ) {
    return createThemedBiomeMap(regionId, seed);
  }

  const w = 32;
  const h = 22;
  const rng = new SeededRng(seed);
  const tiles: TileKind[][] = [];
  const solidGrid: boolean[][] = [];
  const isRiverRegion = regionId === 'rio-cristalino';

  for (let y = 0; y < h; y++) {
    const rowT: TileKind[] = [];
    const rowS: boolean[] = [];
    const riverX = Math.round(15 + Math.sin(y * 0.35) * 2.5);
    for (let x = 0; x < w; x++) {
      const border = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const waterBand = isRiverRegion && !border && x >= riverX && x <= riverX + 3;
      const bridge = waterBand && (y === 10 || y === 11);
      const road = !border && y === 10 && x >= 2 && x <= 29;
      if (border) {
        rowT.push('tree');
        rowS.push(true);
      } else if (bridge) {
        rowT.push('bridge');
        rowS.push(false);
      } else if (waterBand) {
        rowT.push('water');
        rowS.push(true);
      } else if (road) {
        rowT.push('path');
        rowS.push(false);
      } else if (isRiverRegion && Math.abs(x - riverX) <= 5) {
        rowT.push('sand');
        rowS.push(false);
      } else {
        const r = rng.nextFloat();
        rowT.push(r < 0.14 ? 'flowers' : r < 0.28 ? 'tall_grass' : 'grass');
        rowS.push(false);
      }
    }
    tiles.push(rowT);
    solidGrid.push(rowS);
  }

  return {
    id: regionId,
    version: '2.0.0',
    widthTiles: w,
    heightTiles: h,
    tileSize: 32,
    spawn: { x: 6, y: 10 },
    portals: [
      {
        id: 'region_exit',
        tile: { x: 28, y: 10 },
        targetMapId: 'floresta-verdejante',
        targetSpawn: { x: 8, y: 10 },
      },
    ],
    solidGrid,
    tiles,
  };
}

export function createForestMap(): WorldMapDefinition {
  const w = 28;
  const h = 18;
  const tiles: TileKind[][] = [];
  const solidGrid: boolean[][] = [];

  for (let y = 0; y < h; y++) {
    const rowT: TileKind[] = [];
    const rowS: boolean[][] = [];
    void rowS;
    const solidRow: boolean[] = [];
    for (let x = 0; x < w; x++) {
      const border = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const obstacle = (x === 10 && y >= 4 && y <= 6) || (x === 18 && y >= 10 && y <= 12);
      if (border) {
        rowT.push('tree');
        solidRow.push(true);
      } else if (obstacle) {
        rowT.push('rock');
        solidRow.push(true);
      } else if (y === 8) {
        rowT.push('path');
        solidRow.push(false);
      } else {
        rowT.push('grass');
        solidRow.push(false);
      }
    }
    tiles.push(rowT);
    solidGrid.push(solidRow);
  }

  tiles[8]![1] = 'stairs';
  tiles[8]![26] = 'stairs';

  return {
    id: 'forest',
    version: '1.0.0',
    widthTiles: w,
    heightTiles: h,
    tileSize: 32,
    spawn: { x: 2, y: 8 },
    portals: [
      {
        id: 'to_village',
        tile: { x: 1, y: 8 },
        targetMapId: 'village',
        targetSpawn: { x: 21, y: 8 },
      },
      {
        id: 'to_dungeon',
        tile: { x: 26, y: 8 },
        targetMapId: 'dungeon_1',
        targetSpawn: { x: 2, y: 2 },
      },
    ],
    solidGrid,
    tiles,
  };
}

export interface DungeonRoom {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export function generateProceduralDungeon(
  seed: number,
  floor: number,
  widthTiles = 28,
  heightTiles = 20,
): WorldMapDefinition {
  const rng = new SeededRng(seed ^ (floor * 7919));
  const floorKind: TileKind =
    floor === 2 ? 'volcanic_ash' : floor >= 3 ? 'ruin_floor' : 'dungeon_floor';
  const wallKind: TileKind = floor >= 3 ? 'ruin_pillar' : 'rock';
  const tiles: TileKind[][] = Array.from({ length: heightTiles }, () =>
    Array.from({ length: widthTiles }, () => wallKind),
  );
  const solidGrid: boolean[][] = Array.from({ length: heightTiles }, () =>
    Array.from({ length: widthTiles }, () => true),
  );

  const carve = (x: number, y: number, kind: TileKind = floorKind) => {
    if (x > 0 && y > 0 && x < widthTiles - 1 && y < heightTiles - 1) {
      tiles[y]![x] = kind;
      solidGrid[y]![x] = false;
    }
  };

  const rooms: DungeonRoom[] = [];
  for (let i = 0; i < 6; i++) {
    const rw = 4 + Math.floor(rng.nextFloat() * 4);
    const rh = 4 + Math.floor(rng.nextFloat() * 4);
    const rx = 2 + Math.floor(rng.nextFloat() * Math.max(1, widthTiles - rw - 4));
    const ry = 2 + Math.floor(rng.nextFloat() * Math.max(1, heightTiles - rh - 4));
    rooms.push({ x: rx, y: ry, w: rw, h: rh });
    for (let y = ry; y < ry + rh; y++) {
      for (let x = rx; x < rx + rw; x++) {
        carve(x, y);
      }
    }
  }

  for (let i = 1; i < rooms.length; i++) {
    const prev = rooms[i - 1]!;
    const curr = rooms[i]!;
    let cx = Math.floor(prev.x + prev.w / 2);
    let cy = Math.floor(prev.y + prev.h / 2);
    const tx = Math.floor(curr.x + curr.w / 2);
    const ty = Math.floor(curr.y + curr.h / 2);

    while (cx !== tx) {
      carve(cx, cy);
      cx += cx < tx ? 1 : -1;
    }
    while (cy !== ty) {
      carve(cx, cy);
      cy += cy < ty ? 1 : -1;
    }
  }

  const firstRoom = rooms[0]!;
  const lastRoom = rooms[rooms.length - 1]!;
  const spawn = {
    x: Math.floor(firstRoom.x + firstRoom.w / 2),
    y: Math.floor(firstRoom.y + firstRoom.h / 2),
  };
  const stairs = {
    x: Math.floor(lastRoom.x + lastRoom.w / 2),
    y: Math.floor(lastRoom.y + lastRoom.h / 2),
  };
  carve(stairs.x, stairs.y, 'stairs');

  return {
    id: `dungeon_${floor}`,
    version: '1.0.0',
    widthTiles,
    heightTiles,
    tileSize: 32,
    spawn,
    portals: [
      {
        id: 'next_floor',
        tile: stairs,
        targetMapId: floor < 3 ? `dungeon_${floor + 1}` : 'village',
        targetSpawn: { x: 6, y: 8 },
      },
    ],
    solidGrid,
    tiles,
  };
}

export * from './autotile';
export * from './terrain-catalog';
export * from './biome-atmosphere';
export * from './terrain-3d';

export * from './dynamic-world';
