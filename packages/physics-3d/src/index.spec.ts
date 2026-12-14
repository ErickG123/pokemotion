import { describe, expect, it } from 'vitest';
import { type TileKind, type WorldMapDefinition } from '@pokemotion/world-engine';
import {
  ensureRapierInitialized,
  RapierPhysicsWorld3D,
  resolveSpeciesLocomotionProfile,
  world2dTo3d,
  world3dTo2d,
} from './index';

function buildTestMap(): WorldMapDefinition {
  const widthTiles = 16;
  const heightTiles = 12;
  const tiles: TileKind[][] = [];
  const solidGrid: boolean[][] = [];
  for (let y = 0; y < heightTiles; y++) {
    const row: TileKind[] = [];
    const solidRow: boolean[] = [];
    for (let x = 0; x < widthTiles; x++) {
      if (x === 12 && y >= 2 && y <= 9) {
        row.push('rock');
        solidRow.push(true);
      } else if (x === 7) {
        row.push(y === 5 ? 'bridge' : 'water');
        solidRow.push(false);
      } else if (x === 9 && y === 5) {
        row.push('cliff_stairs');
        solidRow.push(false);
      } else if (x >= 10 && x <= 11 && y >= 4 && y <= 6) {
        row.push('cliff');
        solidRow.push(false);
      } else {
        row.push('grass');
        solidRow.push(false);
      }
    }
    tiles.push(row);
    solidGrid.push(solidRow);
  }
  return {
    id: 'test-physics-map',
    name: 'Test Physics Map',
    tileSize: 32,
    widthTiles,
    heightTiles,
    spawn: { x: 3, y: 5 },
    tiles,
    solidGrid,
    portals: [],
    zones: [],
  } as unknown as WorldMapDefinition;
}

