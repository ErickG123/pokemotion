import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type EnvironmentAssetId =
  | 'tree_single_a'
  | 'tree_single_b'
  | 'trees_small'
  | 'trees_a_large'
  | 'trees_b_medium'
  | 'tree_cut_a'
  | 'rock_single_a'
  | 'rock_single_b'
  | 'rock_single_c'
  | 'rock_single_d'
  | 'hill_a'
  | 'mountain_a_grass'
  | 'waterlily_a'
  | 'waterplant_a'
  | 'fence_wood'
  | 'fence_stone'
  | 'house_a'
  | 'bridge_a'
  | 'chest'
  | 'chest_gold'
  | 'barrel_large'
  | 'crates_stacked'
  | 'pillar'
  | 'torch_lit'
  | 'rubble_large'
  | 'wall_dungeon'
  | 'banner_green'
  | 'table_medium';

export interface EnvironmentAssetSpec {
  readonly id: EnvironmentAssetId;
  readonly url: string;
  readonly targetHeight: number;
  readonly source: 'KayKitCC0';
}

export const ENVIRONMENT_ASSET_CATALOG: readonly EnvironmentAssetSpec[] = [
  {
    id: 'tree_single_a',
    url: '/assets/3d/environment/kaykit/nature/tree_single_A.gltf',
    targetHeight: 2.35,
    source: 'KayKitCC0',
  },
  {
    id: 'tree_single_b',
    url: '/assets/3d/environment/kaykit/nature/tree_single_B.gltf',
    targetHeight: 2.15,
    source: 'KayKitCC0',
  },
  {
    id: 'trees_small',
    url: '/assets/3d/environment/kaykit/nature/trees_A_small.gltf',
    targetHeight: 0.78,
    source: 'KayKitCC0',
  },
  {
    id: 'rock_single_a',
    url: '/assets/3d/environment/kaykit/nature/rock_single_A.gltf',
    targetHeight: 0.92,
    source: 'KayKitCC0',
  },
  {
    id: 'rock_single_b',
    url: '/assets/3d/environment/kaykit/nature/rock_single_B.gltf',
    targetHeight: 0.85,
    source: 'KayKitCC0',
  },
  {
    id: 'house_a',
    url: '/assets/3d/environment/kaykit/buildings/green/building_home_A_green.gltf',
    targetHeight: 1.75,
    source: 'KayKitCC0',
  },
  {
    id: 'bridge_a',
    url: '/assets/3d/environment/kaykit/buildings/neutral/building_bridge_A.gltf',
    targetHeight: 0.45,
    source: 'KayKitCC0',
  },
  {
    id: 'chest',
    url: '/assets/3d/environment/kaykit/dungeon/chest.glb',
    targetHeight: 0.62,
    source: 'KayKitCC0',
  },
  {
    id: 'chest_gold',
    url: '/assets/3d/environment/kaykit/dungeon/chest_gold.glb',
    targetHeight: 0.65,
    source: 'KayKitCC0',
  },
  {
    id: 'barrel_large',
    url: '/assets/3d/environment/kaykit/dungeon/barrel_large.glb',
    targetHeight: 0.78,
    source: 'KayKitCC0',
  },
  {
    id: 'crates_stacked',
    url: '/assets/3d/environment/kaykit/dungeon/crates_stacked.glb',
    targetHeight: 0.85,
    source: 'KayKitCC0',
  },
  {
    id: 'pillar',
    url: '/assets/3d/environment/kaykit/dungeon/pillar.glb',
    targetHeight: 2.1,
    source: 'KayKitCC0',
  },
  {
    id: 'torch_lit',
    url: '/assets/3d/environment/kaykit/dungeon/torch_lit.glb',
    targetHeight: 1.15,
    source: 'KayKitCC0',
  },
  {
    id: 'rubble_large',
    url: '/assets/3d/environment/kaykit/dungeon/rubble_large.glb',
    targetHeight: 0.72,
    source: 'KayKitCC0',
  },
  {
    id: 'trees_a_large',
    url: '/assets/3d/environment/kaykit/nature/trees_A_large.gltf',
    targetHeight: 2.45,
    source: 'KayKitCC0',
  },
  {
    id: 'trees_b_medium',
    url: '/assets/3d/environment/kaykit/nature/trees_B_medium.gltf',
    targetHeight: 1.85,
    source: 'KayKitCC0',
  },
  {
    id: 'tree_cut_a',
    url: '/assets/3d/environment/kaykit/nature/tree_single_A_cut.gltf',
    targetHeight: 0.55,
    source: 'KayKitCC0',
  },
  {
    id: 'rock_single_c',
    url: '/assets/3d/environment/kaykit/nature/rock_single_C.gltf',
    targetHeight: 0.95,
    source: 'KayKitCC0',
  },
  {
    id: 'rock_single_d',
    url: '/assets/3d/environment/kaykit/nature/rock_single_D.gltf',
    targetHeight: 0.85,
    source: 'KayKitCC0',
  },
  {
    id: 'hill_a',
    url: '/assets/3d/environment/kaykit/nature/hill_single_A.gltf',
    targetHeight: 1.15,
    source: 'KayKitCC0',
  },
  {
    id: 'mountain_a_grass',
    url: '/assets/3d/environment/kaykit/nature/mountain_A_grass.gltf',
    targetHeight: 2.1,
    source: 'KayKitCC0',
  },
  {
    id: 'waterlily_a',
    url: '/assets/3d/environment/kaykit/nature/waterlily_A.gltf',
    targetHeight: 0.16,
    source: 'KayKitCC0',
  },
  {
    id: 'waterplant_a',
    url: '/assets/3d/environment/kaykit/nature/waterplant_A.gltf',
    targetHeight: 0.35,
    source: 'KayKitCC0',
  },
  {
    id: 'fence_wood',
    url: '/assets/3d/environment/kaykit/buildings/neutral/fence_wood_straight.gltf',
    targetHeight: 0.52,
    source: 'KayKitCC0',
  },
  {
    id: 'fence_stone',
    url: '/assets/3d/environment/kaykit/buildings/neutral/fence_stone_straight.gltf',
    targetHeight: 0.55,
    source: 'KayKitCC0',
  },
  {
    id: 'wall_dungeon',
    url: '/assets/3d/environment/kaykit/dungeon/wall.glb',
    targetHeight: 2.1,
    source: 'KayKitCC0',
  },
  {
    id: 'banner_green',
    url: '/assets/3d/environment/kaykit/dungeon/banner_green.glb',
    targetHeight: 1.5,
    source: 'KayKitCC0',
  },
  {
    id: 'table_medium',
    url: '/assets/3d/environment/kaykit/dungeon/table_medium.glb',
    targetHeight: 0.72,
    source: 'KayKitCC0',
  },
];

