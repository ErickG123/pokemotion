import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CameraController3D } from './camera-controller-3d';

describe('CameraController3D (AUX-17)', () => {
  it('converts CSS/NDC/world coordinates accurately across zoom, yaw, resize and elevated planes', () => {
    const cam = new CameraController3D(16 / 9);
    cam.resize(1920, 1080);
    cam.followTarget(10, 0.55, 12, 1.0, 1.25, 32, 32);

    const ndcCenter = cam.clientToNdc(960, 540, { left: 0, top: 0, width: 1920, height: 1080 });
    expect(ndcCenter).toEqual({ x: 0, y: 0 });

    const hitFlat = cam.screenToWorldXZ(0, 0, 0);
    const hitElevated = cam.screenToWorldXZ(0, 0, 0.55);
    expect(hitFlat).not.toBeNull();
    expect(hitElevated).not.toBeNull();
    expect(hitElevated!.z).not.toBeCloseTo(hitFlat!.z, 2);

    cam.setYawOffset(45);
    for (let i = 0; i < 60; i++) {
      cam.followTarget(10, 0.55, 12, 1 / 60, 1.0, 32, 32);
    }
    cam.camera.updateMatrixWorld();
    const proj = cam.worldToNdc(10, 0.9, 12);
    expect(Math.abs(proj.x)).toBeLessThan(0.1);
    expect(Math.abs(proj.y)).toBeLessThan(0.1);
  });

  it('clamps focus to map bounds and manages profile state transitions & cancellation', () => {
    const cam = new CameraController3D(16 / 9);
    for (let i = 0; i < 60; i++) {
      cam.followTarget(0.2, 0, 0.2, 1 / 60, 1, 20, 20);
    }
    const snap = cam.getDebugSnapshot();
    expect(snap.target.x).toBeGreaterThanOrEqual(2.5);
    expect(snap.target.z).toBeGreaterThanOrEqual(2.5);

    cam.setProfile('evolution', 0.4);
    expect(cam.activeProfile.id).toBe('evolution');
    expect(cam.inputPolicy).toBe('blocked');
    expect(cam.getDebugSnapshot().state).toBe('transitioning');

    cam.cancelTransition();
    expect(cam.activeProfile.id).toBe('exploration');
    expect(cam.inputPolicy).toBe('allowed');
  });

  it('applies contextual occlusion only to blocking instances without mutating shared materials', () => {
    const cam = new CameraController3D(16 / 9);
    for (let i = 0; i < 60; i++) {
      cam.followTarget(10, 0, 10, 1 / 60, 1);
    }
    cam.camera.updateMatrixWorld();

    const sharedMat = new THREE.MeshStandardMaterial({ color: 0x228b22 });
    const geo = new THREE.BoxGeometry(2, 3, 2);
    const midPos = cam.camera.position.clone().lerp(new THREE.Vector3(10, 0.45, 10), 0.5);
    const blockingMesh = new THREE.Mesh(geo, sharedMat);
    blockingMesh.position.copy(midPos);
    blockingMesh.updateMatrixWorld();

    const sideMesh = new THREE.Mesh(geo, sharedMat);
    sideMesh.position.set(25, 1, 25);
    sideMesh.updateMatrixWorld();

    const count = cam.updateOcclusion([blockingMesh, sideMesh], 10, 0, 10);
    expect(count).toBe(1);
    expect(sharedMat.opacity).toBe(1);
    expect(sharedMat.transparent).toBe(false);
    expect((blockingMesh.material as THREE.MeshStandardMaterial).opacity).toBeLessThan(0.5);
    expect(sideMesh.material).toBe(sharedMat);

    // Move blocking mesh away and verify restoration
    blockingMesh.position.set(-20, 1, -20);
    blockingMesh.updateMatrixWorld();
    const restoredCount = cam.updateOcclusion([blockingMesh, sideMesh], 10, 0, 10);
    expect(restoredCount).toBe(0);
    expect(blockingMesh.material).toBe(sharedMat);

    cam.dispose();
    geo.dispose();
    sharedMat.dispose();
  });
});