describe('physics-3d (AUX-16)', () => {
  it('converts 2D pixel coordinates (32px/tile) to 3D meters and back cleanly', () => {
    const p3 = world2dTo3d(272, 336, 32);
    expect(p3).toEqual({ x: 8.5, z: 10.5 });
    const p2 = world3dTo2d(p3.x, p3.z, 32);
    expect(p2).toEqual({ worldX: 272, worldY: 336 });
  });

  it('produces identical displacement across 30, 60 and 120 FPS using fixed timestep', async () => {
    await ensureRapierInitialized();
    const map = buildTestMap();

    const simulateAtFps = (fps: number) => {
      const world = new RapierPhysicsWorld3D(map, 2002);
      world.addCharacter({
        id: 'player',
        x: 2.5,
        y: 0,
        z: 5.5,
        radius: 0.35,
        halfHeight: 0.25,
        speciesNationalId: 1,
        types: ['grass', 'poison'],
      });
      const dt = 1 / fps;
      for (let i = 0; i < fps; i++) {
        world.advanceFixed(dt, (fixedDt) => {
          world.stepCharacterLocomotion('player', { moveX: 1, moveZ: 0 }, fixedDt);
        });
      }
      const state = world.getCharacterState('player')!;
      world.dispose();
      return state;
    };

    const s30 = simulateAtFps(30);
    const s60 = simulateAtFps(60);
    const s120 = simulateAtFps(120);

    expect(Math.abs(s30.x - s60.x)).toBeLessThan(0.02);
    expect(Math.abs(s120.x - s60.x)).toBeLessThan(0.02);
    expect(s60.x).toBeGreaterThan(5.0);
  });

  it('supports bridge over water and climbing cliff_stairs onto cliff plateau', async () => {
    await ensureRapierInitialized();
    const map = buildTestMap();
    const world = new RapierPhysicsWorld3D(map, 2002);
    world.addCharacter({
      id: 'bulbasaur',
      x: 5.5,
      y: 0,
      z: 5.5,
      radius: 0.35,
      halfHeight: 0.25,
      speciesNationalId: 1,
    });

    let sawBridge = false;
    let sawCliff = false;
    for (let i = 0; i < 120; i++) {
      const st = world.stepCharacterLocomotion('bulbasaur', { moveX: 1, moveZ: 0 });
      world.step(1 / 60);
      if (st.surfaceId === 'bridge') {
        sawBridge = true;
        expect(st.y).toBeGreaterThan(0.02);
      }
      if (st.surfaceId === 'cliff') {
        sawCliff = true;
        expect(st.y).toBeGreaterThan(0.45);
      }
    }
    world.dispose();

    expect(sawBridge).toBe(true);
    expect(sawCliff).toBe(true);
  });

  it('enforces locomotion capabilities for terrestrial, amphibious, flying and hover profiles', async () => {
    await ensureRapierInitialized();
    const map = buildTestMap();
    const world = new RapierPhysicsWorld3D(map, 2002);

    expect(resolveSpeciesLocomotionProfile(1).capability).toBe('terrestrial');
    expect(resolveSpeciesLocomotionProfile(7).capability).toBe('amphibious');
    expect(resolveSpeciesLocomotionProfile(41).capability).toBe('flying');
    expect(resolveSpeciesLocomotionProfile(92).capability).toBe('hover');

    // Invalid water spawn for terrestrial Bulbasaur recovers to walkable land
    const bulbaInit = world.addCharacter({
      id: 'bulba-water-spawn',
      x: 7.5,
      y: 0,
      z: 2.5,
      radius: 0.35,
      halfHeight: 0.25,
      speciesNationalId: 1,
    });
    expect(bulbaInit.surfaceId).not.toBe('water');

    // Squirtle (amphibious) can swim into water
    world.addCharacter({
      id: 'squirtle',
      x: 6.2,
      y: 0,
      z: 2.5,
      radius: 0.35,
      halfHeight: 0.25,
      speciesNationalId: 7,
    });
    let squirtleSwam = false;
    for (let i = 0; i < 45; i++) {
      const st = world.stepCharacterLocomotion('squirtle', { moveX: 1, moveZ: 0 });
      world.step(1 / 60);
      if (st.locomotionState === 'swimming') squirtleSwam = true;
    }
    expect(squirtleSwam).toBe(true);

    // Zubat (flying) hovers above terrain
    const zubatInit = world.addCharacter({
      id: 'zubat',
      x: 3.5,
      y: 0,
      z: 2.5,
      radius: 0.3,
      halfHeight: 0.2,
      speciesNationalId: 41,
    });
    expect(zubatInit.locomotionState).toBe('hovering');
    expect(zubatInit.visualPivotY).toBeGreaterThan(zubatInit.groundAnchorY);
    world.dispose();
  });

  it('handles dodge invulnerability and knockback against solid walls without tunneling', async () => {
    await ensureRapierInitialized();
    const map = buildTestMap();
    const world = new RapierPhysicsWorld3D(map, 2002);

    world.addCharacter({
      id: 'fighter',
      x: 11.2,
      y: 0,
      z: 3.5,
      radius: 0.35,
      halfHeight: 0.25,
      speciesNationalId: 133,
    });

    const dodged = world.triggerDodge('fighter', -1, 0);
    expect(dodged).toBe(true);
    const dodgeStep = world.stepCharacterLocomotion('fighter', { moveX: 0, moveZ: 0 });
    expect(dodgeStep.locomotionState).toBe('dodging');
    expect(dodgeStep.invulnerable).toBe(true);

    // Strong knockback directly toward solid wall at x=12
    world.applyKnockback('fighter', 24, 0, 0.25);
    for (let i = 0; i < 20; i++) {
      world.stepCharacterLocomotion('fighter', { moveX: 0, moveZ: 0 });
      world.step(1 / 60);
    }
    const afterKb = world.getCharacterState('fighter')!;
    expect(afterKb.x).toBeLessThan(12.0);
    world.dispose();
  });
});
