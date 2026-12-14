import * as THREE from 'three';
import {
  CAMERA_PRESETS,
  type CameraDebugSnapshot3D,
  type CameraInputPolicy,
  type CameraPreset3D,
  type CameraProfileId,
  type CameraTransitionState,
} from './camera-controller-3d.model';

export class CameraController3D {
  readonly camera: THREE.PerspectiveCamera;
  private readonly raycaster = new THREE.Raycaster();
  private readonly groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly hitTarget = new THREE.Vector3();
  private readonly focusPoint = new THREE.Vector3(8.5, 0.35, 10.5);
  private readonly occludedOriginals = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private readonly activeOccluded = new Set<THREE.Mesh>();

  private profileId: CameraProfileId = 'exploration';
  private transitionState: CameraTransitionState = 'active';
  private transitionTimerSec = 0;
  private transitionDurationSec = 0.35;
  private yawOverrideDeg = 0;
  private currentZoom = 1;
  private lastAimHit: { x: number; y: number; z: number } | null = null;

  constructor(aspect: number) {
    const preset = CAMERA_PRESETS.exploration;
    this.camera = new THREE.PerspectiveCamera(preset.fov, aspect, 0.5, 120);
    this.camera.position.set(8.5, 10.5, 19.5);
    this.camera.lookAt(this.focusPoint);
  }

  get activeProfile(): CameraPreset3D {
    return CAMERA_PRESETS[this.profileId];
  }

  get inputPolicy(): CameraInputPolicy {
    return this.activeProfile.inputPolicy;
  }

  setProfile(profileId: CameraProfileId, transitionDurationSec = 0.35): void {
    if (this.profileId === profileId && this.transitionState === 'active') return;
    this.profileId = profileId;
    this.transitionDurationSec = Math.max(0.05, transitionDurationSec);
    this.transitionTimerSec = this.transitionDurationSec;
    this.transitionState = 'transitioning';
    const nextFov = CAMERA_PRESETS[profileId].fov;
    if (Math.abs(this.camera.fov - nextFov) > 0.1) {
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }
  }

  cancelTransition(): void {
    this.profileId = 'exploration';
    this.transitionState = 'cancelled';
    this.transitionTimerSec = 0;
    const preset = CAMERA_PRESETS.exploration;
    if (Math.abs(this.camera.fov - preset.fov) > 0.1) {
      this.camera.fov = preset.fov;
      this.camera.updateProjectionMatrix();
    }
    this.transitionState = 'active';
  }

  setYawOffset(yawDeg: number): void {
    this.yawOverrideDeg = yawDeg;
  }

  resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  followTarget(
    targetX: number,
    targetY: number,
    targetZ: number,
    dtSec: number,
    zoom = 1,
    mapWidthTiles?: number,
    mapHeightTiles?: number,
  ): void {
    const preset = this.activeProfile;
    this.currentZoom = Math.max(preset.minZoom, Math.min(preset.maxZoom, zoom));

    if (this.transitionState === 'transitioning') {
      this.transitionTimerSec = Math.max(0, this.transitionTimerSec - dtSec);
      if (this.transitionTimerSec <= 0) {
        this.transitionState = 'active';
      }
    }

    const desiredFocusY = targetY + preset.targetYOffset;
    const dx = targetX - this.focusPoint.x;
    const dz = targetZ - this.focusPoint.z;
    const flatDist = Math.hypot(dx, dz);

    const alpha = 1 - Math.exp(-preset.damping * Math.max(0.001, dtSec));
    if (flatDist > preset.deadzoneRadius) {
      this.focusPoint.x += dx * alpha;
      this.focusPoint.z += dz * alpha;
    }
    this.focusPoint.y += (desiredFocusY - this.focusPoint.y) * alpha;

    if (mapWidthTiles !== undefined && mapHeightTiles !== undefined) {
      const margin = 2.5;
      this.focusPoint.x = Math.max(margin, Math.min(mapWidthTiles - margin, this.focusPoint.x));
      this.focusPoint.z = Math.max(margin, Math.min(mapHeightTiles - margin, this.focusPoint.z));
    }

    const dist = preset.distance / this.currentZoom;
    const pitchRad = (preset.pitchDeg * Math.PI) / 180;
    const yawRad = ((preset.yawDeg + this.yawOverrideDeg) * Math.PI) / 180;

    const horizDist = Math.cos(pitchRad) * dist;
    const desiredCamX = this.focusPoint.x + Math.sin(yawRad) * horizDist;
    const desiredCamY = this.focusPoint.y + Math.sin(pitchRad) * dist;
    const desiredCamZ = this.focusPoint.z + Math.cos(yawRad) * horizDist;

    this.camera.position.x += (desiredCamX - this.camera.position.x) * alpha;
    this.camera.position.y += (desiredCamY - this.camera.position.y) * alpha;
    this.camera.position.z += (desiredCamZ - this.camera.position.z) * alpha;
    this.camera.lookAt(this.focusPoint);
  }

