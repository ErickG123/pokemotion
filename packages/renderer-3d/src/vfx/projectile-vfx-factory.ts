import * as THREE from 'three';

export type ProjectileStyle3D =
  | 'bubble'
  | 'leaf_blade'
  | 'flame_orb'
  | 'water_jet'
  | 'star_swift'
  | 'rock_chunk'
  | 'shadow_orb'
  | 'ice_shard'
  | 'electric_bolt'
  | 'poison_needle'
  | 'energy_orb';

const MOVE_PROJECTILE_STYLE: Readonly<Record<string, ProjectileStyle3D>> = {
  bubble: 'bubble',
  water_gun: 'water_jet',
  water_pulse: 'bubble',
  hydro_pump: 'water_jet',
  razor_leaf: 'leaf_blade',
  magical_leaf: 'leaf_blade',
  ember: 'flame_orb',
  flamethrower: 'flame_orb',
  fire_spin: 'flame_orb',
  swift: 'star_swift',
  rock_throw: 'rock_chunk',
  mud_slap: 'rock_chunk',
  shadow_ball: 'shadow_orb',
  ice_beam: 'ice_shard',
  powder_snow: 'ice_shard',
  thunder_shock: 'electric_bolt',
  thunderbolt: 'electric_bolt',
  spark: 'electric_bolt',
  poison_sting: 'poison_needle',
};

export function resolveProjectileStyle3D(moveId: string, elementType: string): ProjectileStyle3D {
  const byMove = MOVE_PROJECTILE_STYLE[moveId];
  if (byMove) return byMove;
  switch (elementType) {
    case 'water':
      return 'water_jet';
    case 'grass':
      return 'leaf_blade';
    case 'fire':
      return 'flame_orb';
    case 'electric':
      return 'electric_bolt';
    case 'ice':
      return 'ice_shard';
    case 'rock':
    case 'ground':
      return 'rock_chunk';
    case 'ghost':
    case 'dark':
      return 'shadow_orb';
    case 'poison':
      return 'poison_needle';
    default:
      return 'energy_orb';
  }
}

/**
 * Creates a move-specific 3D projectile visual (WORLD-03.10.04) so projectiles
 * never collapse to a single generic colored sphere across all moves.
 */
export function createMoveProjectileMesh3D(
  moveId: string,
  elementType: string,
  colorHex: number,
): THREE.Group {
  const style = resolveProjectileStyle3D(moveId, elementType);
  const group = new THREE.Group();

  if (style === 'leaf_blade') {
    const geo = new THREE.ConeGeometry(0.14, 0.42, 4);
    geo.scale(1.2, 1, 0.25);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x15803d,
      emissiveIntensity: 0.25,
      roughness: 0.5,
    });
    group.add(new THREE.Mesh(geo, mat));
  } else if (style === 'bubble') {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.2,
      roughness: 0.1,
      metalness: 0.15,
      transparent: true,
      opacity: 0.82,
    });
    const big = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mat);
    const small = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat);
    small.position.set(0.14, 0.08, -0.06);
    group.add(big, small);
  } else if (style === 'water_jet') {
    const geo = new THREE.ConeGeometry(0.15, 0.55, 8);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.9,
    });
    group.add(new THREE.Mesh(geo, mat));
  } else if (style === 'flame_orb') {
    const core = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.17, 0),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    const outer = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24, 0),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.72 }),
    );
    group.add(core, outer);
  } else if (style === 'star_swift') {
    const geo = new THREE.OctahedronGeometry(0.19, 0);
    geo.scale(1.2, 0.35, 1.2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    group.add(new THREE.Mesh(geo, mat));
  } else if (style === 'rock_chunk') {
    const geo = new THREE.DodecahedronGeometry(0.22, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 });
    group.add(new THREE.Mesh(geo, mat));
  } else if (style === 'shadow_orb') {
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x1e1b4b }),
    );
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x7e22ce, transparent: true, opacity: 0.55 }),
    );
    group.add(core, halo);
  } else if (style === 'ice_shard') {
    const geo = new THREE.CylinderGeometry(0.02, 0.13, 0.52, 6);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xa5f3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.9,
    });
    group.add(new THREE.Mesh(geo, mat));
  } else if (style === 'electric_bolt') {
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    geo.scale(0.65, 0.65, 2.2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    group.add(new THREE.Mesh(geo, mat));
  } else if (style === 'poison_needle') {
    const geo = new THREE.ConeGeometry(0.07, 0.42, 6);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    group.add(new THREE.Mesh(geo, mat));
  } else {
    const geo = new THREE.IcosahedronGeometry(0.17, 1);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    group.add(new THREE.Mesh(geo, mat));
  }

  return group;
}

export function disposeProjectileGroup3D(group: THREE.Group): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
}
