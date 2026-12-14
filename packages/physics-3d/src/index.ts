import RAPIER from '@dimforge/rapier3d-compat';
import { type WorldMapDefinition, sampleTerrain3D } from '@pokemotion/world-engine';

export interface PhysicsBodyState3D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly grounded: boolean;
}

export interface CharacterConfig3D {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly radius: number;
  readonly halfHeight: number;
}

let rapierReadyPromise: Promise<void> | null = null;

export async function ensureRapierInitialized(): Promise<void> {
  if (!rapierReadyPromise) {
    rapierReadyPromise = RAPIER.init();
  }
  await rapierReadyPromise;
}

/**
 * Coordinates conversion between 2D world pixels (tileSize = 32 px) and 3D meters (1 tile = 1.0 unit).
 */
export function world2dTo3d(
  worldX: number,
  worldY: number,
  tileSize = 32,
): { x: number; z: number } {
  return {
    x: worldX / tileSize,
    z: worldY / tileSize,
  };
}

export function world3dTo2d(
  x: number,
  z: number,
  tileSize = 32,
): { worldX: number; worldY: number } {
  return {
    worldX: x * tileSize,
    worldY: z * tileSize,
  };
}

export class RapierPhysicsWorld3D {
  private readonly world: RAPIER.World;
  private readonly controller: RAPIER.KinematicCharacterController;
  private readonly bodies = new Map<
    string,
    { body: RAPIER.RigidBody; collider: RAPIER.Collider; radius: number; halfHeight: number }
  >();
  private disposed = false;

  constructor(
    private readonly map: WorldMapDefinition,
    private readonly seed = 2002,
  ) {
    this.world = new RAPIER.World({ x: 0, y: -18, z: 0 });
    this.controller = this.world.createCharacterController(0.03);
    this.controller.setMaxSlopeClimbAngle((48 * Math.PI) / 180);
    this.controller.setMinSlopeSlideAngle((30 * Math.PI) / 180);
    this.controller.enableAutostep(0.35, 0.25, true);
    this.controller.enableSnapToGround(0.35);

    // Static ground slab spanning the entire map
    const groundBody = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(map.widthTiles / 2, -0.5, map.heightTiles / 2),
    );
    this.world.createCollider(
      RAPIER.ColliderDesc.cuboid(map.widthTiles / 2, 0.5, map.heightTiles / 2),
      groundBody,
    );

    // Static obstacle colliders for solid tiles
    for (let gy = 0; gy < map.heightTiles; gy++) {
      for (let gx = 0; gx < map.widthTiles; gx++) {
        if (!map.solidGrid[gy]?.[gx]) continue;
        const obsBody = this.world.createRigidBody(
          RAPIER.RigidBodyDesc.fixed().setTranslation(gx + 0.5, 0.8, gy + 0.5),
        );
        this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.46, 0.8, 0.46), obsBody);
      }
    }

    // Bridge deck raised slightly (y = 0.08) over water
    for (let gy = 0; gy < map.heightTiles; gy++) {
      for (let gx = 0; gx < map.widthTiles; gx++) {
        if (map.tiles[gy]?.[gx] === 'bridge') {
          const bBody = this.world.createRigidBody(
            RAPIER.RigidBodyDesc.fixed().setTranslation(gx + 0.5, 0.04, gy + 0.5),
          );
          this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 0.04, 0.5), bBody);
        }
      }
    }
  }

  addCharacter(cfg: CharacterConfig3D): void {
    if (this.disposed || this.bodies.has(cfg.id)) return;
    const body = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
        cfg.x,
        cfg.y + cfg.halfHeight + cfg.radius,
        cfg.z,
      ),
    );
    const collider = this.world.createCollider(
      RAPIER.ColliderDesc.capsule(cfg.halfHeight, cfg.radius),
      body,
    );
    this.bodies.set(cfg.id, { body, collider, radius: cfg.radius, halfHeight: cfg.halfHeight });
  }

  moveCharacter(id: string, dx: number, dy: number, dz: number): PhysicsBodyState3D {
    const entry = this.bodies.get(id);
    if (!entry || this.disposed) {
      return { x: 0, y: 0, z: 0, grounded: true };
    }
    this.controller.computeColliderMovement(entry.collider, { x: dx, y: dy, z: dz });
    const corrected = this.controller.computedMovement();
    const pos = entry.body.translation();
    const nx = pos.x + corrected.x;
    const ny = Math.max(entry.halfHeight + entry.radius, pos.y + corrected.y);
    const nz = pos.z + corrected.z;
    entry.body.setNextKinematicTranslation({ x: nx, y: ny, z: nz });
    return {
      x: nx,
      y: Math.max(0, ny - (entry.halfHeight + entry.radius)),
      z: nz,
      grounded: this.controller.computedGrounded(),
    };
  }

  step(dtSec: number): void {
    if (this.disposed) return;
    this.world.timestep = Math.min(0.05, Math.max(0.004, dtSec));
    this.world.step();
  }

  raycastSurfaceY(x: number, z: number): number {
    if (this.disposed) return 0;
    const fieldHeight = sampleTerrain3D(this.map, x, z, this.seed).height;
    const ray = new RAPIER.Ray({ x, y: 4, z }, { x: 0, y: -1, z: 0 });
    const hit = this.world.castRay(ray, 8, true);
    if (!hit) return Math.max(0, fieldHeight);
    return Math.max(fieldHeight, 4 - hit.timeOfImpact);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.bodies.clear();
    this.world.free();
  }
}