  /**
   * Backward-compatible follow wrapper.
   */
  follow(targetX: number, targetZ: number, zoom = 1, alpha = 0.14): void {
    const dtApprox = Math.max(0.016, alpha / 9.5);
    this.followTarget(targetX, 0, targetZ, dtApprox, zoom);
  }

  clientToNdc(
    clientX: number,
    clientY: number,
    rect: {
      readonly left: number;
      readonly top: number;
      readonly width: number;
      readonly height: number;
    },
  ): { x: number; y: number } | null {
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 2 - 1,
      y: -((clientY - rect.top) / rect.height) * 2 + 1,
    };
  }

  screenToWorldXZ(ndcX: number, ndcY: number, planeY = 0): { x: number; z: number } | null {
    this.groundPlane.constant = -planeY;
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    const hit = this.raycaster.ray.intersectPlane(this.groundPlane, this.hitTarget);
    if (!hit) return null;
    this.lastAimHit = { x: hit.x, y: planeY, z: hit.z };
    return { x: hit.x, z: hit.z };
  }

  worldToNdc(worldX: number, worldY: number, worldZ: number): { x: number; y: number } {
    const projected = new THREE.Vector3(worldX, worldY, worldZ).project(this.camera);
    return { x: projected.x, y: projected.y };
  }

  /**
   * Detects occluding meshes between camera and target and fades ONLY those mesh instances
   * by cloning their material locally, never mutating shared materials across unblocked meshes.
   */
  updateOcclusion(
    occluders: readonly THREE.Object3D[],
    targetX: number,
    targetY: number,
    targetZ: number,
  ): number {
    const toTarget = new THREE.Vector3(
      targetX - this.camera.position.x,
      targetY + 0.45 - this.camera.position.y,
      targetZ - this.camera.position.z,
    );
    const dist = toTarget.length();
    const nextOccluded = new Set<THREE.Mesh>();

    if (dist > 0.25 && occluders.length > 0) {
      this.raycaster.set(this.camera.position, toTarget.normalize());
      this.raycaster.near = 0.2;
      this.raycaster.far = Math.max(0.25, dist - 0.35);
      const hits = this.raycaster.intersectObjects(occluders as THREE.Object3D[], true);
      for (const hit of hits) {
        if (hit.object instanceof THREE.Mesh) {
          nextOccluded.add(hit.object);
        }
      }
    }

    // Restore meshes no longer occluding
    for (const prevMesh of this.activeOccluded) {
      if (!nextOccluded.has(prevMesh)) {
        const orig = this.occludedOriginals.get(prevMesh);
        if (orig) {
          if (prevMesh.material instanceof THREE.Material) {
            prevMesh.material.dispose();
          }
          prevMesh.material = orig;
          this.occludedOriginals.delete(prevMesh);
        }
      }
    }
    this.activeOccluded.clear();

    // Fade newly occluding meshes via per-instance cloned material
    for (const mesh of nextOccluded) {
      if (!this.occludedOriginals.has(mesh)) {
        this.occludedOriginals.set(mesh, mesh.material);
        const cloned = Array.isArray(mesh.material)
          ? mesh.material.map((m) => m.clone())
          : mesh.material.clone();
        const mats = Array.isArray(cloned) ? cloned : [cloned];
        for (const m of mats) {
          m.transparent = true;
          m.opacity = 0.34;
          m.depthWrite = false;
        }
        mesh.material = cloned;
      }
      this.activeOccluded.add(mesh);
    }

    return this.activeOccluded.size;
  }

  getDebugSnapshot(): CameraDebugSnapshot3D {
    const preset = this.activeProfile;
    return {
      profile: this.profileId,
      state: this.transitionState,
      inputPolicy: preset.inputPolicy,
      target: {
        x: this.focusPoint.x,
        y: this.focusPoint.y,
        z: this.focusPoint.z,
      },
      yawDeg: preset.yawDeg + this.yawOverrideDeg,
      pitchDeg: preset.pitchDeg,
      zoom: this.currentZoom,
      occludedCount: this.activeOccluded.size,
      lastAimHit: this.lastAimHit ? { ...this.lastAimHit } : null,
    };
  }

  dispose(): void {
    for (const [mesh, orig] of this.occludedOriginals.entries()) {
      if (mesh.material instanceof THREE.Material) {
        mesh.material.dispose();
      }
      mesh.material = orig;
    }
    this.occludedOriginals.clear();
    this.activeOccluded.clear();
  }
}
