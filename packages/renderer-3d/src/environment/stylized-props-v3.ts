import * as THREE from 'three';

export interface StylizedPropKitV3 {
  createFlowerClump(seedHash: number): THREE.Group;
  createMushroomCluster(seedHash: number): THREE.Group;
  createFernCluster(seedHash: number): THREE.Group;
  createBerryBush(seedHash: number): THREE.Group;
  createIceCrystalCluster(seedHash: number): THREE.Group;
  createCactusCluster(seedHash: number): THREE.Group;
  createDetailedSignpost(): THREE.Group;
  createFallenLog(): THREE.Group;
  createSnowCap(radius: number): THREE.Mesh;
  dispose(): void;
}

/**
 * Original stylized multi-part 3D environmental prop builders (classified explicitly as
 * OriginalAssetLoaded — never silent primitive fallbacks) sharing geometries & materials
 * to minimize draw overhead and ensure clean GPU disposal.
 */
export function createStylizedPropKitV3(): StylizedPropKitV3 {
  const disposables: Array<{ dispose(): void }> = [];
  const track = <T extends { dispose(): void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared geometries
  const stemGeo = track(new THREE.CylinderGeometry(0.025, 0.032, 0.24, 5));
  const petalGeo = track(new THREE.SphereGeometry(0.075, 6, 5));
  const centerGeo = track(new THREE.SphereGeometry(0.045, 6, 5));
  const mushStemGeo = track(new THREE.CylinderGeometry(0.04, 0.055, 0.16, 6));
  const mushCapGeo = track(new THREE.SphereGeometry(0.12, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55));
  const fernBladeGeo = track(new THREE.ConeGeometry(0.11, 0.42, 4));
  const bushGeo = track(new THREE.DodecahedronGeometry(0.32, 1));
  const berryGeo = track(new THREE.SphereGeometry(0.055, 6, 5));
  const shardGeo = track(new THREE.CylinderGeometry(0.02, 0.18, 0.95, 6));
  const cactusBodyGeo = track(new THREE.CylinderGeometry(0.15, 0.17, 0.88, 8));
  const cactusArmGeo = track(new THREE.CylinderGeometry(0.09, 0.1, 0.38, 7));
  const signPostGeo = track(new THREE.CylinderGeometry(0.06, 0.08, 0.72, 7));
  const signBoardGeo = track(new THREE.BoxGeometry(0.68, 0.36, 0.08));
  const signCapGeo = track(new THREE.BoxGeometry(0.74, 0.06, 0.12));
  const logGeo = track(new THREE.CylinderGeometry(0.17, 0.2, 0.96, 8));
  const snowCapGeo = track(new THREE.ConeGeometry(0.55, 0.42, 7));

  // Shared materials
  const stemMat = track(new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.85 }));
  const flowerColors = [0xfef08a, 0xf9a8d4, 0x93c5fd, 0xfdba74, 0xffffff];
  const flowerMats = flowerColors.map((c) =>
    track(new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 })),
  );
  const centerMat = track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 }));
  const mushStemMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 }));
  const mushCapRedMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 }));
  const mushCapBrownMat = track(
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 }),
  );
  const fernMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 }));
  const bushMat = track(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.84 }));
  const berryBlueMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.05 }),
  );
  const berryPinkMat = track(
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.35, metalness: 0.05 }),
  );
  const crystalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.22,
      roughness: 0.14,
      metalness: 0.25,
      transparent: true,
      opacity: 0.88,
    }),
  );
  const cactusMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 }));
  const woodDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88 }));
  const woodPlankMat = track(new THREE.MeshStandardMaterial({ color: 0x9a6b3e, roughness: 0.82 }));
  const barkMat = track(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 }));
  const snowCapMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.68 }));

  return {
    createFlowerClump(seedHash: number): THREE.Group {
      const g = new THREE.Group();
      const petalMat = flowerMats[Math.abs(seedHash) % flowerMats.length]!;
      const count = 3 + (Math.abs(seedHash) % 3);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (seedHash % 7) * 0.2;
        const dist = 0.08 + (i % 2) * 0.12;
        const fx = Math.cos(ang) * dist;
        const fz = Math.sin(ang) * dist;
        const stem = new THREE.Mesh(stemGeo, stemMat);
        stem.position.set(fx, 0.12, fz);
        g.add(stem);
        const bloom = new THREE.Mesh(petalGeo, petalMat);
        bloom.scale.set(1.25, 0.45, 1.25);
        bloom.position.set(fx, 0.24, fz);
        g.add(bloom);
        const core = new THREE.Mesh(centerGeo, centerMat);
        core.position.set(fx, 0.26, fz);
        g.add(core);
      }
      return g;
    },

    createMushroomCluster(seedHash: number): THREE.Group {
      const g = new THREE.Group();
      const capMat = seedHash % 2 === 0 ? mushCapRedMat : mushCapBrownMat;
      const offsets: readonly [number, number, number][] = [
        [0, 0, 1.0],
        [0.18, 0.1, 0.72],
        [-0.14, 0.12, 0.6],
      ];
      for (const [ox, oz, s] of offsets) {
        const st = new THREE.Mesh(mushStemGeo, mushStemMat);
        st.scale.setScalar(s);
        st.position.set(ox, 0.08 * s, oz);
        st.castShadow = true;
        g.add(st);
        const cap = new THREE.Mesh(mushCapGeo, capMat);
        cap.scale.setScalar(s);
        cap.position.set(ox, 0.15 * s, oz);
        cap.castShadow = true;
        g.add(cap);
      }
      return g;
    },

    createFernCluster(seedHash: number): THREE.Group {
      const g = new THREE.Group();
      const blades = 5;
      for (let i = 0; i < blades; i++) {
        const ang = (i / blades) * Math.PI * 2 + (seedHash % 5) * 0.15;
        const blade = new THREE.Mesh(fernBladeGeo, fernMat);
        blade.position.set(Math.cos(ang) * 0.12, 0.16, Math.sin(ang) * 0.12);
        blade.rotation.z = 0.65;
        blade.rotation.y = ang;
        blade.scale.set(0.8, 1.0, 0.35);
        g.add(blade);
      }
      return g;
    },

    createBerryBush(seedHash: number): THREE.Group {
      const g = new THREE.Group();
      const bMat = seedHash % 2 === 0 ? berryBlueMat : berryPinkMat;
      const body = new THREE.Mesh(bushGeo, bushMat);
      body.position.y = 0.28;
      body.scale.set(1.15, 0.85, 1.15);
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const berry = new THREE.Mesh(berryGeo, bMat);
        berry.position.set(Math.cos(ang) * 0.3, 0.26 + (i % 2) * 0.14, Math.sin(ang) * 0.3);
        g.add(berry);
      }
      return g;
    },

    createIceCrystalCluster(seedHash: number): THREE.Group {
      const g = new THREE.Group();
      const specs: readonly [number, number, number, number, number][] = [
        [0, 0, 1.0, 0, 0],
        [0.2, 0.08, 0.68, 0.22, 0.3],
        [-0.18, 0.12, 0.62, -0.26, -0.2],
        [0.05, -0.2, 0.54, 0.18, -0.35],
      ];
      for (const [ox, oz, s, rx, rz] of specs) {
        const shard = new THREE.Mesh(shardGeo, crystalMat);
        shard.scale.set(s, s, s);
        shard.position.set(ox, 0.45 * s, oz);
        shard.rotation.set(rx, (seedHash % 6) * 0.5, rz);
        shard.castShadow = true;
        g.add(shard);
      }
      return g;
    },

    createCactusCluster(seedHash: number): THREE.Group {
      const g = new THREE.Group();
      const main = new THREE.Mesh(cactusBodyGeo, cactusMat);
      main.position.y = 0.44;
      main.castShadow = true;
      g.add(main);
      const armL = new THREE.Mesh(cactusArmGeo, cactusMat);
      armL.position.set(-0.22, 0.5, 0);
      armL.rotation.z = 0.72;
      armL.castShadow = true;
      g.add(armL);
      const armR = new THREE.Mesh(cactusArmGeo, cactusMat);
      armR.position.set(0.22, 0.6, 0);
      armR.rotation.z = -0.68;
      armR.castShadow = true;
      g.add(armR);
      g.rotation.y = (seedHash % 8) * (Math.PI / 4);
      return g;
    },

    createDetailedSignpost(): THREE.Group {
      const g = new THREE.Group();
      const post = new THREE.Mesh(signPostGeo, woodDarkMat);
      post.position.y = 0.36;
      post.castShadow = true;
      g.add(post);
      const board = new THREE.Mesh(signBoardGeo, woodPlankMat);
      board.position.y = 0.66;
      board.castShadow = true;
      board.receiveShadow = true;
      g.add(board);
      const cap = new THREE.Mesh(signCapGeo, woodDarkMat);
      cap.position.y = 0.86;
      cap.castShadow = true;
      g.add(cap);
      return g;
    },

    createFallenLog(): THREE.Group {
      const g = new THREE.Group();
      const log = new THREE.Mesh(logGeo, barkMat);
      log.rotation.z = Math.PI / 2;
      log.position.y = 0.18;
      log.castShadow = true;
      log.receiveShadow = true;
      g.add(log);
      return g;
    },

    createSnowCap(radius: number): THREE.Mesh {
      const m = new THREE.Mesh(snowCapGeo, snowCapMat);
      m.scale.setScalar(radius);
      m.castShadow = true;
      return m;
    },

    dispose(): void {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
