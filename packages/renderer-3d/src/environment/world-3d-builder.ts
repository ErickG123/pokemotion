import * as THREE from 'three';
import {
  type GeneratedWorldV3,
  type RegionMetadata,
  type TileKind,
  type WorldMapDefinition,
  generatePoissonVegetation3D,
  sampleTerrain3D,
  sampleTerrainV3,
} from '@pokemotion/world-engine';
import {
  type EnvironmentAssetId,
  cloneEnvironmentModel3D,
  hasEnvironmentModel3D,
} from './environment-asset-cache';
import { createStylizedPropKitV3 } from './stylized-props-v3';

export interface BuiltWorld3D {
  readonly group: THREE.Group;
  readonly chestMeshes: Map<string, THREE.Object3D>;
  readonly waterMaterial: THREE.MeshStandardMaterial;
  readonly instancedCount: number;
  readonly kaykitInstances: number;
  readonly originalAssetInstances: number;
  readonly fallbackInstances: number;
  dispose(): void;
}

const GROUND_COLORS: Readonly<Partial<Record<TileKind, number>>> = {
  grass: 0x3ea65b,
  tall_grass: 0x2a7d43,
  flowers: 0x4cc46d,
  path: 0xd4b483,
  cobble: 0x848f9e,
  sand: 0xe6ca85,
  snow: 0xedf4fa,
  ice: 0xbae6fd,
  volcanic_ash: 0x3a3230,
  swamp: 0x3d512d,
  swamp_reeds: 0x2c3f24,
  ruin_floor: 0x526074,
  dungeon_floor: 0x3d4656,
  wood_floor: 0xa16a45,
  carpet: 0xb91c1c,
  stairs: 0x94a3b8,
  cliff_stairs: 0xb0a89f,
  cave_door: 0x1e293b,
  water: 0x1d4e68,
  lava: 0x7c2d12,
  bridge: 0x854d0e,
};

function createTerrainDetailTexture(repeatX: number, repeatZ: number): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#efefef';
  ctx.fillRect(0, 0, 256, 256);
  let s = 1337;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  for (let i = 0; i < 1800; i++) {
    const x = Math.floor(rand() * 256);
    const y = Math.floor(rand() * 256);
    const v = 216 + Math.floor(rand() * 38);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, rand() > 0.65 ? 2 : 1, rand() > 0.45 ? 3 : 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatZ);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function sampleBlendedTileColor(
  map: WorldMapDefinition,
  vx: number,
  vz: number,
  baseHex: number,
  out: THREE.Color,
): void {
  const jitterX = Math.sin(vz * 2.1 + vx * 0.85) * 0.1;
  const jitterZ = Math.cos(vx * 2.0 - vz * 0.75) * 0.1;
  const sx = Math.max(0, Math.min(map.widthTiles - 1.001, vx + jitterX - 0.5));
  const sz = Math.max(0, Math.min(map.heightTiles - 1.001, vz + jitterZ - 0.5));
  const x0 = Math.floor(sx);
  const z0 = Math.floor(sz);
  const x1 = Math.min(map.widthTiles - 1, x0 + 1);
  const z1 = Math.min(map.heightTiles - 1, z0 + 1);
  const fx = sx - x0;
  const fz = sz - z0;

  const tileColor = (tx: number, tz: number) => {
    const t = map.tiles[tz]?.[tx] ?? 'grass';
    // Prevent ice from bleeding as blurry blue patches onto snow; ice sheet mesh handles crisp surface
    if (t === 'ice') return GROUND_COLORS.snow ?? baseHex;
    return GROUND_COLORS[t] ?? baseHex;
  };

  const c00 = new THREE.Color(tileColor(x0, z0));
  const c10 = new THREE.Color(tileColor(x1, z0));
  const c01 = new THREE.Color(tileColor(x0, z1));
  const c11 = new THREE.Color(tileColor(x1, z1));

  c00.lerp(c10, fx);
  c01.lerp(c11, fx);
  c00.lerp(c01, fz);
  out.copy(c00);
}

