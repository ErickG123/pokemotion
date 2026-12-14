import * as THREE from 'three';

export type AnimationState3D = 'idle' | 'walk' | 'attack' | 'hurt' | 'faint';

export interface PokemonRigInstance3D {
  readonly root: THREE.Group;
  readonly visualPivot: THREE.Group;
  readonly shadow: THREE.Mesh;
  readonly mixer: THREE.AnimationMixer;
  readonly actions: Record<AnimationState3D, THREE.AnimationAction>;
  readonly attachments: {
    readonly mouth: THREE.Object3D;
    readonly bulb: THREE.Object3D;
    readonly tail: THREE.Object3D;
    readonly body: THREE.Object3D;
  };
  currentState: AnimationState3D;
  playState(next: AnimationState3D): void;
  update(dtSec: number): void;
  dispose(): void;
}

interface SpeciesPalette3D {
  readonly primary: number;
  readonly secondary: number;
  readonly accent: number;
  readonly bodyShape: 'quadruped' | 'biped' | 'winged' | 'orb' | 'serpent';
  readonly scale: number;
  readonly elevationY: number;
}

const SPECIES_PALETTES: Readonly<Record<string, SpeciesPalette3D>> = {
  '0001': {
    primary: 0x4ade80,
    secondary: 0x16a34a,
    accent: 0x15803d,
    bodyShape: 'quadruped',
    scale: 1.0,
    elevationY: 0,
  },
  '0002': {
    primary: 0x22c55e,
    secondary: 0xf43f5e,
    accent: 0x166534,
    bodyShape: 'quadruped',
    scale: 1.22,
    elevationY: 0,
  },
  '0003': {
    primary: 0x16a34a,
    secondary: 0xe11d48,
    accent: 0x14532d,
    bodyShape: 'quadruped',
    scale: 1.45,
    elevationY: 0,
  },
  '0004': {
    primary: 0xf97316,
    secondary: 0xfef08a,
    accent: 0xef4444,
    bodyShape: 'biped',
    scale: 1.0,
    elevationY: 0,
  },
  '0005': {
    primary: 0xea580c,
    secondary: 0xfde047,
    accent: 0xdc2626,
    bodyShape: 'biped',
    scale: 1.2,
    elevationY: 0,
  },
  '0006': {
    primary: 0xf97316,
    secondary: 0x38bdf8,
    accent: 0xfef08a,
    bodyShape: 'winged',
    scale: 1.45,
    elevationY: 0.25,
  },
  '0007': {
    primary: 0x38bdf8,
    secondary: 0xb45309,
    accent: 0xfef3c7,
    bodyShape: 'biped',
    scale: 1.0,
    elevationY: 0,
  },
  '0008': {
    primary: 0x0284c7,
    secondary: 0x92400e,
    accent: 0xe0f2fe,
    bodyShape: 'biped',
    scale: 1.2,
    elevationY: 0,
  },
  '0009': {
    primary: 0x1d4ed8,
    secondary: 0x78350f,
    accent: 0xcbd5e1,
    bodyShape: 'biped',
    scale: 1.45,
    elevationY: 0,
  },
  '0025': {
    primary: 0xfacc15,
    secondary: 0x78350f,
    accent: 0xef4444,
    bodyShape: 'biped',
    scale: 0.95,
    elevationY: 0,
  },
  '0026': {
    primary: 0xf59e0b,
    secondary: 0x78350f,
    accent: 0xfef08a,
    bodyShape: 'biped',
    scale: 1.15,
    elevationY: 0,
  },
  '0133': {
    primary: 0xd97706,
    secondary: 0xfef3c7,
    accent: 0x78350f,
    bodyShape: 'quadruped',
    scale: 0.95,
    elevationY: 0,
  },
  '0010': {
    primary: 0x84cc16,
    secondary: 0xfef08a,
    accent: 0xef4444,
    bodyShape: 'serpent',
    scale: 0.85,
    elevationY: 0,
  },
  '0013': {
    primary: 0xd97706,
    secondary: 0xfef3c7,
    accent: 0xf43f5e,
    bodyShape: 'serpent',
    scale: 0.85,
    elevationY: 0,
  },
  '0016': {
    primary: 0xd97706,
    secondary: 0xfef3c7,
    accent: 0x78350f,
    bodyShape: 'winged',
    scale: 0.9,
    elevationY: 0.12,
  },
  '0019': {
    primary: 0xa855f7,
    secondary: 0xfef3c7,
    accent: 0xe879f9,
    bodyShape: 'quadruped',
    scale: 0.85,
    elevationY: 0,
  },
  '0027': {
    primary: 0xfbbf24,
    secondary: 0xfef3c7,
    accent: 0x92400e,
    bodyShape: 'biped',
    scale: 0.9,
    elevationY: 0,
  },
  '0029': {
    primary: 0x60a5fa,
    secondary: 0x1d4ed8,
    accent: 0xf8fafc,
    bodyShape: 'quadruped',
    scale: 0.9,
    elevationY: 0,
  },
  '0032': {
    primary: 0xc084fc,
    secondary: 0x7e22ce,
    accent: 0xf8fafc,
    bodyShape: 'quadruped',
    scale: 0.9,
    elevationY: 0,
  },
  '0041': {
    primary: 0x6366f1,
    secondary: 0xa855f7,
    accent: 0x312e81,
    bodyShape: 'winged',
    scale: 0.95,
    elevationY: 0.42,
  },
  '0043': {
    primary: 0x3b82f6,
    secondary: 0x22c55e,
    accent: 0x15803d,
    bodyShape: 'biped',
    scale: 0.88,
    elevationY: 0,
  },
  '0054': {
    primary: 0xfacc15,
    secondary: 0xfef3c7,
    accent: 0x0f172a,
    bodyShape: 'biped',
    scale: 0.95,
    elevationY: 0,
  },
  '0060': {
    primary: 0x38bdf8,
    secondary: 0xf8fafc,
    accent: 0x0f172a,
    bodyShape: 'orb',
    scale: 0.9,
    elevationY: 0,
  },
  '0074': {
    primary: 0x94a3b8,
    secondary: 0x64748b,
    accent: 0x475569,
    bodyShape: 'orb',
    scale: 0.95,
    elevationY: 0.25,
  },
  '0092': {
    primary: 0x4c1d95,
    secondary: 0xa855f7,
    accent: 0xf8fafc,
    bodyShape: 'orb',
    scale: 1.0,
    elevationY: 0.35,
  },
};

