import RAPIER from '@dimforge/rapier3d-compat';
import { type WorldMapDefinition, sampleTerrain3D } from '@pokemotion/world-engine';
import {
  canTraverseSurface,
  computeCharacterSockets,
  LOCOMOTION_PROFILES,
  resolveSpeciesLocomotionProfile,
} from './locomotion-profiles';
import {
  type CharacterConfig3D,
  type CharacterDebugSnapshot3D,
  type CharacterIntent3D,
  FIXED_PHYSICS_DT,
  type LocomotionProfile3D,
  type LocomotionState3D,
  MAX_PHYSICS_SUBSTEPS,
  PHYSICS_COLLISION_GROUP,
  type PhysicsBodyState3D,
  type SurfaceId3D,
} from './physics-3d.model';

export * from './physics-3d.model';
export * from './locomotion-profiles';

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

function packInteractionGroups(membership: number, filter: number): number {
  return ((membership & 0xffff) << 16) | (filter & 0xffff);
}

interface CharacterEntry {
  readonly id: string;
  readonly body: RAPIER.RigidBody;
  readonly collider: RAPIER.Collider;
  readonly radius: number;
  readonly halfHeight: number;
  profile: LocomotionProfile3D;
  readonly eyeHeight?: number;
  vx: number;
  vy: number;
  vz: number;
  locomotionState: LocomotionState3D;
  dodgeRemainingSec: number;
  dodgeInvulnRemainingSec: number;
  dodgeDirX: number;
  dodgeDirZ: number;
  stunRemainingSec: number;
  knockbackVx: number;
  knockbackVz: number;
  knockbackRemainingSec: number;
  landingTimerSec: number;
  lastSafeX: number;
  lastSafeZ: number;
  lastState: PhysicsBodyState3D;
}

const GRAVITY_Y = -18;

export class RapierPhysicsWorld3D {
  private readonly world: RAPIER.World;
  private readonly controller: RAPIER.KinematicCharacterController;
  private readonly bodies = new Map<string, CharacterEntry>();
  private accumulatorSec = 0;
  private disposed = false;

  constructor(
    private readonly map: WorldMapDefinition,
    private readonly seed = 2002,
  ) {
    this.world = new RAPIER.World({ x: 0, y: GRAVITY_Y, z: 0 });
    this.controller = this.world.createCharacterController(0.03);
    this.controller.setMaxSlopeClimbAngle((48 * Math.PI) / 180);
    this.controller.setMinSlopeSlideAngle((30 * Math.PI) / 180);
    this.controller.enableAutostep(0.38, 0.25, true);
    this.controller.enableSnapToGround(0.35);

    // Build heightfield collider matching sampleTerrain3D 1:1
    const nrows = map.heightTiles * 2;
    const ncols = map.widthTiles * 2;
    const heights = new Float32Array((nrows + 1) * (ncols + 1));
    for (let col = 0; col <= ncols; col++) {
      const wx = (col / ncols) * map.widthTiles;
      for (let row = 0; row <= nrows; row++) {
        const wz = (row / nrows) * map.heightTiles;
        const sample = sampleTerrain3D(map, wx, wz, seed);
        heights[col * (nrows + 1) + row] = sample.height;
      }
    }
    const terrainBody = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(map.widthTiles / 2, 0, map.heightTiles / 2),
    );
    const terrainCollider = RAPIER.ColliderDesc.heightfield(nrows, ncols, heights, {
      x: map.widthTiles,
      y: 1,
      z: map.heightTiles,
    }).setCollisionGroups(
      packInteractionGroups(
        PHYSICS_COLLISION_GROUP.TERRAIN,
        PHYSICS_COLLISION_GROUP.CHARACTER | PHYSICS_COLLISION_GROUP.SENSOR,
      ),
    );
    this.world.createCollider(terrainCollider, terrainBody);

