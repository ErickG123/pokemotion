import { describe, expect, it } from 'vitest';
import { createRegionMap, REGION_CATALOG } from '@pokemotion/world-engine';
import { buildWorld3D, CameraController3D, createPokemonRig3D } from './index';

describe('renderer-3d rigs, world builder, and camera', () => {
  it('builds articulated 3D Pokemon rigs with independent AnimationMixers and attachments', () => {
    const bulba = createPokemonRig3D('0001');
    const zard = createPokemonRig3D('0004');
    expect(bulba.attachments.bulb).toBeDefined();
    expect(zard.attachments.mouth).toBeDefined();
    bulba.playState('walk');
    expect(bulba.currentState).toBe('walk');
    expect(zard.currentState).toBe('idle');
    bulba.dispose();
    zard.dispose();
  });

  it('builds 3D worlds from WorldMapDefinition and raycasts screen->world XZ', () => {
    const map = createRegionMap('floresta-verdejante-25d-ref', 2002);
    const meta = REGION_CATALOG.find((r) => r.id === 'floresta-verdejante-25d-ref')!;
    const built = buildWorld3D(map, meta);
    expect(built.group.children.length).toBeGreaterThan(10);
    expect(built.chestMeshes.size).toBeGreaterThan(0);
    built.dispose();

    const cam = new CameraController3D(16 / 9);
    cam.follow(8.5, 10.5, 1, 1);
    const hit = cam.screenToWorldXZ(0, 0);
    expect(hit).not.toBeNull();
  });
});