function createClipsForRig(): Record<AnimationState3D, THREE.AnimationClip> {
  const times = [0, 0.25, 0.5];
  const idle = new THREE.AnimationClip('idle', 0.5, [
    new THREE.VectorKeyframeTrack('body.position', times, [0, 0.32, 0, 0, 0.36, 0, 0, 0.32, 0]),
    new THREE.VectorKeyframeTrack('head.rotation', times, [0, 0, 0, 0.05, 0, 0, 0, 0, 0]),
  ]);
  const walk = new THREE.AnimationClip('walk', 0.5, [
    new THREE.VectorKeyframeTrack('body.position', times, [0, 0.32, 0, 0, 0.41, 0, 0, 0.32, 0]),
    new THREE.VectorKeyframeTrack('leftLeg.rotation', times, [0.45, 0, 0, -0.45, 0, 0, 0.45, 0, 0]),
    new THREE.VectorKeyframeTrack(
      'rightLeg.rotation',
      times,
      [-0.45, 0, 0, 0.45, 0, 0, -0.45, 0, 0],
    ),
  ]);
  const attack = new THREE.AnimationClip('attack', 0.35, [
    new THREE.VectorKeyframeTrack(
      'body.position',
      [0, 0.14, 0.35],
      [0, 0.32, 0, 0, 0.38, 0.22, 0, 0.32, 0],
    ),
    new THREE.VectorKeyframeTrack('head.rotation', [0, 0.14, 0.35], [0, 0, 0, 0.25, 0, 0, 0, 0, 0]),
  ]);
  const hurt = new THREE.AnimationClip('hurt', 0.3, [
    new THREE.VectorKeyframeTrack(
      'body.position',
      [0, 0.15, 0.3],
      [0, 0.32, 0, 0, 0.42, -0.15, 0, 0.32, 0],
    ),
  ]);
  const faint = new THREE.AnimationClip('faint', 0.4, [
    new THREE.VectorKeyframeTrack('body.rotation', [0, 0.4], [0, 0, 0, 1.35, 0, 0]),
  ]);
  return { idle, walk, attack, hurt, faint };
}