    // Static obstacle colliders for solid tiles (exclude water & lava so swimmers/flyers can traverse freely!)
    for (let gy = 0; gy < map.heightTiles; gy++) {
      for (let gx = 0; gx < map.widthTiles; gx++) {
        if (!map.solidGrid[gy]?.[gx]) continue;
        const tile = map.tiles[gy]?.[gx];
        if (tile === 'water' || tile === 'lava') continue;
        const baseH = sampleTerrain3D(map, gx + 0.5, gy + 0.5, seed).height;
        const obsBody = this.world.createRigidBody(
          RAPIER.RigidBodyDesc.fixed().setTranslation(gx + 0.5, baseH + 0.8, gy + 0.5),
        );
        this.world.createCollider(
          RAPIER.ColliderDesc.cuboid(0.46, 0.8, 0.46).setCollisionGroups(
            packInteractionGroups(
              PHYSICS_COLLISION_GROUP.OBSTACLE,
              PHYSICS_COLLISION_GROUP.CHARACTER | PHYSICS_COLLISION_GROUP.SENSOR,
            ),
          ),
          obsBody,
        );
      }
    }

    // Bridge deck colliders raised above depressed river channel
    for (let gy = 0; gy < map.heightTiles; gy++) {
      for (let gx = 0; gx < map.widthTiles; gx++) {
        if (map.tiles[gy]?.[gx] === 'bridge') {
          const bBody = this.world.createRigidBody(
            RAPIER.RigidBodyDesc.fixed().setTranslation(gx + 0.5, 0.04, gy + 0.5),
          );
          this.world.createCollider(
            RAPIER.ColliderDesc.cuboid(0.5, 0.04, 0.5).setCollisionGroups(
              packInteractionGroups(
                PHYSICS_COLLISION_GROUP.BRIDGE,
                PHYSICS_COLLISION_GROUP.CHARACTER | PHYSICS_COLLISION_GROUP.SENSOR,
              ),
            ),
            bBody,
          );
        }
      }
    }

