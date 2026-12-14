import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  LocomotionAnimationController3D,
  neutralizeRootMotionXZ,
  slerpYaw,
} from './locomotion-sync';

describe('AUX-14.07 Locomotion & Animation Synchronization', () => {
  it('stops walk animation after grace period when blocked by an obstacle', () => {
    const ctrl = new LocomotionAnimationController3D(3.6);
    const moving = ctrl.update(3.6, 3.5, 100);
    expect(moving.state).toBe('walk');
    expect(moving.playbackSpeed).toBeCloseTo(0.97, 1);

    // Immediately blocked at t=200ms -> still within 110ms grace
    ctrl.update(3.6, 0.02, 200);
    // Past grace at t=330ms -> transitions to idle with blocked=true
    const blocked = ctrl.update(3.6, 0.02, 330);
    expect(blocked.blocked).toBe(true);
    expect(blocked.state).toBe('idle');
    expect(blocked.transitionReason).toBe('blocked-by-obstacle');
  });

  it('prevents walk from overwriting active attack animation and syncs dodge', () => {
    const ctrl = new LocomotionAnimationController3D(3.6);
    ctrl.triggerAttack(500, 340);
    const duringAttack = ctrl.update(3.6, 3.6, 600);
    expect(duringAttack.state).toBe('attack');
    expect(ctrl.isAttackLocked(600)).toBe(true);

    ctrl.triggerDodge(1000, 360);
    const duringDodge = ctrl.update(3.6, 5.0, 1100);
    expect(duringDodge.state).toBe('walk');
    expect(duringDodge.playbackSpeed).toBeGreaterThan(1.4);
  });

  it('interpolates yaw along shortest arc and neutralizes root bone XZ drift', () => {
    const yaw = slerpYaw(Math.PI - 0.1, -Math.PI + 0.1, 0.05, 10);
    expect(Math.abs(yaw)).toBeGreaterThan(2.9);

    const root = new THREE.Group();
    const bone = new THREE.Bone();
    bone.name = 'Root_Hips';
    bone.position.set(1.2, 0.5, -0.8);
    root.add(bone);
    neutralizeRootMotionXZ(root);
    expect(bone.position.x).toBe(0);
    expect(bone.position.z).toBe(0);
    expect(bone.position.y).toBe(0.5);
  });
});
