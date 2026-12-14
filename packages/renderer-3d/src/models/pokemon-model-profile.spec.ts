import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  resolvePokemonModelProfile3D,
  resolveSemanticAnimationMap,
  resolveSemanticSockets,
} from './pokemon-model-profile';
import { createPokemonRig3D } from './pokemon-rig-factory';

describe('AUX-14 Pokemon 3D Model Profile, Sockets & Semantic Clips', () => {
  it('assigns proportional heights and anatomy capabilities independently of type', () => {
    const bulba = resolvePokemonModelProfile3D(1);
    const ivy = resolvePokemonModelProfile3D(2);
    const venu = resolvePokemonModelProfile3D(3);
    const zubat = resolvePokemonModelProfile3D(41);
    const geo = resolvePokemonModelProfile3D(74);

    expect(bulba.targetHeight).toBeLessThan(ivy.targetHeight);
    expect(ivy.targetHeight).toBeLessThan(venu.targetHeight);
    expect(zubat.canFly).toBe(true);
    expect(zubat.canWalk).toBe(false);
    expect(geo.baseElevationY).toBeGreaterThan(0);
  });

  it('resolves semantic clips accurately without misusing dizzy clip as idle', () => {
    const bulbaClips = [
      'model_skeleton|001aidle',
      'model_skeleton|001walk',
      'model_skeleton|001run',
      'model_skeleton|001fight_b',
      'model_skeleton|001fight_d',
      'model_skeleton|001ko',
    ].map((name) => new THREE.AnimationClip(name, 1, []));

    const bulbaMap = resolveSemanticAnimationMap(bulbaClips);
    expect(bulbaMap.idle.resolution).toBe('real');
    expect(bulbaMap.walk.resolution).toBe('real');
    expect(bulbaMap.physical_attack.resolution).toBe('real');
    expect(bulbaMap.faint.resolution).toBe('real');

    const zardMap = resolveSemanticAnimationMap([new THREE.AnimationClip('Chariard_dizzy', 1, [])]);
    expect(zardMap.idle.resolution).toBe('procedural');
    expect(zardMap.hurt.resolution).toBe('real');
  });

  it('resolves bone sockets when present and falls back cleanly when absent', () => {
    const root = new THREE.Group();
    const jaw = new THREE.Object3D();
    jaw.name = 'Jaw_Bone';
    const bulb = new THREE.Object3D();
    bulb.name = 'Bulb_Root';
    root.add(jaw, bulb);

    const pivot = new THREE.Group();
    const res = resolveSemanticSockets(root, pivot, 1.0);
    expect(res.boneMatches['mouth']).toBe('Jaw_Bone');
    expect(res.boneMatches['bulb']).toBe('Bulb_Root');
    expect(res.boneMatches['tail']).toBeNull();
    expect(res.sockets.tail).toBeDefined();
  });

  it('keeps duplicate Pokemon instances independent', () => {
    const a = createPokemonRig3D('0001');
    const b = createPokemonRig3D('0001');
    a.playState('walk');
    expect(a.currentState).toBe('walk');
    expect(b.currentState).toBe('idle');
    a.dispose();
    b.dispose();
  });
});