    this.world.step();
  }

  addCharacter(cfg: CharacterConfig3D): PhysicsBodyState3D {
    if (this.disposed) {
      return this.emptyState();
    }
    const existing = this.bodies.get(cfg.id);
    if (existing) {
      return existing.lastState;
    }

    const profile =
      cfg.profile ?? resolveSpeciesLocomotionProfile(cfg.speciesNationalId, cfg.types);
    const safePos = this.findNearestValidPosition(cfg.x, cfg.z, profile);
    const groundY = this.raycastSurfaceY(safePos.x, safePos.z);
    const startGroundY = Math.max(groundY, cfg.y);

    const body = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
        safePos.x,
        startGroundY + cfg.halfHeight + cfg.radius,
        safePos.z,
      ),
    );
    const collider = this.world.createCollider(
      RAPIER.ColliderDesc.capsule(cfg.halfHeight, cfg.radius).setCollisionGroups(
        packInteractionGroups(
          PHYSICS_COLLISION_GROUP.CHARACTER,
          PHYSICS_COLLISION_GROUP.TERRAIN |
            PHYSICS_COLLISION_GROUP.BRIDGE |
            PHYSICS_COLLISION_GROUP.OBSTACLE,
        ),
      ),
      body,
    );

    const surfaceId = this.resolveSurfaceAt(safePos.x, safePos.z, startGroundY);
    const initState = this.deriveLocomotionState(profile, surfaceId, true, 0, 0, 0, 0);
    const sockets = computeCharacterSockets(
      profile,
      initState,
      startGroundY,
      cfg.radius,
      cfg.halfHeight,
      cfg.eyeHeight,
    );

    const state: PhysicsBodyState3D = {
      x: safePos.x,
      y: startGroundY,
      z: safePos.z,
      vx: 0,
      vy: 0,
      vz: 0,
      grounded: true,
      surfaceId,
      locomotionState: initState,
      groundAnchorY: sockets.groundAnchorY,
      visualPivotY: sockets.visualPivotY,
      eyeHeight: sockets.eyeHeight,
      invulnerable: false,
      speed: 0,
    };

    this.bodies.set(cfg.id, {
      id: cfg.id,
      body,
      collider,
      radius: cfg.radius,
      halfHeight: cfg.halfHeight,
      profile,
      eyeHeight: cfg.eyeHeight,
      vx: 0,
      vy: 0,
      vz: 0,
      locomotionState: initState,
      dodgeRemainingSec: 0,
      dodgeInvulnRemainingSec: 0,
      dodgeDirX: 0,
      dodgeDirZ: 1,
      stunRemainingSec: 0,
      knockbackVx: 0,
      knockbackVz: 0,
      knockbackRemainingSec: 0,
      landingTimerSec: 0,
      lastSafeX: safePos.x,
      lastSafeZ: safePos.z,
      lastState: state,
    });
    return state;
  }

  removeCharacter(id: string): void {
    const entry = this.bodies.get(id);
    if (!entry || this.disposed) return;
    this.world.removeRigidBody(entry.body);
    this.bodies.delete(id);
  }

  updateCharacterProfile(
    id: string,
    speciesNationalId: number,
    types: readonly string[] = [],
  ): LocomotionProfile3D | null {
    const entry = this.bodies.get(id);
    if (!entry || this.disposed) return null;
    entry.profile = resolveSpeciesLocomotionProfile(speciesNationalId, types);
    return entry.profile;
  }

  setCharacterPosition(id: string, x: number, z: number): PhysicsBodyState3D {
    const entry = this.bodies.get(id);
    if (!entry || this.disposed) return this.emptyState();
    const safe = this.findNearestValidPosition(x, z, entry.profile);
    const groundY = this.raycastSurfaceY(safe.x, safe.z);
    entry.body.setNextKinematicTranslation({
      x: safe.x,
      y: groundY + entry.halfHeight + entry.radius,
      z: safe.z,
    });
    entry.vx = 0;
    entry.vy = 0;
    entry.vz = 0;
    entry.lastSafeX = safe.x;
    entry.lastSafeZ = safe.z;
    const surfaceId = this.resolveSurfaceAt(safe.x, safe.z, groundY);
    const sockets = computeCharacterSockets(
      entry.profile,
      entry.locomotionState,
      groundY,
      entry.radius,
      entry.halfHeight,
      entry.eyeHeight,
    );
    entry.lastState = {
      ...entry.lastState,
      x: safe.x,
      y: groundY,
      z: safe.z,
      vx: 0,
      vy: 0,
      vz: 0,
      grounded: true,
      surfaceId,
      groundAnchorY: sockets.groundAnchorY,
      visualPivotY: sockets.visualPivotY,
      speed: 0,
    };
    return entry.lastState;
  }

  triggerDodge(id: string, dirX: number, dirZ: number): boolean {
    const entry = this.bodies.get(id);
    if (!entry || this.disposed || entry.stunRemainingSec > 0 || entry.dodgeRemainingSec > 0) {
      return false;
    }
    const len = Math.hypot(dirX, dirZ);
    const nx = len > 0.001 ? dirX / len : 0;
    const nz = len > 0.001 ? dirZ / len : 1;
    entry.dodgeDirX = nx;
    entry.dodgeDirZ = nz;
    entry.dodgeRemainingSec = entry.profile.dodgeDurationSec;
    entry.dodgeInvulnRemainingSec = entry.profile.dodgeInvulnSec;
    entry.locomotionState = 'dodging';
    return true;
  }

  applyKnockback(id: string, impulseX: number, impulseZ: number, durationSec = 0.18): void {
    const entry = this.bodies.get(id);
    if (!entry || this.disposed) return;
    entry.knockbackVx = impulseX;
    entry.knockbackVz = impulseZ;
    entry.knockbackRemainingSec = Math.max(0.05, durationSec);
  }

  applyStun(id: string, durationSec: number): void {
    const entry = this.bodies.get(id);
    if (!entry || this.disposed) return;
    entry.stunRemainingSec = Math.max(entry.stunRemainingSec, durationSec);
    entry.locomotionState = 'stunned';
  }

  /**
   * Advances simulation using a deterministic fixed timestep accumulator (1/60s),
   * guaranteeing identical physics across 30/60/120 FPS render rates.
   */
  advanceFixed(dtSec: number, onFixedStep: (fixedDt: number) => void): number {
    if (this.disposed) return 0;
    this.accumulatorSec = Math.min(0.2, this.accumulatorSec + Math.max(0, dtSec));
    let substeps = 0;
    while (this.accumulatorSec >= FIXED_PHYSICS_DT - 1e-6 && substeps < MAX_PHYSICS_SUBSTEPS) {
      onFixedStep(FIXED_PHYSICS_DT);
      this.step(FIXED_PHYSICS_DT);
      this.accumulatorSec = Math.max(0, this.accumulatorSec - FIXED_PHYSICS_DT);
      substeps++;
    }
    return substeps;
  }

  stepCharacterLocomotion(
    id: string,
    intent: CharacterIntent3D,
    dtSec = FIXED_PHYSICS_DT,
  ): PhysicsBodyState3D {
    const entry = this.bodies.get(id);
    if (!entry || this.disposed) return this.emptyState();

    // Update timers
    if (entry.dodgeRemainingSec > 0) {
      entry.dodgeRemainingSec = Math.max(0, entry.dodgeRemainingSec - dtSec);
    }
    if (entry.dodgeInvulnRemainingSec > 0) {
      entry.dodgeInvulnRemainingSec = Math.max(0, entry.dodgeInvulnRemainingSec - dtSec);
    }
    if (entry.stunRemainingSec > 0) {
      entry.stunRemainingSec = Math.max(0, entry.stunRemainingSec - dtSec);
    }
    if (entry.knockbackRemainingSec > 0) {
      entry.knockbackRemainingSec = Math.max(0, entry.knockbackRemainingSec - dtSec);
      if (entry.knockbackRemainingSec <= 0) {
        entry.knockbackVx = 0;
        entry.knockbackVz = 0;
      }
    }
    if (entry.landingTimerSec > 0) {
      entry.landingTimerSec = Math.max(0, entry.landingTimerSec - dtSec);
    }

    if (intent.dodge && entry.dodgeRemainingSec <= 0 && entry.stunRemainingSec <= 0) {
      const dx = intent.dodgeDirX ?? intent.moveX;
      const dz = intent.dodgeDirZ ?? intent.moveZ;
      this.triggerDodge(id, dx, dz);
    }

    // Surface-specific locomotion physics (ice glide, swamp mud slowdown, sand drag)
    const activeSurface = entry.lastState.surfaceId;
    const surfaceSpeedMul =
      activeSurface === 'swamp'
        ? 0.65
        : activeSurface === 'sand'
          ? 0.9
          : activeSurface === 'ice'
            ? 1.12
            : 1.0;
    const surfaceFrictionMul =
      activeSurface === 'ice' ? 0.16 : activeSurface === 'swamp' ? 1.25 : 1.0;

    // Horizontal velocity target
    let targetVx = 0;
    let targetVz = 0;
    if (entry.stunRemainingSec <= 0) {
      if (entry.dodgeRemainingSec > 0) {
        targetVx = entry.dodgeDirX * entry.profile.dodgeSpeed;
        targetVz = entry.dodgeDirZ * entry.profile.dodgeSpeed;
      } else {
        const mag = Math.hypot(intent.moveX, intent.moveZ);
        if (mag > 0.01) {
          const norm = mag > 1 ? 1 / mag : 1;
          const speed =
            entry.profile.maxSpeed *
            surfaceSpeedMul *
            (intent.sprint ? entry.profile.sprintMultiplier : 1) *
            (intent.attacking ? 0.65 : 1);
          targetVx = intent.moveX * norm * speed;
          targetVz = intent.moveZ * norm * speed;
        }
      }
    }

    const rate =
      (Math.hypot(targetVx, targetVz) > 0.01
        ? entry.profile.acceleration
        : entry.profile.deceleration) * surfaceFrictionMul;
    const blend = Math.min(1, rate * dtSec);
    entry.vx += (targetVx - entry.vx) * blend;
    entry.vz += (targetVz - entry.vz) * blend;

    const totalVx = entry.vx + (entry.knockbackRemainingSec > 0 ? entry.knockbackVx : 0);
    const totalVz = entry.vz + (entry.knockbackRemainingSec > 0 ? entry.knockbackVz : 0);

    const pos = entry.body.translation();
    const prevGrounded = entry.lastState.grounded;

    if (
      intent.jump &&
      prevGrounded &&
      entry.stunRemainingSec <= 0 &&
      entry.profile.capability !== 'aquatic'
    ) {
      entry.vy = entry.profile.jumpImpulse;
    } else if (entry.profile.capability === 'flying' || entry.profile.capability === 'hover') {
      entry.vy = Math.max(-2, entry.vy + GRAVITY_Y * 0.25 * dtSec);
    } else {
      entry.vy = Math.max(-24, entry.vy + GRAVITY_Y * dtSec);
    }

    let reqDx = totalVx * dtSec;
    let reqDz = totalVz * dtSec;
    const reqDy = entry.vy * dtSec;

    // Enforce surface traversal permissions per axis so sliding along water/lava edges works cleanly
    const curGroundY = pos.y - (entry.halfHeight + entry.radius);
    const nextSurfX = this.resolveSurfaceAt(pos.x + reqDx, pos.z, curGroundY);
    if (!canTraverseSurface(entry.profile, nextSurfX)) {
      reqDx = 0;
      entry.vx = 0;
    }
    const nextSurfZ = this.resolveSurfaceAt(pos.x, pos.z + reqDz, curGroundY);
    if (!canTraverseSurface(entry.profile, nextSurfZ)) {
      reqDz = 0;
      entry.vz = 0;
    }

    this.controller.computeColliderMovement(entry.collider, { x: reqDx, y: reqDy, z: reqDz });
    const corrected = this.controller.computedMovement();
    const grounded = this.controller.computedGrounded();

    let nx = Math.max(0.5, Math.min(this.map.widthTiles - 0.5, pos.x + corrected.x));
    let nz = Math.max(0.5, Math.min(this.map.heightTiles - 0.5, pos.z + corrected.z));
    const minGroundY = sampleTerrain3D(this.map, nx, nz, this.seed).height;
    let ny = Math.max(minGroundY + entry.halfHeight + entry.radius, pos.y + corrected.y);

    if (grounded && entry.vy < 0) {
      entry.vy = 0;
    }

    let groundAnchorY = ny - (entry.halfHeight + entry.radius);
    let surfaceId = this.resolveSurfaceAt(nx, nz, groundAnchorY);
    if (!canTraverseSurface(entry.profile, surfaceId)) {
      nx = entry.lastSafeX;
      nz = entry.lastSafeZ;
      groundAnchorY = this.raycastSurfaceY(nx, nz);
      ny = groundAnchorY + entry.halfHeight + entry.radius;
      surfaceId = this.resolveSurfaceAt(nx, nz, groundAnchorY);
    } else {
      entry.lastSafeX = nx;
      entry.lastSafeZ = nz;
    }

    entry.body.setNextKinematicTranslation({ x: nx, y: ny, z: nz });

    if (!prevGrounded && grounded) {
      entry.landingTimerSec = 0.12;
    }

    const nextState = this.deriveLocomotionState(
      entry.profile,
      surfaceId,
      grounded,
      entry.vy,
      entry.dodgeRemainingSec,
      entry.stunRemainingSec,
      entry.landingTimerSec,
    );
    entry.locomotionState = nextState;

    const sockets = computeCharacterSockets(
      entry.profile,
      nextState,
      groundAnchorY,
      entry.radius,
      entry.halfHeight,
      entry.eyeHeight,
    );

    const speed = Math.hypot(corrected.x, corrected.z) / Math.max(1e-5, dtSec);
    entry.lastState = {
      x: nx,
      y: groundAnchorY,
      z: nz,
      vx: entry.vx,
      vy: entry.vy,
      vz: entry.vz,
      grounded,
      surfaceId,
      locomotionState: nextState,
      groundAnchorY: sockets.groundAnchorY,
      visualPivotY: sockets.visualPivotY,
      eyeHeight: sockets.eyeHeight,
      invulnerable: entry.dodgeInvulnRemainingSec > 0,
      speed,
      environmentalDamagePerSec: surfaceId === 'lava' ? 12 : 0,
    };
    return entry.lastState;
  }

  /**
   * Legacy direct delta helper preserved for callers migrating incrementally.
   */
  moveCharacter(id: string, dx: number, dy: number, dz: number): PhysicsBodyState3D {
    const entry = this.bodies.get(id);
    if (!entry || this.disposed) {
      return this.emptyState();
    }
    this.controller.computeColliderMovement(entry.collider, { x: dx, y: dy, z: dz });
    const corrected = this.controller.computedMovement();
    const pos = entry.body.translation();
    const nx = pos.x + corrected.x;
    const nz = pos.z + corrected.z;
    const minY =
      sampleTerrain3D(this.map, nx, nz, this.seed).height + entry.halfHeight + entry.radius;
    const ny = Math.max(minY, pos.y + corrected.y);
    entry.body.setNextKinematicTranslation({ x: nx, y: ny, z: nz });
    const groundY = Math.max(0, ny - (entry.halfHeight + entry.radius));
    const surfaceId = this.resolveSurfaceAt(nx, nz, groundY);
    const sockets = computeCharacterSockets(
      entry.profile,
      entry.locomotionState,
      groundY,
      entry.radius,
      entry.halfHeight,
      entry.eyeHeight,
    );
    entry.lastState = {
      ...entry.lastState,
      x: nx,
      y: groundY,
      z: nz,
      grounded: this.controller.computedGrounded(),
      surfaceId,
      groundAnchorY: sockets.groundAnchorY,
      visualPivotY: sockets.visualPivotY,
    };
    return entry.lastState;
  }

  getCharacterState(id: string): PhysicsBodyState3D | null {
    return this.bodies.get(id)?.lastState ?? null;
  }

  getCharacterDebugSnapshot(id: string): CharacterDebugSnapshot3D | null {
    const entry = this.bodies.get(id);
    if (!entry) return null;
    return {
      id: entry.id,
      state: entry.lastState,
      radius: entry.radius,
      halfHeight: entry.halfHeight,
      groundNormal: { x: 0, y: 1, z: 0 },
      capability: entry.profile.capability,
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
    if (!hit) return fieldHeight;
    return Math.max(fieldHeight, 4 - hit.timeOfImpact);
  }

  resolveSurfaceAt(x: number, z: number, groundY: number): SurfaceId3D {
    const gx = Math.max(0, Math.min(this.map.widthTiles - 1, Math.floor(x)));
    const gy = Math.max(0, Math.min(this.map.heightTiles - 1, Math.floor(z)));
    const tile = this.map.tiles[gy]?.[gx];
    if (tile === 'bridge' && groundY >= 0.01) return 'bridge';
    if (tile === 'water') return 'water';
    if (tile === 'lava') return 'lava';
    if (tile === 'ice') return 'ice';
    if (tile === 'swamp' || tile === 'swamp_reeds') return 'swamp';
    if (tile === 'sand') return 'sand';
    if (tile === 'cliff_stairs') return 'cliff_stairs';
    if (tile === 'cliff') return 'cliff';
    if (this.map.solidGrid[gy]?.[gx]) return 'obstacle';
    return 'ground';
  }

  private findNearestValidPosition(
    x: number,
    z: number,
    profile: LocomotionProfile3D,
  ): { x: number; z: number } {
    const clampedX = Math.max(0.5, Math.min(this.map.widthTiles - 0.5, x));
    const clampedZ = Math.max(0.5, Math.min(this.map.heightTiles - 0.5, z));
    const surf = this.resolveSurfaceAt(clampedX, clampedZ, 0.1);
    if (canTraverseSurface(profile, surf)) {
      return { x: clampedX, z: clampedZ };
    }
    const baseGx = Math.floor(clampedX);
    const baseGz = Math.floor(clampedZ);
    for (let r = 1; r <= 6; r++) {
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          const tx = Math.max(1, Math.min(this.map.widthTiles - 2, baseGx + dx)) + 0.5;
          const tz = Math.max(1, Math.min(this.map.heightTiles - 2, baseGz + dz)) + 0.5;
          const ts = this.resolveSurfaceAt(tx, tz, 0.1);
          if (canTraverseSurface(profile, ts)) {
            return { x: tx, z: tz };
          }
        }
      }
    }
    return { x: clampedX, z: clampedZ };
  }

  private deriveLocomotionState(
    profile: LocomotionProfile3D,
    surfaceId: SurfaceId3D,
    grounded: boolean,
    vy: number,
    dodgeRemainingSec: number,
    stunRemainingSec: number,
    landingTimerSec: number,
  ): LocomotionState3D {
    if (stunRemainingSec > 0) return 'stunned';
    if (dodgeRemainingSec > 0) return 'dodging';
    if (
      surfaceId === 'water' &&
      (profile.capability === 'amphibious' || profile.capability === 'aquatic')
    ) {
      return 'swimming';
    }
    if (profile.capability === 'flying' || profile.capability === 'hover') {
      return 'hovering';
    }
    if (!grounded && Math.abs(vy) > 0.35) return 'airborne';
    if (landingTimerSec > 0) return 'landing';
    return 'grounded';
  }

  private emptyState(): PhysicsBodyState3D {
    return {
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      grounded: true,
      surfaceId: 'ground',
      locomotionState: 'grounded',
      groundAnchorY: 0,
      visualPivotY: 0,
      eyeHeight: 0.7,
      invulnerable: false,
      speed: 0,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.bodies.clear();
    this.world.free();
  }
}

export { LOCOMOTION_PROFILES };
