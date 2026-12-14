import * as THREE from 'three';
import type { RegionMetadata, TileKind, WorldMapDefinition } from '@pokemotion/world-engine';

export interface BuiltWorld3D {
  readonly group: THREE.Group;
  readonly chestMeshes: Map<string, THREE.Mesh>;
  readonly waterMaterial: THREE.MeshStandardMaterial;
  dispose(): void;
}

const GROUND_COLORS: Readonly<Partial<Record<TileKind, number>>> = {
  grass: 0x3da35d,
  tall_grass: 0x2f854b,
  flowers: 0x45b36b,
  path: 0xd6b88e,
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
};

export function buildWorld3D(map: WorldMapDefinition, meta: RegionMetadata): BuiltWorld3D {
  const group = new THREE.Group();
  const chestMeshes = new Map<string, THREE.Mesh>();
  const disposables: Array<{ dispose(): void }> = [];

  const track = <T extends { dispose(): void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // Base terrain plane
  const baseColor = GROUND_COLORS[meta.baseGround] ?? 0x3da35d;
  const groundGeo = track(new THREE.PlaneGeometry(map.widthTiles, map.heightTiles));
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = track(new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.92 }));
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.position.set(map.widthTiles / 2, 0, map.heightTiles / 2);
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Shared geometries & materials for clean instancing / memory efficiency
  const tileGeo = track(new THREE.BoxGeometry(1, 0.04, 1));
  const trunkGeo = track(new THREE.CylinderGeometry(0.14, 0.2, 0.7, 7));
  const crownGeo1 = track(new THREE.ConeGeometry(0.58, 0.85, 8));
  const crownGeo2 = track(new THREE.ConeGeometry(0.42, 0.65, 8));
  const rockGeo = track(new THREE.DodecahedronGeometry(0.42, 0));
  const cliffGeo = track(new THREE.BoxGeometry(1, 0.65, 1));
  const cottageWallGeo = track(new THREE.BoxGeometry(0.95, 0.9, 0.95));
  const roofGeo = track(new THREE.ConeGeometry(0.75, 0.55, 4));
  const chestGeo = track(new THREE.BoxGeometry(0.55, 0.42, 0.4));
  const signGeo = track(new THREE.BoxGeometry(0.5, 0.35, 0.1));

  const trunkMat = track(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 }));
  const crownMat = track(new THREE.MeshStandardMaterial({ color: 0x1e6b3a, roughness: 0.78 }));
  const snowCrownMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }));
  const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 }));
  const cliffMat = track(new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 }));
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.22,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88,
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

  for (let gy = 0; gy < map.heightTiles; gy++) {
    for (let gx = 0; gx < map.widthTiles; gx++) {
      const kind = map.tiles[gy]?.[gx] ?? meta.baseGround;
      const wx = gx + 0.5;
      const wz = gy + 0.5;

      if (kind === 'water' || kind === 'lava') {
        const wMesh = new THREE.Mesh(tileGeo, kind === 'lava' ? lavaMat : waterMat);
        wMesh.position.set(wx, -0.04, wz);
        wMesh.receiveShadow = true;
        group.add(wMesh);
      } else if (kind === 'bridge') {
        const wMesh = new THREE.Mesh(tileGeo, waterMat);
        wMesh.position.set(wx, -0.04, wz);
        group.add(wMesh);
        const deck = new THREE.Mesh(tileGeo, bridgeMat);
        deck.position.set(wx, 0.06, wz);
        deck.castShadow = true;
        deck.receiveShadow = true;
        group.add(deck);
      } else if (kind === 'tree' || kind === 'snow_pine') {
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(wx, 0.35, wz);
        trunk.castShadow = true;
        group.add(trunk);
        const cMat = kind === 'snow_pine' ? snowCrownMat : crownMat;
        const c1 = new THREE.Mesh(crownGeo1, cMat);
        c1.position.set(wx, 0.92, wz);
        c1.castShadow = true;
        group.add(c1);
        const c2 = new THREE.Mesh(crownGeo2, cMat);
        c2.position.set(wx, 1.38, wz);
        c2.castShadow = true;
        group.add(c2);
      } else if (kind === 'rock' || kind === 'ruin_pillar' || kind === 'ice_crystal') {
        const r = new THREE.Mesh(rockGeo, kind === 'ice_crystal' ? getColorMat(0x67e8f9) : rockMat);
        r.position.set(wx, 0.38, wz);
        r.scale.set(1, kind === 'ruin_pillar' ? 1.8 : 0.9, 1);
        r.castShadow = true;
        r.receiveShadow = true;
        group.add(r);
      } else if (kind === 'cliff') {
        const cliff = new THREE.Mesh(cliffGeo, cliffMat);
        cliff.position.set(wx, 0.32, wz);
        cliff.castShadow = true;
        cliff.receiveShadow = true;
        group.add(cliff);
      } else if (kind === 'house_wall' || kind === 'guild_wall' || kind === 'house_roof') {
        const wall = new THREE.Mesh(
          cottageWallGeo,
          kind === 'guild_wall' ? getColorMat(0x64748b) : cottageWallMat,
        );
        wall.position.set(wx, 0.45, wz);
        wall.castShadow = true;
        wall.receiveShadow = true;
        group.add(wall);
        if (kind === 'house_roof') {
          const roof = new THREE.Mesh(roofGeo, roofMat);
          roof.position.set(wx, 1.15, wz);
          roof.rotation.y = Math.PI / 4;
          roof.castShadow = true;
          group.add(roof);
        }
      } else if (kind === 'chest') {
        const chest = new THREE.Mesh(chestGeo, chestMat);
        chest.position.set(wx, 0.21, wz);
        chest.castShadow = true;
        group.add(chest);
        chestMeshes.set(`${gx},${gy}`, chest);
      } else if (kind === 'sign') {
        const post = new THREE.Mesh(trunkGeo, signMat);
        post.scale.set(0.45, 0.65, 0.45);
        post.position.set(wx, 0.22, wz);
        group.add(post);
        const board = new THREE.Mesh(signGeo, signMat);
        board.position.set(wx, 0.55, wz);
        board.castShadow = true;
        group.add(board);
      } else if (kind === 'cactus') {
        const cac = new THREE.Mesh(trunkGeo, getColorMat(0x16a34a));
        cac.position.set(wx, 0.4, wz);
        cac.castShadow = true;
        group.add(cac);
      } else if (kind !== meta.baseGround) {
        const col = GROUND_COLORS[kind];
        if (col !== undefined) {
          const tile = new THREE.Mesh(tileGeo, getColorMat(col));
          tile.position.set(wx, 0.01, wz);
          tile.receiveShadow = true;
          group.add(tile);
        }
      }
    }
  }

  return {
    group,
    chestMeshes,
    waterMaterial: waterMat,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
