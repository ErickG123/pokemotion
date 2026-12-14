import * as THREE from 'three';
import {
  type RegionMetadata,
  type TileKind,
  type WorldMapDefinition,
  generatePoissonVegetation3D,
  sampleTerrain3D,
} from '@pokemotion/world-engine';

export interface BuiltWorld3D {
  readonly group: THREE.Group;
  readonly chestMeshes: Map<string, THREE.Mesh>;
  readonly waterMaterial: THREE.MeshStandardMaterial;
  readonly instancedCount: number;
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

export function buildWorld3D(
  map: WorldMapDefinition,
  meta: RegionMetadata,
  seed = 2002,
): BuiltWorld3D {
  const group = new THREE.Group();
  const chestMeshes = new Map<string, THREE.Mesh>();
  const disposables: Array<{ dispose(): void }> = [];

  const track = <T extends { dispose(): void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // Subdivided vertex-colored smooth terrain mesh driven by sampleTerrain3D
  const segX = map.widthTiles * 2;
  const segZ = map.heightTiles * 2;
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

    const gx = Math.max(0, Math.min(map.widthTiles - 1, Math.floor(vx)));
    const gz = Math.max(0, Math.min(map.heightTiles - 1, Math.floor(vz)));
    const tile = map.tiles[gz]?.[gx] ?? meta.baseGround;
    const hex = GROUND_COLORS[tile] ?? baseHex;
    tmpColor.setHex(hex);
    const shade = 0.94 + Math.min(0.14, Math.max(-0.08, sample.height * 0.16));
    colors[i * 3] = Math.min(1, tmpColor.r * shade);
    colors[i * 3 + 1] = Math.min(1, tmpColor.g * shade);
    colors[i * 3 + 2] = Math.min(1, tmpColor.b * shade);
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.position.set(map.widthTiles / 2, 0, map.heightTiles / 2);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Shared geometries & materials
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
  const railGeo = track(new THREE.BoxGeometry(0.1, 0.22, 1));

  const trunkMat = track(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 }));
  const crownMat = track(new THREE.MeshStandardMaterial({ color: 0x1e6b3a, roughness: 0.78 }));
  const snowCrownMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }));
  const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 }));
  const cliffMat = track(new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 }));
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.2,
      metalness: 0.12,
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

  const treeTransforms: Array<{ x: number; y: number; z: number; isSnow: boolean }> = [];

  for (let gy = 0; gy < map.heightTiles; gy++) {
    for (let gx = 0; gx < map.widthTiles; gx++) {
      const kind = map.tiles[gy]?.[gx] ?? meta.baseGround;
      const wx = gx + 0.5;
      const wz = gy + 0.5;
      const h = sampleTerrain3D(map, wx, wz, seed).height;

      if (kind === 'water' || kind === 'lava') {
        const wMesh = new THREE.Mesh(tileGeo, kind === 'lava' ? lavaMat : waterMat);
        wMesh.position.set(wx, -0.07, wz);
        wMesh.receiveShadow = true;
        group.add(wMesh);
      } else if (kind === 'bridge') {
        const wMesh = new THREE.Mesh(tileGeo, waterMat);
        wMesh.position.set(wx, -0.07, wz);
        group.add(wMesh);
        const deck = new THREE.Mesh(tileGeo, bridgeMat);
        deck.position.set(wx, 0.06, wz);
        deck.castShadow = true;
        deck.receiveShadow = true;
        group.add(deck);
        if (map.tiles[gy - 1]?.[gx] !== 'bridge') {
          const rN = new THREE.Mesh(railGeo, signMat);
          rN.rotation.y = Math.PI / 2;
          rN.position.set(wx, 0.18, wz - 0.44);
          group.add(rN);
        }
        if (map.tiles[gy + 1]?.[gx] !== 'bridge') {
          const rS = new THREE.Mesh(railGeo, signMat);
          rS.rotation.y = Math.PI / 2;
          rS.position.set(wx, 0.18, wz + 0.44);
          group.add(rS);
        }
      } else if (kind === 'tree' || kind === 'snow_pine') {
        treeTransforms.push({ x: wx, y: h, z: wz, isSnow: kind === 'snow_pine' });
      } else if (kind === 'rock' || kind === 'ruin_pillar' || kind === 'ice_crystal') {
        const r = new THREE.Mesh(rockGeo, kind === 'ice_crystal' ? getColorMat(0x67e8f9) : rockMat);
        r.position.set(wx, h + 0.36, wz);
        r.scale.set(1, kind === 'ruin_pillar' ? 1.8 : 0.9, 1);
        r.castShadow = true;
        r.receiveShadow = true;
        group.add(r);
      } else if (kind === 'cliff') {
        const cliff = new THREE.Mesh(cliffGeo, cliffMat);
        cliff.position.set(wx, 0.3, wz);
        cliff.castShadow = true;
        cliff.receiveShadow = true;
        group.add(cliff);
      } else if (kind === 'house_wall' || kind === 'guild_wall' || kind === 'house_roof') {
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
      } else if (kind === 'chest') {
        const chest = new THREE.Mesh(chestGeo, chestMat);
        chest.position.set(wx, h + 0.21, wz);
        chest.castShadow = true;
        group.add(chest);
        chestMeshes.set(`${gx},${gy}`, chest);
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

  let instancedCount = 0;
  const dummy = new THREE.Object3D();

  if (treeTransforms.length > 0) {
    const isSnowBiome = treeTransforms[0]!.isSnow;
    const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeTransforms.length);
    const crown1Inst = new THREE.InstancedMesh(
      crownGeo1,
      isSnowBiome ? snowCrownMat : crownMat,
      treeTransforms.length,
    );
    const crown2Inst = new THREE.InstancedMesh(
      crownGeo2,
      isSnowBiome ? snowCrownMat : crownMat,
      treeTransforms.length,
    );
    trunksInst.castShadow = true;
    crown1Inst.castShadow = true;
    crown2Inst.castShadow = true;

    treeTransforms.forEach((t, idx) => {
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
    instancedCount += treeTransforms.length;
  }

  const poissonProps = generatePoissonVegetation3D(map, seed, 44);
  if (poissonProps.length > 0) {
    const bushes = poissonProps.filter((p) => p.kind === 'bush');
    const flowers = poissonProps.filter((p) => p.kind === 'flower_clump');
    const mushrooms = poissonProps.filter((p) => p.kind === 'mushroom');
    const pebbles = poissonProps.filter((p) => p.kind === 'pebble');

    const spawnInst = (
      items: typeof poissonProps,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      yOffset: number,
    ) => {
      if (items.length === 0) return;
      const inst = new THREE.InstancedMesh(geo, mat, items.length);
      inst.castShadow = true;
      items.forEach((item, idx) => {
        const y = sampleTerrain3D(map, item.x, item.z, seed).height;
        dummy.position.set(item.x, y + yOffset * item.scale, item.z);
        dummy.rotation.set(0, item.rotationY, 0);
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      group.add(inst);
      instancedCount += items.length;
    };

    const bushGeo = track(new THREE.DodecahedronGeometry(0.24, 1));
    const flowerGeo = track(new THREE.ConeGeometry(0.14, 0.16, 6));
    const mushGeo = track(new THREE.CylinderGeometry(0.14, 0.08, 0.18, 7));
    const pebbleGeo = track(new THREE.DodecahedronGeometry(0.12, 0));

    spawnInst(bushes, bushGeo, getColorMat(0x228b22), 0.16);
    spawnInst(flowers, flowerGeo, getColorMat(0xf43f5e), 0.08);
    spawnInst(mushrooms, mushGeo, getColorMat(0xf59e0b), 0.09);
    spawnInst(pebbles, pebbleGeo, rockMat, 0.06);
  }

  return {
    group,
    chestMeshes,
    waterMaterial: waterMat,
    instancedCount,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