const envTemplateCache = new Map<EnvironmentAssetId, THREE.Group>();
let envPreloadPromise: Promise<void> | null = null;

function normalizeEnvironmentTemplate(root: THREE.Group, targetHeight: number): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.add(root);
  wrapper.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = size.y > 0.001 ? targetHeight / size.y : 1;
  root.scale.setScalar(scale);
  root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  wrapper.updateMatrixWorld(true);
  return wrapper;
}

export async function preloadEnvironmentModels3D(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (!envPreloadPromise) {
    envPreloadPromise = (async () => {
      const loader = new GLTFLoader();
      await Promise.all(
        ENVIRONMENT_ASSET_CATALOG.map(async (spec) => {
          if (envTemplateCache.has(spec.id)) return;
          try {
            const gltf = await loader.loadAsync(spec.url);
            const normalized = normalizeEnvironmentTemplate(gltf.scene, spec.targetHeight);
            envTemplateCache.set(spec.id, normalized);
          } catch {
            // Explicit unavailability handled by getEnvironmentAssetStatus()
          }
        }),
      );
    })();
  }
  await envPreloadPromise;
}

export function hasEnvironmentModel3D(id: EnvironmentAssetId): boolean {
  return envTemplateCache.has(id);
}

export function cloneEnvironmentModel3D(id: EnvironmentAssetId): THREE.Group | null {
  const tpl = envTemplateCache.get(id);
  return tpl ? tpl.clone(true) : null;
}

export function getLoadedEnvironmentAssetCount(): number {
  return envTemplateCache.size;
}