export function buildWorld3D(
  map: WorldMapDefinition,
  meta: RegionMetadata,
  seed = 2002,
  worldV3?: GeneratedWorldV3,
): BuiltWorld3D {
  const group = new THREE.Group();
  const chestMeshes = new Map<string, THREE.Object3D>();
  const disposables: Array<{ dispose(): void }> = [];
  const propKit = createStylizedPropKitV3();
  disposables.push(propKit);

  const track = <T extends { dispose(): void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const sampleHeight = (x: number, z: number): number =>
    worldV3
      ? sampleTerrainV3(map, x, z, seed, worldV3.biome.id, worldV3.biome.elevationScale).height
      : sampleTerrain3D(map, x, z, seed).height;

  // High-resolution vertex-colored terrain mesh
  const segX = map.widthTiles * 3;
  const segZ = map.heightTiles * 3;
  const terrainGeo = track(new THREE.PlaneGeometry(map.widthTiles, map.heightTiles, segX, segZ));
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes['position'] as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const tmpColor = new THREE.Color();
  const baseHex = GROUND_COLORS[meta.baseGround] ?? 0x3ea65b;

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i) + map.widthTiles / 2;
    const vz = posAttr.getZ(i) + map.heightTiles / 2;
    const h = sampleHeight(vx, vz);
    posAttr.setY(i, h);

    sampleBlendedTileColor(map, vx, vz, baseHex, tmpColor);
    const shade = 0.94 + Math.min(0.16, Math.max(-0.08, h * 0.22));
    colors[i * 3] = Math.min(1, tmpColor.r * shade);
    colors[i * 3 + 1] = Math.min(1, tmpColor.g * shade);
    colors[i * 3 + 2] = Math.min(1, tmpColor.b * shade);
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const detailTex = createTerrainDetailTexture(map.widthTiles * 0.9, map.heightTiles * 0.9);
  if (detailTex) track(detailTex);

  const terrainMatParams: THREE.MeshStandardMaterialParameters = {
    vertexColors: true,
    roughness: meta.baseGround === 'snow' ? 0.7 : 0.88,
    metalness: meta.baseGround === 'snow' ? 0.05 : 0.02,
  };
  if (detailTex) {
    terrainMatParams.map = detailTex;
  }
  const terrainMat = track(new THREE.MeshStandardMaterial(terrainMatParams));
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.position.set(map.widthTiles / 2, 0, map.heightTiles / 2);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Shared materials (no per-instance material cloning!)
  const tileGeo = track(new THREE.PlaneGeometry(1.04, 1.04));
  tileGeo.rotateX(-Math.PI / 2);
  const trunkGeo = track(new THREE.CylinderGeometry(0.14, 0.2, 0.72, 7));
  const crownGeo1 = track(new THREE.ConeGeometry(0.58, 0.85, 8));
  const crownGeo2 = track(new THREE.ConeGeometry(0.42, 0.65, 8));
  const rockGeo = track(new THREE.DodecahedronGeometry(0.42, 0));
  const cliffGeo = track(new THREE.BoxGeometry(1, 0.62, 1));
  const cottageWallGeo = track(new THREE.BoxGeometry(0.95, 0.9, 0.95));
  const chestGeo = track(new THREE.BoxGeometry(0.55, 0.42, 0.4));

  const trunkMat = track(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 }));
  const crownMat = track(new THREE.MeshStandardMaterial({ color: 0x1e6b3a, roughness: 0.78 }));
  const snowCrownMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 }));
  const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 }));
  const cliffMat = track(new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 }));
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.16,
      metalness: 0.18,
      transparent: true,
      opacity: 0.86,
    }),
  );
  const iceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa5f3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.08,
      roughness: 0.12,
      metalness: 0.22,
      transparent: true,
      opacity: 0.88,
    }),
  );
  const lavaMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xf97316,
      emissiveIntensity: 0.5,
      roughness: 0.38,
    }),
  );
  const bridgeMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 }));
  const cottageWallMat = track(
    new THREE.MeshStandardMaterial({ color: 0x7c8594, roughness: 0.85 }),
  );
  const chestMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5 }));

  // Render smooth elliptical frozen lake sheet when present in V3 hydrology
  if (worldV3) {
    for (const hydro of worldV3.hydrology) {
      if (hydro.kind === 'frozen_lake') {
        const lakeGeo = track(new THREE.CircleGeometry(1, 32));
        lakeGeo.rotateX(-Math.PI / 2);
        const lakeMesh = new THREE.Mesh(lakeGeo, iceMat);
        lakeMesh.scale.set(hydro.radiusX + 0.35, 1, hydro.radiusZ + 0.35);
        lakeMesh.position.set(hydro.center.x, hydro.waterLevelY + 0.02, hydro.center.z);
        lakeMesh.receiveShadow = true;
        group.add(lakeMesh);
      }
    }
  }

  let kaykitInstances = 0;
  let originalAssetInstances = 0;
  let fallbackInstances = 0;
  const fallbackTreeTransforms: Array<{ x: number; y: number; z: number; isSnow: boolean }> = [];
  const treeVariants: readonly EnvironmentAssetId[] = [
    'tree_single_a',
    'tree_single_b',
    'trees_a_large',
    'trees_b_medium',
  ];
  const rockVariants: readonly EnvironmentAssetId[] = [
    'rock_single_a',
    'rock_single_b',
    'rock_single_c',
    'rock_single_d',
  ];

  const isDungeon = meta.category === 'dungeon' || map.id.startsWith('dungeon');
  const isSnowBiome = meta.baseGround === 'snow';
  const isDesert = meta.baseGround === 'sand';

  // Helper to check if a dungeon wall tile is adjacent to walkable floor (so we only place visible walls, saving hundreds of draw calls!)
  const hasAdjacentWalkable = (gx: number, gy: number): boolean => {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dz === 0) continue;
        if (map.solidGrid[gy + dz]?.[gx + dx] === false) return true;
      }
    }
    return false;
  };

  for (let gy = 0; gy < map.heightTiles; gy++) {
    for (let gx = 0; gx < map.widthTiles; gx++) {
      const kind = map.tiles[gy]?.[gx] ?? meta.baseGround;
      const wx = gx + 0.5;
      const wz = gy + 0.5;
      const h = sampleHeight(wx, wz);
      const tileHash = gx * 73 + gy * 37 + seed;
      const tileRot = ((tileHash % 8) * Math.PI) / 4;

      if (kind === 'water' || kind === 'lava') {
        const wMesh = new THREE.Mesh(tileGeo, kind === 'lava' ? lavaMat : waterMat);
        wMesh.position.set(wx, -0.07, wz);
        wMesh.receiveShadow = true;
        group.add(wMesh);

        if (kind === 'water' && tileHash % 7 === 0 && hasEnvironmentModel3D('waterlily_a')) {
          const lily = cloneEnvironmentModel3D('waterlily_a');
          if (lily) {
            lily.position.set(wx, -0.05, wz);
            lily.rotation.y = tileRot;
            group.add(lily);
            kaykitInstances++;
          }
        }
      } else if (kind === 'bridge') {
        const wMesh = new THREE.Mesh(tileGeo, waterMat);
        wMesh.position.set(wx, -0.07, wz);
        group.add(wMesh);
        const bridgeModel = cloneEnvironmentModel3D('bridge_a');
        if (bridgeModel) {
          const nsBridge =
            map.tiles[gy - 1]?.[gx] === 'bridge' || map.tiles[gy + 1]?.[gx] === 'bridge';
          bridgeModel.position.set(wx, 0.02, wz);
          bridgeModel.rotation.y = nsBridge ? Math.PI / 2 : 0;
          bridgeModel.scale.set(1.06, 1, 1.06);
          group.add(bridgeModel);
          kaykitInstances++;
        } else {
          const deck = new THREE.Mesh(tileGeo, bridgeMat);
          deck.position.set(wx, 0.06, wz);
          deck.receiveShadow = true;
          group.add(deck);
          fallbackInstances++;
        }
      } else if (kind === 'tree' || kind === 'snow_pine') {
        const treeId = treeVariants[Math.abs(tileHash) % treeVariants.length]!;
        const model = cloneEnvironmentModel3D(treeId);
        if (model) {
          model.position.set(wx, h, wz);
          model.rotation.y = tileRot;
          const varScale = 0.88 + (Math.abs(tileHash) % 6) * 0.045;
          model.scale.setScalar(varScale);
          if (kind === 'snow_pine') {
            const cap = propKit.createSnowCap(0.95);
            cap.position.y = 1.9;
            model.add(cap);
          }
          group.add(model);
          kaykitInstances++;
        } else {
          fallbackTreeTransforms.push({ x: wx, y: h, z: wz, isSnow: kind === 'snow_pine' });
        }
      } else if (kind === 'log') {
        // Fixed WORLD-03: logs were previously invisible solid obstacles!
        const stump = cloneEnvironmentModel3D('tree_cut_a');
        if (stump) {
          stump.position.set(wx, h, wz);
          stump.rotation.y = tileRot;
          stump.scale.setScalar(1.25);
          group.add(stump);
          kaykitInstances++;
        } else {
          const logMesh = propKit.createFallenLog();
          logMesh.position.set(wx, h, wz);
          logMesh.rotation.y = tileRot;
          group.add(logMesh);
          originalAssetInstances++;
        }
      } else if (kind === 'table') {
        // Fixed WORLD-03: tables in interiors now use KayKit table_medium (previously 0 consumers!)
        const tableModel = cloneEnvironmentModel3D('table_medium');
        if (tableModel) {
          tableModel.position.set(wx, h, wz);
          group.add(tableModel);
          kaykitInstances++;
        } else {
          const fallbackTbl = new THREE.Mesh(chestGeo, bridgeMat);
          fallbackTbl.position.set(wx, h + 0.35, wz);
          group.add(fallbackTbl);
          fallbackInstances++;
        }
      } else if (kind === 'rock' || kind === 'ruin_pillar' || kind === 'ice_crystal') {
        if (kind === 'ice_crystal') {
          const crystal = propKit.createIceCrystalCluster(tileHash);
          crystal.position.set(wx, h, wz);
          group.add(crystal);
          originalAssetInstances++;
        } else if (isDungeon && !hasAdjacentWalkable(gx, gy)) {
          continue;
        } else {
          const assetId: EnvironmentAssetId =
            kind === 'ruin_pillar'
              ? Math.abs(tileHash) % 4 === 0
                ? 'torch_lit'
                : 'pillar'
              : rockVariants[Math.abs(tileHash) % rockVariants.length]!;
          const model = cloneEnvironmentModel3D(assetId);
          if (model) {
            model.position.set(wx, h, wz);
            model.rotation.y = tileRot;
            const rScale = kind === 'ruin_pillar' ? 1 : 0.78 + (Math.abs(tileHash) % 4) * 0.08;
            model.scale.setScalar(rScale);
            group.add(model);
            kaykitInstances++;
          } else {
            const r = new THREE.Mesh(rockGeo, rockMat);
            r.position.set(wx, h + 0.36, wz);
            r.castShadow = true;
            group.add(r);
            fallbackInstances++;
          }
        }
      } else if (kind === 'cliff') {
        const cliffAsset: EnvironmentAssetId = isDungeon
          ? 'wall_dungeon'
          : Math.abs(tileHash) % 3 === 0
            ? 'hill_a'
            : 'rock_single_c';
        const model = cloneEnvironmentModel3D(cliffAsset);
        if (model) {
          model.position.set(wx, h, wz);
          model.rotation.y = tileRot;
          model.scale.setScalar(1.05);
          group.add(model);
          kaykitInstances++;
        } else {
          const cliff = new THREE.Mesh(cliffGeo, cliffMat);
          cliff.position.set(wx, 0.3, wz);
          cliff.castShadow = true;
          group.add(cliff);
          fallbackInstances++;
        }
      } else if (kind === 'guild_wall') {
        if (isDungeon && !hasAdjacentWalkable(gx, gy)) {
          continue;
        }
        const wallId: EnvironmentAssetId =
          isDungeon && Math.abs(tileHash) % 9 === 0 ? 'torch_lit' : 'wall_dungeon';
        const wallModel = cloneEnvironmentModel3D(wallId);
        if (wallModel) {
          wallModel.position.set(wx, h, wz);
          wallModel.scale.setScalar(0.95);
          group.add(wallModel);
          kaykitInstances++;
        } else {
          const wall = new THREE.Mesh(cottageWallGeo, cottageWallMat);
          wall.position.set(wx, h + 0.45, wz);
          wall.castShadow = true;
          group.add(wall);
          fallbackInstances++;
        }
      } else if (kind === 'house_roof') {
        // Place one full KayKit cottage centered on the middle tile of each 3-tile cottage roof
        const isCenterRoof =
          map.tiles[gy]?.[gx - 1] === 'house_roof' && map.tiles[gy]?.[gx + 1] === 'house_roof';
        if (isCenterRoof) {
          const houseModel = cloneEnvironmentModel3D('house_a');
          if (houseModel) {
            houseModel.position.set(wx, h, wz + 0.45);
            houseModel.scale.setScalar(1.65);
            group.add(houseModel);
            kaykitInstances++;
          } else {
            const wall = new THREE.Mesh(cottageWallGeo, cottageWallMat);
            wall.position.set(wx, h + 0.45, wz);
            group.add(wall);
            fallbackInstances++;
          }
        }
      } else if (kind === 'house_wall') {
        // Covered by the full KayKit cottage mesh above; no boxy fallback cubes!
        continue;
      } else if (kind === 'chest') {
        const model = cloneEnvironmentModel3D(
          Math.abs(tileHash) % 5 === 0 ? 'chest_gold' : 'chest',
        );
        if (model) {
          model.position.set(wx, h, wz);
          group.add(model);
          chestMeshes.set(`${gx},${gy}`, model);
          kaykitInstances++;
        } else {
          const chest = new THREE.Mesh(chestGeo, chestMat);
          chest.position.set(wx, h + 0.21, wz);
          chest.castShadow = true;
          group.add(chest);
          chestMeshes.set(`${gx},${gy}`, chest);
          fallbackInstances++;
        }
      } else if (kind === 'sign') {
        const sign = propKit.createDetailedSignpost();
        sign.position.set(wx, h, wz);
        group.add(sign);
        originalAssetInstances++;
      } else if (kind === 'cactus') {
        const cac = propKit.createCactusCluster(tileHash);
        cac.position.set(wx, h, wz);
        group.add(cac);
        originalAssetInstances++;
      }
    }
  }

  let instancedCount = kaykitInstances + originalAssetInstances;
  const dummy = new THREE.Object3D();

  if (fallbackTreeTransforms.length > 0) {
    const isSnow = fallbackTreeTransforms[0]!.isSnow;
    const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, fallbackTreeTransforms.length);
    const crown1Inst = new THREE.InstancedMesh(
      crownGeo1,
      isSnow ? snowCrownMat : crownMat,
      fallbackTreeTransforms.length,
    );
    const crown2Inst = new THREE.InstancedMesh(
      crownGeo2,
      isSnow ? snowCrownMat : crownMat,
      fallbackTreeTransforms.length,
    );
    trunksInst.castShadow = true;
    crown1Inst.castShadow = true;
    crown2Inst.castShadow = true;

    fallbackTreeTransforms.forEach((t, idx) => {
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(t.x, t.y + 0.35, t.z);
      dummy.updateMatrix();
      trunksInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(t.x, t.y + 0.92, t.z);
      dummy.updateMatrix();
      crown1Inst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(t.x, t.y + 1.38, t.z);
      dummy.updateMatrix();
      crown2Inst.setMatrixAt(idx, dummy.matrix);
    });
    group.add(trunksInst, crown1Inst, crown2Inst);
    instancedCount += fallbackTreeTransforms.length;
    fallbackInstances += fallbackTreeTransforms.length;
  }

  // Render World Engine V3 scatterProps (consumes ALL previously unused KayKit models + stylized flora!)
  const scatterList = worldV3?.scatterProps ?? [];
  for (let idx = 0; idx < scatterList.length; idx++) {
    const p = scatterList[idx]!;
    const y = sampleHeight(p.x, p.z);
    const hHash = Math.round(p.x * 31 + p.z * 17 + idx);

    const placeKayKit = (id: EnvironmentAssetId, scaleMul = 1): boolean => {
      const m = cloneEnvironmentModel3D(id);
      if (!m) return false;
      m.position.set(p.x, y, p.z);
      m.rotation.y = p.rotationY;
      m.scale.setScalar(p.scale * scaleMul);
      group.add(m);
      kaykitInstances++;
      instancedCount++;
      return true;
    };

    switch (p.kind) {
      case 'bush':
        if (!isDesert) placeKayKit('trees_small', 0.65);
        break;
      case 'stump':
        if (!isDesert && !isSnowBiome) placeKayKit('tree_cut_a', 0.78);
        break;
      case 'pebble':
        placeKayKit('rock_single_d', 0.34);
        break;
      case 'water_reed':
        placeKayKit('waterplant_a', 1.0);
        break;
      case 'barrel':
        placeKayKit('barrel_large', 0.85);
        break;
      case 'crate':
        placeKayKit('crates_stacked', 0.85);
        break;
      case 'rubble':
        placeKayKit('rubble_large', 0.75);
        break;
      case 'banner':
        placeKayKit('banner_green', 0.95);
        break;
      case 'fence_wood':
        placeKayKit('fence_wood', 1.0);
        break;
      case 'fence_stone':
        placeKayKit('fence_stone', 1.0);
        break;
      case 'mountain_backdrop':
        placeKayKit('mountain_a_grass', 1.25);
        break;
      case 'flower_clump': {
        const fl = propKit.createFlowerClump(hHash);
        fl.position.set(p.x, y, p.z);
        fl.scale.setScalar(p.scale);
        fl.rotation.y = p.rotationY;
        group.add(fl);
        originalAssetInstances++;
        instancedCount++;
        break;
      }
      case 'mushroom_cluster': {
        const mc = propKit.createMushroomCluster(hHash);
        mc.position.set(p.x, y, p.z);
        mc.scale.setScalar(p.scale);
        mc.rotation.y = p.rotationY;
        group.add(mc);
        originalAssetInstances++;
        instancedCount++;
        break;
      }
      case 'fern_cluster': {
        const fc = propKit.createFernCluster(hHash);
        fc.position.set(p.x, y, p.z);
        fc.scale.setScalar(p.scale);
        fc.rotation.y = p.rotationY;
        group.add(fc);
        originalAssetInstances++;
        instancedCount++;
        break;
      }
      case 'berry_bush': {
        const bb = propKit.createBerryBush(hHash);
        bb.position.set(p.x, y, p.z);
        bb.scale.setScalar(p.scale);
        bb.rotation.y = p.rotationY;
        group.add(bb);
        originalAssetInstances++;
        instancedCount++;
        break;
      }
      case 'ice_crystal_cluster': {
        const ic = propKit.createIceCrystalCluster(hHash);
        ic.position.set(p.x, y, p.z);
        ic.scale.setScalar(p.scale * 0.75);
        group.add(ic);
        originalAssetInstances++;
        instancedCount++;
        break;
      }
      case 'cactus_cluster': {
        const cc = propKit.createCactusCluster(hHash);
        cc.position.set(p.x, y, p.z);
        cc.scale.setScalar(p.scale * 0.85);
        group.add(cc);
        originalAssetInstances++;
        instancedCount++;
        break;
      }
    }
  }

  // Fallback legacy Poisson vegetation when buildWorld3D is called without worldV3 (e.g. unit tests)
  if (!worldV3) {
    const poissonProps = generatePoissonVegetation3D(map, seed, 24);
    for (let idx = 0; idx < poissonProps.length; idx++) {
      const p = poissonProps[idx]!;
      const y = sampleHeight(p.x, p.z);
      if (p.kind === 'flower_clump' && !isDesert && !isSnowBiome) {
        const fl = propKit.createFlowerClump(idx + seed);
        fl.position.set(p.x, y, p.z);
        fl.scale.setScalar(p.scale);
        group.add(fl);
        originalAssetInstances++;
        instancedCount++;
      } else if (p.kind === 'bush' && hasEnvironmentModel3D('trees_small') && !isDesert) {
        const b = cloneEnvironmentModel3D('trees_small');
        if (b) {
          b.position.set(p.x, y, p.z);
          b.scale.setScalar(p.scale * 0.65);
          group.add(b);
          kaykitInstances++;
          instancedCount++;
        }
      }
    }
  }

  return {
    group,
    chestMeshes,
    waterMaterial: waterMat,
    instancedCount,
    kaykitInstances,
    originalAssetInstances,
    fallbackInstances,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