export function createPokemonRig3D(pmdId: string): PokemonRigInstance3D {
  const pal = SPECIES_PALETTES[pmdId] ?? SPECIES_PALETTES['0001']!;
  const root = new THREE.Group();
  root.name = `pokemon-${pmdId}`;

  const shadowGeo = new THREE.CircleGeometry(0.42 * pal.scale, 18);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x05090e,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.y = 0.02;
  root.add(shadow);

  const visualPivot = new THREE.Group();
  visualPivot.position.y = pal.elevationY;
  visualPivot.scale.setScalar(pal.scale);
  root.add(visualPivot);

  const primaryMat = new THREE.MeshStandardMaterial({ color: pal.primary, roughness: 0.65 });
  const secondaryMat = new THREE.MeshStandardMaterial({ color: pal.secondary, roughness: 0.6 });
  const accentMat = new THREE.MeshStandardMaterial({ color: pal.accent, roughness: 0.55 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const body = new THREE.Group();
  body.name = 'body';
  body.position.set(0, 0.32, 0);
  visualPivot.add(body);

  const torso = new THREE.Mesh(
    pal.bodyShape === 'quadruped'
      ? new THREE.BoxGeometry(0.46, 0.34, 0.56)
      : pal.bodyShape === 'orb'
        ? new THREE.SphereGeometry(0.3, 14, 12)
        : new THREE.CapsuleGeometry(0.22, 0.24, 6, 12),
    primaryMat,
  );
  torso.castShadow = true;
  body.add(torso);

  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(
    0,
    pal.bodyShape === 'quadruped' ? 0.16 : 0.32,
    pal.bodyShape === 'quadruped' ? 0.24 : 0.04,
  );
  body.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), primaryMat);
  headMesh.castShadow = true;
  head.add(headMesh);

  for (const sx of [-0.09, 0.09]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
    eye.position.set(sx, 0.04, 0.19);
    head.add(eye);
  }

  // Species silhouette accents
  const bulb = new THREE.Group();
  bulb.name = 'bulb';
  bulb.position.set(0, 0.22, -0.08);
  body.add(bulb);
  if (pmdId === '0001' || pmdId === '0002' || pmdId === '0003') {
    const bulbMesh = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 10), secondaryMat);
    bulbMesh.castShadow = true;
    bulb.add(bulbMesh);
  } else if (pmdId === '0025' || pmdId === '0026' || pmdId === '0133') {
    for (const sx of [-0.12, 0.12]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 8), secondaryMat);
      ear.position.set(sx, 0.24, 0);
      ear.rotation.z = sx < 0 ? 0.25 : -0.25;
      head.add(ear);
    }
  } else if (pal.bodyShape === 'winged') {
    for (const sx of [-0.28, 0.28]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.22), secondaryMat);
      wing.position.set(sx, 0.1, -0.05);
      wing.rotation.z = sx < 0 ? 0.35 : -0.35;
      body.add(wing);
    }
  }

  const tail = new THREE.Group();
  tail.name = 'tail';
  tail.position.set(0, 0, -0.34);
  body.add(tail);
  if (pmdId === '0004' || pmdId === '0005' || pmdId === '0006') {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 8), accentMat);
    flame.position.set(0, 0.12, -0.08);
    tail.add(flame);
  }

  const mouth = new THREE.Object3D();
  mouth.name = 'mouth';
  mouth.position.set(0, -0.02, 0.24);
  head.add(mouth);

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 8), primaryMat);
  leftLeg.name = 'leftLeg';
  leftLeg.position.set(-0.14, 0.12, 0);
  visualPivot.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 8), primaryMat);
  rightLeg.name = 'rightLeg';
  rightLeg.position.set(0.14, 0.12, 0);
  visualPivot.add(rightLeg);

  const mixer = new THREE.AnimationMixer(visualPivot);
  const clips = createClipsForRig();
  const actions: Record<AnimationState3D, THREE.AnimationAction> = {
    idle: mixer.clipAction(clips.idle),
    walk: mixer.clipAction(clips.walk),
    attack: mixer.clipAction(clips.attack),
    hurt: mixer.clipAction(clips.hurt),
    faint: mixer.clipAction(clips.faint),
  };
  actions.attack.setLoop(THREE.LoopOnce, 1);
  actions.hurt.setLoop(THREE.LoopOnce, 1);
  actions.faint.setLoop(THREE.LoopOnce, 1);
  actions.faint.clampWhenFinished = true;
  actions.idle.play();

  const instance: PokemonRigInstance3D = {
    root,
    visualPivot,
    shadow,
    mixer,
    actions,
    attachments: { mouth, bulb, tail, body },
    currentState: 'idle',
    playState(next: AnimationState3D) {
      if (instance.currentState === next) return;
      const prevAction = actions[instance.currentState];
      const nextAction = actions[next];
      nextAction.reset().play();
      prevAction.crossFadeTo(nextAction, 0.12, false);
      instance.currentState = next;
    },
    update(dtSec: number) {
      mixer.update(dtSec);
    },
    dispose() {
      mixer.stopAllAction();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    },
  };

  return instance;
}
