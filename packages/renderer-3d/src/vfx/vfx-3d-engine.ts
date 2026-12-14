import * as THREE from 'three';
import {
  BatchedRenderer,
  ColorRange,
  ConstantValue,
  IntervalValue,
  ParticleSystem,
  RenderMode,
  SphereEmitter,
  Vector4 as QuarksVector4,
} from 'three.quarks';

const TYPE_COLORS_3D: Readonly<
  Record<string, { start: [number, number, number, number]; end: [number, number, number, number] }>
> = {
  normal: { start: [0.95, 0.95, 0.9, 1], end: [0.7, 0.7, 0.65, 0] },
  fire: { start: [1, 0.55, 0.1, 1], end: [0.9, 0.15, 0.05, 0] },
  water: { start: [0.2, 0.75, 1, 1], end: [0.05, 0.35, 0.95, 0] },
  grass: { start: [0.3, 0.92, 0.4, 1], end: [0.08, 0.55, 0.2, 0] },
  electric: { start: [1, 0.92, 0.2, 1], end: [0.98, 0.65, 0.05, 0] },
  ice: { start: [0.75, 0.95, 1, 1], end: [0.35, 0.75, 0.95, 0] },
  fighting: { start: [0.95, 0.35, 0.25, 1], end: [0.65, 0.15, 0.1, 0] },
  poison: { start: [0.78, 0.3, 0.9, 1], end: [0.45, 0.1, 0.6, 0] },
  ground: { start: [0.85, 0.65, 0.35, 1], end: [0.55, 0.38, 0.18, 0] },
  flying: { start: [0.75, 0.88, 1, 1], end: [0.45, 0.65, 0.9, 0] },
  psychic: { start: [1, 0.35, 0.65, 1], end: [0.65, 0.15, 0.5, 0] },
  bug: { start: [0.65, 0.85, 0.2, 1], end: [0.35, 0.55, 0.1, 0] },
  rock: { start: [0.72, 0.65, 0.52, 1], end: [0.42, 0.38, 0.3, 0] },
  ghost: { start: [0.55, 0.35, 0.85, 1], end: [0.25, 0.1, 0.45, 0] },
  dragon: { start: [0.45, 0.3, 1, 1], end: [0.2, 0.1, 0.7, 0] },
  dark: { start: [0.45, 0.38, 0.48, 1], end: [0.15, 0.12, 0.2, 0] },
  steel: { start: [0.78, 0.84, 0.9, 1], end: [0.45, 0.52, 0.6, 0] },
  fairy: { start: [1, 0.62, 0.85, 1], end: [0.85, 0.35, 0.65, 0] },
};

function createSoftGlowTexture(): THREE.CanvasTexture {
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
  private readonly particleTex: THREE.CanvasTexture;
  private readonly activeSystems: Array<{ sys: ParticleSystem; expiresAtMs: number }> = [];

  constructor(private readonly scene: THREE.Scene) {
    this.batchRenderer = new BatchedRenderer();
    this.particleTex = createSoftGlowTexture();
    this.scene.add(this.batchRenderer);
  }

  spawnBurst(x: number, y: number, z: number, type: string, count = 14): void {
    const pal = TYPE_COLORS_3D[type] ?? TYPE_COLORS_3D['normal']!;
    const mat = new THREE.MeshBasicMaterial({
      map: this.particleTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sys = new ParticleSystem({
      duration: 0.45,
      looping: false,
      startLife: new IntervalValue(0.22, 0.42),
      startSpeed: new IntervalValue(1.4, 3.2),
      startSize: new IntervalValue(0.18, 0.38),
      startColor: new ColorRange(new QuarksVector4(...pal.start), new QuarksVector4(...pal.end)),
      worldSpace: true,
      emissionOverTime: new ConstantValue(0),
      emissionBursts: [
        { time: 0, count: new ConstantValue(count), cycle: 1, interval: 0.01, probability: 1 },
      ],
      shape: new SphereEmitter({ radius: 0.25, thickness: 1 }),
      material: mat,
      renderMode: RenderMode.BillBoard,
    });
    sys.emitter.position.set(x, y, z);
    this.batchRenderer.addSystem(sys);
    this.scene.add(sys.emitter);
    this.activeSystems.push({ sys, expiresAtMs: performance.now() + 650 });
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

  dispose(): void {
    for (const item of this.activeSystems) {
      this.batchRenderer.deleteSystem(item.sys);
      this.scene.remove(item.sys.emitter);
      item.sys.dispose();
    }
    this.activeSystems.length = 0;
    this.scene.remove(this.batchRenderer);
    this.particleTex.dispose();
  }
}
