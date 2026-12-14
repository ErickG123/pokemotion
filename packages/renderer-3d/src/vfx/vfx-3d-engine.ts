import * as THREE from 'three';
import {
  BatchedRenderer,
  ColorRange,
  ConeEmitter,
  ConstantValue,
  DonutEmitter,
  IntervalValue,
  ParticleSystem,
  RenderMode,
  SphereEmitter,
  Vector4 as QuarksVector4,
} from 'three.quarks';
import {
  ELEMENTAL_VFX_PRESETS_3D,
  MOVE_VFX_PRESETS_3D,
  type VfxPhase3D,
  type VfxPreset3D,
} from './vfx-3d.model';

function createSoftGlowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.6)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export class VfxEngine3D {
  readonly batchRenderer: BatchedRenderer;
  private readonly particleTex: THREE.CanvasTexture | null;
  private readonly sharedMat: THREE.MeshBasicMaterial;
  private readonly activeSystems: Array<{ sys: ParticleSystem; expiresAtMs: number }> = [];

  constructor(
    private readonly scene: THREE.Scene,
    private readonly maxActiveSystems = 24,
  ) {
    this.batchRenderer = new BatchedRenderer();
    this.particleTex = createSoftGlowTexture();
    this.sharedMat = new THREE.MeshBasicMaterial({
      map: this.particleTex ?? undefined,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.scene.add(this.batchRenderer);
  }

  resolvePreset(moveId: string, elementType: string): VfxPreset3D {
    return (
      MOVE_VFX_PRESETS_3D[moveId] ??
      ELEMENTAL_VFX_PRESETS_3D[elementType] ??
      ELEMENTAL_VFX_PRESETS_3D['normal']!
    );
  }

  spawnPreset(preset: VfxPreset3D, x: number, y: number, z: number, countOverride?: number): void {
    if (this.activeSystems.length >= this.maxActiveSystems) {
      const oldest = this.activeSystems.shift();
      if (oldest) {
        this.batchRenderer.deleteSystem(oldest.sys);
        this.scene.remove(oldest.sys.emitter);
        oldest.sys.dispose();
      }
    }

    const shape =
      preset.shape === 'cone'
        ? new ConeEmitter({ radius: 0.2, angle: 0.55, thickness: 1 })
        : preset.shape === 'ring'
          ? new DonutEmitter({ radius: 0.35, thickness: 0.4, arc: Math.PI * 2 })
          : new SphereEmitter({ radius: 0.25, thickness: 1 });

    const sys = new ParticleSystem({
      duration: preset.durationSec,
      looping: false,
      startLife: new IntervalValue(preset.durationSec * 0.45, preset.durationSec * 0.9),
      startSpeed: new IntervalValue(preset.startSpeed[0], preset.startSpeed[1]),
      startSize: new IntervalValue(preset.startSize[0], preset.startSize[1]),
      startColor: new ColorRange(
        new QuarksVector4(...preset.startColor),
        new QuarksVector4(...preset.endColor),
      ),
      worldSpace: true,
      emissionOverTime: new ConstantValue(0),
      emissionBursts: [
        {
          time: 0,
          count: new ConstantValue(countOverride ?? preset.particleCount),
          cycle: 1,
          interval: 0.01,
          probability: 1,
        },
      ],
      shape,
      material: this.sharedMat,
      renderMode: RenderMode.BillBoard,
    });
    sys.emitter.position.set(x, y, z);
    this.batchRenderer.addSystem(sys);
    this.scene.add(sys.emitter);
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.activeSystems.push({ sys, expiresAtMs: now + preset.durationSec * 1000 + 220 });
  }

  spawnMoveEffect(
    moveId: string,
    elementType: string,
    phase: VfxPhase3D,
    x: number,
    y: number,
    z: number,
  ): void {
    const base = this.resolvePreset(moveId, elementType);
    const countScale = phase === 'cast' ? 0.75 : 1.0;
    this.spawnPreset(base, x, y, z, Math.max(6, Math.round(base.particleCount * countScale)));
  }

  spawnBurst(x: number, y: number, z: number, type: string, count = 14): void {
    const preset = ELEMENTAL_VFX_PRESETS_3D[type] ?? ELEMENTAL_VFX_PRESETS_3D['normal']!;
    this.spawnPreset(preset, x, y, z, count);
  }

  get activeCount(): number {
    return this.activeSystems.length;
  }

  update(dtSec: number, nowMs: number): void {
    this.batchRenderer.update(dtSec);
    for (let i = this.activeSystems.length - 1; i >= 0; i--) {
      const item = this.activeSystems[i]!;
      if (nowMs >= item.expiresAtMs) {
        this.batchRenderer.deleteSystem(item.sys);
        this.scene.remove(item.sys.emitter);
        item.sys.dispose();
        this.activeSystems.splice(i, 1);
      }
    }
  }

  clearAll(): void {
    for (const item of this.activeSystems) {
      this.batchRenderer.deleteSystem(item.sys);
      this.scene.remove(item.sys.emitter);
      item.sys.dispose();
    }
    this.activeSystems.length = 0;
  }

  dispose(): void {
    this.clearAll();
    this.scene.remove(this.batchRenderer);
    this.sharedMat.dispose();
    this.particleTex?.dispose();
  }
}
