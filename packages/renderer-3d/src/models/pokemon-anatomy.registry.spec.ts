import { describe, expect, it } from 'vitest';
import {
  resolveAnatomicalProfile3D,
  resolvePostureForState,
  validateSkeletonCompatibility,
} from './pokemon-anatomy.registry';

describe('AUX-14.08 Anatomical Animation Profiles & Posture Registry', () => {
  it('configures Pikachu as facultative_biped with -90deg pitch correction and biped_feet ground contact', () => {
    const pika = resolveAnatomicalProfile3D(25);
    expect(pika.anatomyClass).toBe('facultative_biped');
    expect(pika.defaultPosture).toBe('standing');
    expect(pika.groundContact).toBe('biped_feet');
    expect(pika.dodgeStyle).toBe('side_hop');
    expect(pika.pitchCorrectionRad).toBeCloseTo(-Math.PI / 2, 4);

    expect(resolvePostureForState(pika, 'idle', { effectiveSpeed: 0 })).toBe('standing');
    expect(resolvePostureForState(pika, 'walk', { effectiveSpeed: 1.5 })).toBe('standing');
    expect(resolvePostureForState(pika, 'walk', { effectiveSpeed: 4.0 })).toBe('quadrupedal');
  });

  it('does not force water/flying species into swim/fly on land and updates profile on evolution', () => {
    const squirtle = resolveAnatomicalProfile3D(7);
    expect(squirtle.anatomyClass).toBe('amphibious');
    expect(resolvePostureForState(squirtle, 'walk', { inWater: false })).toBe('standing');
    expect(resolvePostureForState(squirtle, 'walk', { inWater: true })).toBe('swimming');

    const raichu = resolveAnatomicalProfile3D(26);
    expect(raichu.anatomyClass).toBe('biped');
    expect(raichu.pitchCorrectionRad).toBe(0);
  });

  it('rejects incompatible skeletons before cross-species retargeting', () => {
    const compatible = validateSkeletonCompatibility(
      ['Hips', 'Spine', 'Head', 'LeftLeg', 'RightLeg'],
      ['hips', 'spine', 'head', 'leftleg', 'rightleg'],
    );
    expect(compatible.compatible).toBe(true);

    const incompatible = validateSkeletonCompatibility(
      ['Hips', 'Spine', 'Tail1'],
      ['Root', 'WingL', 'WingR', 'Beak'],
    );
    expect(incompatible.compatible).toBe(false);
    expect(incompatible.reason).toBe('incompatible_bone_structure');
  });
});
