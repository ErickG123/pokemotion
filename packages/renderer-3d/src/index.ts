import * as THREE from 'three';

export * from './models/pokemon-rig-factory';
export * from './models/pokemon-model-profile';
export * from './models/glb-model-cache';
export * from './models/locomotion-sync';
export * from './environment/world-3d-builder';
export * from './vfx/vfx-3d-engine';

export type GraphicsQuality3D = 'low' | 'medium' | 'high';

export class CameraController3D {
  readonly camera: THREE.PerspectiveCamera;
  private readonly raycaster = new THREE.Raycaster();
  private readonly groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly hitTarget = new THREE.Vector3();

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.5, 120);
    this.camera.position.set(8.5, 10.5, 19.5);
    this.camera.lookAt(8.5, 0, 10.5);
  }

  resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  follow(targetX: number, targetZ: number, zoom = 1, alpha = 0.14): void {
    const dist = 10.5 / Math.max(0.6, Math.min(1.6, zoom));
    const desiredX = targetX;
    const desiredY = dist * 0.95;
    const desiredZ = targetZ + dist * 0.88;
    this.camera.position.x += (desiredX - this.camera.position.x) * alpha;
    this.camera.position.y += (desiredY - this.camera.position.y) * alpha;
    this.camera.position.z += (desiredZ - this.camera.position.z) * alpha;
    this.camera.lookAt(targetX, 0.3, targetZ);
  }

  screenToWorldXZ(ndcX: number, ndcY: number): { x: number; z: number } | null {
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    const hit = this.raycaster.ray.intersectPlane(this.groundPlane, this.hitTarget);
    if (!hit) return null;
    return { x: hit.x, z: hit.z };
  }
}
