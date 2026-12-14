import * as THREE from 'three';
import {
  type RegionMetadata,
  type TileKind,
  type WorldMapDefinition,
  generatePoissonVegetation3D,
  sampleTerrain3D,
} from '@pokemotion/world-engine';
import {
  type EnvironmentAssetId,
  cloneEnvironmentModel3D,
  hasEnvironmentModel3D,
} from './environment-asset-cache';

export interface BuiltWorld3D {
  readonly group: THREE.Group;
  readonly chestMeshes: Map<string, THREE.Object3D>;
  readonly waterMaterial: THREE.MeshStandardMaterial;
  readonly instancedCount: number;
  readonly kaykitInstances: number;
  readonly fallbackInstances: number;
  dispose(): void;
}

const GROUND_COLORS: Readonly<Partial<Record<TileKind, number>>> = {
  grass: 0x3da35d,
  tall_grass: 0x2b7a44,
  flowers: 0x4cc473,
  path: 0xd2b48c,
  cobble: 0x7c8594,
  sand: 0xe3c786,
  snow: 0xe8f1f8,
  ice: 0x7dd3fc,
  volcanic_ash: 0x37302e,
  swamp: 0x3b4d2b,
  swamp_reeds: 0x2b3b24,
  ruin_floor: 0x475569,
  dungeon_floor: 0x3b4252,
  wood_floor: 0x9c6644,
  carpet: 0xb91c1c,
  stairs: 0x94a3b8,
  cliff_stairs: 0xb0a89f,
  cave_door: 0x1c1917,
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
  for (let i = 0; i < 1600; i++) {
    const x = Math.floor(rand() * 256);
    const y = Math.floor(rand() * 256);
    const v = 212 + Math.floor(rand() * 42);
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
  // Organic edge jitter breaks up rigid grid squares while preserving readable paths
  const jitterX = Math.sin(vz * 2.4 + vx * 0.9) * 0.14;
  const jitterZ = Math.cos(vx * 2.2 - vz * 0.8) * 0.14;
  const sx = Math.max(0, Math.min(map.widthTiles - 1.001, vx + jitterX - 0.5));
  const sz = Math.max(0, Math.min(map.heightTiles - 1.001, vz + jitterZ - 0.5));
  const x0 = Math.floor(sx);
  const z0 = Math.floor(sz);
  const x1 = Math.min(map.widthTiles - 1, x0 + 1);
  const z1 = Math.min(map.heightTiles - 1, z0 + 1);
  const fx = sx - x0;
  const fz = sz - z0;

  const c00 = new THREE.Color(GROUND_COLORS[map.tiles[z0]?.[x0] ?? 'grass'] ?? baseHex);
  const c10 = new THREE.Color(GROUND_COLORS[map.tiles[z0]?.[x1] ?? 'grass'] ?? baseHex);
  const c01 = new THREE.Color(GROUND_COLORS[map.tiles[z1]?.[x0] ?? 'grass'] ?? baseHex);
  const c11 = new THREE.Color(GROUND_COLORS[map.tiles[z1]?.[x1] ?? 'grass'] ?? baseHex);

  c00.lerp(c10, fx);
  c01.lerp(c11, fx);
  c00.lerp(c01, fz);
  out.copy(c00);
}

function tintModelForSnow(model: THREE.Object3D): void {
  model.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
      const cloned = child.material.clone();
      cloned.color.lerp(new THREE.Color(0xdbeafe), 0.52);
      cloned.roughness = 0.72;
      child.material = cloned;
    }
  });
}

