import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import * as THREE from 'three';
import {
  type PokemonRigInstance3D,
  buildWorld3D,
  instantiatePokemonModel3D,
  preloadEnvironmentModels3D,
  slerpYaw,
  unloadUnusedPokemonGlbs,
} from '@pokemotion/renderer-3d';
import {
  REGION_CATALOG,
  createWorldClock,
  generateWorldV3,
  sampleAtmosphere3D,
  sampleTerrain3D,
} from '@pokemotion/world-engine';
import { DEFAULT_MENU_ACTORS, type MenuActorConfig } from './main-menu-scene.model';

@Component({
  selector: 'pm-main-menu-scene',
  templateUrl: './main-menu-scene.component.html',
  styleUrl: './main-menu-scene.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainMenuSceneComponent {
  private readonly destroyRef = inject(DestroyRef);
  readonly hostRef = viewChild.required<ElementRef<HTMLDivElement>>('sceneHost');

  readonly leaderPmdId = input<string | null>(null);
  readonly reducedMotion = input<boolean>(false);
  readonly lowQuality = input<boolean>(false);
  readonly webglFailed = output<void>();

  private cleanup: (() => void) | null = null;
  private disposed = false;

  constructor() {
    afterNextRender(() => {
      void this.bootScene();
    });
    this.destroyRef.onDestroy(() => {
      this.disposed = true;
      this.cleanup?.();
      this.cleanup = null;
    });
  }

  private async bootScene(): Promise<void> {
    const container = this.hostRef().nativeElement;
    const width = Math.max(container.clientWidth, 1024);
    const height = Math.max(container.clientHeight, 600);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !this.lowQuality(),
        powerPreference: 'high-performance',
      });
    } catch {
      this.webglFailed.emit();
      return;
    }

    if (this.disposed) {
      renderer.dispose();
      return;
    }

    const dprCap = this.lowQuality() ? 1 : 1.75;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !this.lowQuality();
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const seed = 4242;
    const worldV3 = generateWorldV3('floresta-verdejante', seed);
    const map = worldV3.map;
    const regionMeta =
      REGION_CATALOG.find((r) => r.id === 'floresta-verdejante') ?? REGION_CATALOG[0]!;
    const scene = new THREE.Scene();
    const atmo = sampleAtmosphere3D(createWorldClock(580, 1), 'clear', false);
    scene.background = new THREE.Color(atmo.skyColorHex);
    scene.fog = new THREE.Fog(atmo.skyColorHex, 14, 34);

    const hemi = new THREE.HemisphereLight(0xdff7ec, 0x36593d, 1.05);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.45);
    sun.position.set(16, 18, 14);
    sun.castShadow = !this.lowQuality();
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    await preloadEnvironmentModels3D();
    if (this.disposed) {
      renderer.dispose();
      return;
    }

    const world3d = buildWorld3D(map, regionMeta, seed, worldV3);
    scene.add(world3d.group);

    const leadOverride = this.leaderPmdId();
    const actorsConfig: MenuActorConfig[] = DEFAULT_MENU_ACTORS.map((cfg, idx) => {
      if (idx === 0 && leadOverride) {
        return { ...cfg, speciesId: Number(leadOverride) || cfg.speciesId, pmdId: leadOverride };
      }
      return cfg;
    });

    const loadedActors: Array<{
      cfg: MenuActorConfig;
      rig: PokemonRigInstance3D;
      x: number;
      z: number;
    }> = [];

    await Promise.all(
      actorsConfig.map(async (cfg) => {
        const rig = await instantiatePokemonModel3D(cfg.speciesId, cfg.pmdId);
        if (this.disposed) {
          rig.dispose();
          return;
        }
        const y = sampleTerrain3D(map, cfg.baseX, cfg.baseZ, seed).height;
        rig.root.position.set(cfg.baseX, y, cfg.baseZ);
        rig.visualPivot.rotation.y = -0.55;
        scene.add(rig.root);
        loadedActors.push({ cfg, rig, x: cfg.baseX, z: cfg.baseZ });
      }),
    );

    if (this.disposed) {
      loadedActors.forEach((a) => a.rig.dispose());
      world3d.dispose();
      renderer.dispose();
      return;
    }

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    const targetLookAt = new THREE.Vector3(9.1, 0.65, 9.2);
    camera.position.set(13.2, 3.2, 12.6);
    camera.lookAt(targetLookAt);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const w = container.clientWidth;
            const h = container.clientHeight;
            if (w > 0 && h > 0) {
              renderer.setSize(w, h);
              camera.aspect = w / h;
              camera.updateProjectionMatrix();
            }
          })
        : null;
    resizeObserver?.observe(container);

    const prefersReduced =
      this.reducedMotion() ||
      (typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;

      if (!prefersReduced) {
        camera.position.x = 13.2 + Math.sin(elapsedSec * 0.22) * 0.65;
        camera.position.y = 3.2 + Math.sin(elapsedSec * 0.35) * 0.14;
        camera.position.z = 12.6 + Math.cos(elapsedSec * 0.18) * 0.45;
        camera.lookAt(targetLookAt);
      }

      for (const actor of loadedActors) {
        const { cfg, rig } = actor;
        if (!prefersReduced && cfg.orbitRadius > 0) {
          const angle = elapsedSec * cfg.speed + cfg.phase;
          const nx = cfg.baseX + Math.cos(angle) * cfg.orbitRadius;
          const nz = cfg.baseZ + Math.sin(angle) * cfg.orbitRadius;
          const dx = nx - actor.x;
          const dz = nz - actor.z;
          actor.x = nx;
          actor.z = nz;
          const ny = sampleTerrain3D(map, nx, nz, seed).height;
          rig.root.position.set(nx, ny, nz);
          if (Math.hypot(dx, dz) > 0.0001) {
            rig.visualPivot.rotation.y = slerpYaw(
              rig.visualPivot.rotation.y,
              Math.atan2(dx, dz),
              dtSec,
            );
          }
          rig.playState('walk');
        } else {
          rig.playState('idle');
        }
        rig.update(dtSec);
      }

      world3d.waterMaterial.opacity = 0.84 + Math.sin(now * 0.002) * 0.05;
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    this.cleanup = () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      loadedActors.forEach((a) => a.rig.dispose());
      world3d.dispose();
      renderer.dispose();
      unloadUnusedPokemonGlbs(30000);
      container.innerHTML = '';
    };
  }
}
