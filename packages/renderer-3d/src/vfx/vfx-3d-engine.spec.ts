import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ELEMENTAL_VFX_PRESETS_3D, MOVE_VFX_PRESETS_3D, validateVfxPreset3D } from './vfx-3d.model';
import { VfxEngine3D } from './vfx-3d-engine';

describe('VfxEngine3D & Elemental Library (AUX-20)', () => {
  it('validates all 18 elemental presets and playable move presets', () => {
    expect(Object.keys(ELEMENTAL_VFX_PRESETS_3D).length).toBe(18);
    for (const preset of Object.values(ELEMENTAL_VFX_PRESETS_3D)) {
      expect(validateVfxPreset3D(preset).valid).toBe(true);
    }
    for (const preset of Object.values(MOVE_VFX_PRESETS_3D)) {
      expect(validateVfxPreset3D(preset).valid).toBe(true);
    }
    const bad = { ...ELEMENTAL_VFX_PRESETS_3D['fire']!, id: '../bad', particleCount: 0 };
    const res = validateVfxPreset3D(bad);
    expect(res.valid).toBe(false);
    expect(res.errors).toContain('invalid_id');
    expect(res.errors).toContain('invalid_particle_count');
  });

  it('caps concurrent emitters within budget and cleans up on clearAll and dispose', () => {
    const scene = new THREE.Scene();
    const engine = new VfxEngine3D(scene, 5);
    for (let i = 0; i < 10; i++) {
      engine.spawnMoveEffect('ember', 'fire', 'cast', i, 0.5, 0);
    }
    expect(engine.activeCount).toBe(5);
    engine.clearAll();
    expect(engine.activeCount).toBe(0);
    engine.dispose();
  });
});
