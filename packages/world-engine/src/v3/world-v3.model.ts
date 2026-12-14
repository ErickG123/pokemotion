import type { GridPoint, RegionMapId, TileKind, WorldMapDefinition } from '../index';

export type WorldTypeV3 =
  'hub' | 'overworld' | 'mystery_dungeon' | 'arena' | 'interior' | 'special';

export type BiomeIdV3 =
  | 'verdant_forest'
  | 'snowy_valley'
  | 'starter_village'
  | 'coastal_shore'
  | 'golden_desert'
  | 'volcanic_crater'
  | 'crystal_cavern'
  | 'misty_swamp'
  | 'ancient_ruins'
  | 'interior_guild';

export type SurfaceClassV3 =
  | 'grass'
  | 'dirt_path'
  | 'cobble'
  | 'sand'
  | 'snow'
  | 'ice'
  | 'mud_swamp'
  | 'volcanic_rock'
  | 'shallow_water'
  | 'deep_water'
  | 'lava'
  | 'bridge_wood'
  | 'stone_floor'
  | 'wood_floor'
  | 'cliff_rock';

export type NavigationCapabilityV3 =
  'terrestrial' | 'amphibious' | 'aquatic' | 'flying' | 'hover' | 'subterranean';

export interface SurfacePropertiesV3 {
  readonly id: SurfaceClassV3;
  readonly friction: number;
  readonly speedMultiplier: number;
  readonly navigableBy: readonly NavigationCapabilityV3[];
  readonly damagePerSec: number;
  readonly footstepSound: 'grass' | 'stone' | 'wood' | 'water' | 'snow' | 'sand';
  readonly combatInteraction:
    'none' | 'conducts_electric' | 'freezes_on_ice' | 'flammable' | 'hazard_fire';
}

export interface BiomeLightingProfileV3 {
  readonly skyColorHex: number;
  readonly fogColorHex: number;
  readonly fogNear: number;
  readonly fogFar: number;
  readonly hemiSkyHex: number;
  readonly hemiGroundHex: number;
  readonly hemiIntensity: number;
  readonly dirLightHex: number;
  readonly dirLightIntensity: number;
  readonly ambientParticleKind: 'none' | 'leaves' | 'snow' | 'embers' | 'pollen' | 'mist' | 'sand';
}

export interface BiomeProfileV3 {
  readonly id: BiomeIdV3;
  readonly worldType: WorldTypeV3;
  readonly namePt: string;
  readonly nameEn: string;
  readonly baseSurface: SurfaceClassV3;
  readonly pathSurface: SurfaceClassV3;
  readonly baseGroundTile: TileKind;
  readonly lighting: BiomeLightingProfileV3;
  readonly encounterHabitats: readonly string[];
  readonly elevationScale: number;
  readonly mechanics: readonly string[];
}

export interface WorldPoint2D {
  readonly x: number;
  readonly z: number;
}

export interface SplinePathV3 {
  readonly id: string;
  readonly kind: 'main' | 'branch' | 'bridge_approach';
  readonly width: number;
  readonly points: readonly WorldPoint2D[];
}

export interface HydrologyBodyV3 {
  readonly id: string;
  readonly kind: 'river' | 'lake' | 'frozen_lake' | 'lava_fissure' | 'oasis';
  readonly surface: SurfaceClassV3;
  readonly waterLevelY: number;
  readonly center: WorldPoint2D;
  readonly radiusX: number;
  readonly radiusZ: number;
}

export type PoiKindV3 =
  | 'ancient_tree'
  | 'lake_overlook'
  | 'ruin_shrine'
  | 'wooden_bridge'
  | 'crystal_cluster'
  | 'frozen_lake'
  | 'oasis'
  | 'guild_plaza'
  | 'treasure_alcove'
  | 'boss_chamber'
  | 'dungeon_exit';

export interface PoiPlacementV3 {
  readonly id: string;
  readonly kind: PoiKindV3;
  readonly namePt: string;
  readonly nameEn: string;
  readonly x: number;
  readonly z: number;
  readonly radius: number;
  readonly rewardXp: number;
}

export type InteractiveKindV3 =
  'chest' | 'chest_gold' | 'berry_bush' | 'crystal_node' | 'sign' | 'portal';

export interface InteractiveObjectV3 {
  readonly id: string;
  readonly kind: InteractiveKindV3;
  readonly tile: GridPoint;
  readonly x: number;
  readonly z: number;
  readonly labelPt: string;
  readonly labelEn: string;
  readonly messagePt?: string;
  readonly messageEn?: string;
  readonly rewardItemId?: string;
  readonly rewardXp?: number;
}

export type ScatterPropKindV3 =
  | 'bush'
  | 'flower_clump'
  | 'mushroom_cluster'
  | 'fern_cluster'
  | 'pebble'
  | 'stump'
  | 'berry_bush'
  | 'ice_crystal_cluster'
  | 'cactus_cluster'
  | 'water_reed'
  | 'barrel'
  | 'crate'
  | 'rubble'
  | 'banner'
  | 'fence_wood'
  | 'fence_stone'
  | 'mountain_backdrop';

export interface WorldScatterPropV3 {
  readonly kind: ScatterPropKindV3;
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly rotationY: number;
}

export type DungeonRoomKindV3 =
  'start' | 'combat' | 'treasure' | 'rest' | 'water_bridge' | 'crystal' | 'boss' | 'exit';

export interface DungeonRoomV3 {
  readonly id: string;
  readonly kind: DungeonRoomKindV3;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly centerX: number;
  readonly centerY: number;
}

export interface WorldDefinitionV3 {
  readonly worldId: string;
  readonly regionId: RegionMapId;
  readonly worldType: WorldTypeV3;
  readonly biomeId: BiomeIdV3;
  readonly seed: number;
  readonly generatorVersion: '3.0.0';
  readonly contentVersion: '1.0.0';
  readonly floor?: number;
}

export interface WorldValidationV3 {
  readonly valid: boolean;
  readonly reachableTileCount: number;
  readonly allPortalsReachable: boolean;
  readonly allPoisReachable: boolean;
  readonly repairAttempts: number;
  readonly errors: readonly string[];
}

export interface GeneratedWorldV3 {
  readonly definition: WorldDefinitionV3;
  readonly biome: BiomeProfileV3;
  readonly map: WorldMapDefinition;
  readonly paths: readonly SplinePathV3[];
  readonly hydrology: readonly HydrologyBodyV3[];
  readonly pois: readonly PoiPlacementV3[];
  readonly interactives: readonly InteractiveObjectV3[];
  readonly scatterProps: readonly WorldScatterPropV3[];
  readonly dungeonRooms: readonly DungeonRoomV3[];
  readonly validation: WorldValidationV3;
}