export function buildWorld3D(
  map: WorldMapDefinition,
  meta: RegionMetadata,
  seed = 2002,
): BuiltWorld3D {
  const group = new THREE.Group();
  const chestMeshes = new Map<string, THREE.Object3D>();
  const disposables: Array<{ dispose(): void }> = [];

  const track = <T extends { dispose(): void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // Higher-resolution vertex-colored terrain mesh with organic bilinear path blending
  const segX = map.widthTiles * 3;
  const segZ = map.heightTiles * 3;
  const terrainGeo = track(new THREE.PlaneGeometry(map.widthTiles, map.heightTiles, segX, segZ));
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes['position'] as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const tmpColor = new THREE.Color();
  const baseHex = GROUND_COLORS[meta.baseGround] ?? 0x3da35d;

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i) + map.widthTiles / 2;
    const vz = posAttr.getZ(i) + map.heightTiles / 2;
    const sample = sampleTerrain3D(map, vx, vz, seed);
    posAttr.setY(i, sample.height);

    sampleBlendedTileColor(map, vx, vz, baseHex, tmpColor);
    const shade = 0.93 + Math.min(0.16, Math.max(-0.08, sample.height * 0.2));
    colors[i * 3] = Math.min(1, tmpColor.r * shade);
    colors[i * 3 + 1] = Math.min(1, tmpColor.g * shade);
    colors[i * 3 + 2] = Math.min(1, tmpColor.b * shade);
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const detailTex = createTerrainDetailTexture(map.widthTiles * 0.9, map.heightTiles * 0.9);
  if (detailTex) track(detailTex);

  const terrainMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: detailTex ?? undefined,
      roughness: meta.baseGround === 'snow' ? 0.72 : 0.9,
      metalness: meta.baseGround === 'snow' ? 0.05 : 0.02,
    }),
  );
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.position.set(map.widthTiles / 2, 0, map.heightTiles / 2);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Shared fallback geometries & materials
  const tileGeo = track(new THREE.BoxGeometry(1, 0.06, 1));
  const trunkGeo = track(new THREE.CylinderGeometry(0.14, 0.2, 0.72, 7));
  const crownGeo1 = track(new THREE.ConeGeometry(0.58, 0.85, 8));
  const crownGeo2 = track(new THREE.ConeGeometry(0.42, 0.65, 8));
  const rockGeo = track(new THREE.DodecahedronGeometry(0.42, 0));
  const cliffGeo = track(new THREE.BoxGeometry(1, 0.62, 1));
  const cottageWallGeo = track(new THREE.BoxGeometry(0.95, 0.9, 0.95));
  const roofGeo = track(new THREE.ConeGeometry(0.75, 0.55, 4));
  const chestGeo = track(new THREE.BoxGeometry(0.55, 0.42, 0.4));
  const signGeo = track(new THREE.BoxGeometry(0.5, 0.35, 0.1));
  const crystalGeo = track(new THREE.OctahedronGeometry(0.46, 0));

  const trunkMat = track(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 }));
  const crownMat = track(new THREE.MeshStandardMaterial({ color: 0x1e6b3a, roughness: 0.78 }));
  const snowCrownMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 }));
  const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 }));
  const cliffMat = track(new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 }));
  const iceCrystalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      roughness: 0.18,
      metalness: 0.2,
      transparent: true,
      opacity: 0.86,
    }),
  );
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.18,
      metalness: 0.14,
      transparent: true,
      opacity: 0.86,
    }),
  );
  const lavaMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xf97316,
      emissiveIntensity: 0.45,
      roughness: 0.4,
    }),
  );
  const bridgeMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 }));
  const cottageWallMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe7d8b1, roughness: 0.85 }),
  );
  const roofMat = track(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 }));
  const chestMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5 }));
  const signMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }));
  const matCache = new Map<number, THREE.MeshStandardMaterial>();

  const getColorMat = (hex: number): THREE.MeshStandardMaterial => {
    const existing = matCache.get(hex);
    if (existing) return existing;
    const m = track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.85 }));
    matCache.set(hex, m);
    return m;
  };

  let kaykitInstances = 0;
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

  for (let gy = 0; gy < map.heightTiles; gy++) {
    for (let gx = 0; gx < map.widthTiles; gx++) {
      const kind = map.tiles[gy]?.[gx] ?? meta.baseGround;
      const wx = gx + 0.5;
      const wz = gy + 0.5;
      const h = sampleTerrain3D(map, wx, wz, seed).height;
      const tileHash = gx * 73 + gy * 37 + seed;
      const tileRot = ((tileHash % 8) * Math.PI) / 4;

      if (kind === 'water' || kind === 'lava') {
        const wMesh = new THREE.Mesh(tileGeo, kind === 'lava' ? lavaMat : waterMat);
        wMesh.position.set(wx, -0.07, wz);
        wMesh.receiveShadow = true;
        group.add(wMesh);

        // Waterlilies & reeds on calm riverbanks
        if (kind === 'water' && tileHash % 7 === 0 && hasEnvironmentModel3D('waterlily_a')) {
          const lily = cloneEnvironmentModel3D('waterlily_a');
          if (lily) {
            lily.position.set(wx, -0.03, wz);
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
          bridgeModel.scale.set(1.05, 1, 1.05);
          group.add(bridgeModel);
          kaykitInstances++;
        } else {
          const deck = new THREE.Mesh(tileGeo, bridgeMat);
          deck.position.set(wx, 0.06, wz);
          deck.castShadow = true;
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
            tintModelForSnow(model);
          }
          group.add(model);
          kaykitInstances++;
        } else {
          fallbackTreeTransforms.push({ x: wx, y: h, z: wz, isSnow: kind === 'snow_pine' });
        }
      } else if (kind === 'rock' || kind === 'ruin_pillar' || kind === 'ice_crystal') {
        if (kind === 'ice_crystal') {
          const crystal = new THREE.Mesh(crystalGeo, iceCrystalMat);
          crystal.position.set(wx, h + 0.45, wz);
          crystal.scale.set(0.85, 1.65, 0.85);
          crystal.rotation.y = tileRot;
          crystal.castShadow = true;
          group.add(crystal);
        } else {
          const assetId =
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
            if (meta.baseGround === 'snow') {
              tintModelForSnow(model);
            }
            group.add(model);
            kaykitInstances++;
          } else {
            const r = new THREE.Mesh(rockGeo, rockMat);
            r.position.set(wx, h + 0.36, wz);
            r.scale.set(1, kind === 'ruin_pillar' ? 1.8 : 0.9, 1);
            r.castShadow = true;
            r.receiveShadow = true;
            group.add(r);
            fallbackInstances++;
          }
        }
      } else if (kind === 'cliff') {
        const cliffAsset: EnvironmentAssetId =
          meta.category === 'dungeon'
            ? 'wall_dungeon'
            : Math.abs(tileHash) % 3 === 0
              ? 'hill_a'
              : 'rock_single_c';
        const model = cloneEnvironmentModel3D(cliffAsset);
        if (model) {
          model.position.set(wx, h, wz);
          model.rotation.y = tileRot;
          model.scale.setScalar(1.05);
          if (meta.baseGround === 'snow') tintModelForSnow(model);
          group.add(model);
          kaykitInstances++;
        } else {
          const cliff = new THREE.Mesh(cliffGeo, cliffMat);
          cliff.position.set(wx, 0.3, wz);
          cliff.castShadow = true;
          cliff.receiveShadow = true;
          group.add(cliff);
          fallbackInstances++;
        }
      } else if (kind === 'house_wall' || kind === 'guild_wall' || kind === 'house_roof') {
        const houseModel =
          kind === 'house_roof' && Math.abs(tileHash) % 2 === 0
            ? cloneEnvironmentModel3D('house_a')
            : null;
        if (houseModel) {
          houseModel.position.set(wx, h, wz);
          houseModel.scale.setScalar(1.25);
          group.add(houseModel);
          kaykitInstances++;
        } else {
          const wall = new THREE.Mesh(
            cottageWallGeo,
            kind === 'guild_wall' ? getColorMat(0x64748b) : cottageWallMat,
          );
          wall.position.set(wx, h + 0.45, wz);
          wall.castShadow = true;
          wall.receiveShadow = true;
          group.add(wall);
          if (kind === 'house_roof') {
            const roof = new THREE.Mesh(roofGeo, roofMat);
            roof.position.set(wx, h + 1.15, wz);
            roof.rotation.y = Math.PI / 4;
            roof.castShadow = true;
            group.add(roof);
          }
          fallbackInstances++;
        }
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
        const post = new THREE.Mesh(trunkGeo, signMat);
        post.scale.set(0.45, 0.65, 0.45);
        post.position.set(wx, h + 0.22, wz);
        group.add(post);
        const board = new THREE.Mesh(signGeo, signMat);
        board.position.set(wx, h + 0.55, wz);
        board.castShadow = true;
        group.add(board);
      } else if (kind === 'cactus') {
        const cac = new THREE.Mesh(trunkGeo, getColorMat(0x16a34a));
        cac.position.set(wx, h + 0.4, wz);
        cac.castShadow = true;
        group.add(cac);
      }
    }
  }

  let instancedCount = kaykitInstances;
  const dummy = new THREE.Object3D();

  if (fallbackTreeTransforms.length > 0) {
    const isSnowBiome = fallbackTreeTransforms[0]!.isSnow;
    const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, fallbackTreeTransforms.length);
    const crown1Inst = new THREE.InstancedMesh(
      crownGeo1,
      isSnowBiome ? snowCrownMat : crownMat,
      fallbackTreeTransforms.length,
    );
    const crown2Inst = new THREE.InstancedMesh(
      crownGeo2,
      isSnowBiome ? snowCrownMat : crownMat,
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

  const isDesert = meta.baseGround === 'sand';
  const isSnow = meta.baseGround === 'snow';
  const poissonProps = generatePoissonVegetation3D(map, seed, 36);
  if (poissonProps.length > 0) {
    const bushes = poissonProps.filter((p) => p.kind === 'bush');
    const mushrooms = poissonProps.filter((p) => p.kind === 'mushroom');
    const pebbles = poissonProps.filter((p) => p.kind === 'pebble');

    if (hasEnvironmentModel3D('trees_small') && !isDesert) {
      for (const b of bushes.slice(0, 18)) {
        const bushModel = cloneEnvironmentModel3D('trees_small');
        if (!bushModel) continue;
        const y = sampleTerrain3D(map, b.x, b.z, seed).height;
        bushModel.position.set(b.x, y, b.z);
        bushModel.rotation.y = b.rotationY;
        bushModel.scale.setScalar(b.scale * 0.68);
        if (isSnow) tintModelForSnow(bushModel);
        group.add(bushModel);
        kaykitInstances++;
        instancedCount++;
      }
    }

    if (hasEnvironmentModel3D('tree_cut_a') && !isDesert && !isSnow) {
      for (const stump of mushrooms.slice(0, 5)) {
        const stumpModel = cloneEnvironmentModel3D('tree_cut_a');
        if (!stumpModel) continue;
        const y = sampleTerrain3D(map, stump.x, stump.z, seed).height;
        stumpModel.position.set(stump.x, y, stump.z);
        stumpModel.rotation.y = stump.rotationY;
        stumpModel.scale.setScalar(stump.scale * 0.72);
        group.add(stumpModel);
        kaykitInstances++;
        instancedCount++;
      }
    }

    if (hasEnvironmentModel3D('rock_single_d')) {
      for (const peb of pebbles.slice(0, 8)) {
        const pebModel = cloneEnvironmentModel3D('rock_single_d');
        if (!pebModel) continue;
        const y = sampleTerrain3D(map, peb.x, peb.z, seed).height;
        pebModel.position.set(peb.x, y, peb.z);
        pebModel.rotation.y = peb.rotationY;
        pebModel.scale.setScalar(0.32 * peb.scale);
        if (isSnow) tintModelForSnow(pebModel);
        group.add(pebModel);
        kaykitInstances++;
        instancedCount++;
      }
    } else if (pebbles.length > 0) {
      const pebbleGeo = track(new THREE.DodecahedronGeometry(0.11, 0));
      const inst = new THREE.InstancedMesh(pebbleGeo, rockMat, pebbles.length);
      pebbles.forEach((item, idx) => {
        const y = sampleTerrain3D(map, item.x, item.z, seed).height;
        dummy.position.set(item.x, y + 0.05 * item.scale, item.z);
        dummy.rotation.set(0, item.rotationY, 0);
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      group.add(inst);
      instancedCount += pebbles.length;
      fallbackInstances += pebbles.length;
    }
  }

  return {
    group,
    chestMeshes,
    waterMaterial: waterMat,
    instancedCount,
    kaykitInstances,
    fallbackInstances,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
