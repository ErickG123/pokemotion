import * as THREE from 'three';
import type { HitResult } from '@pokemotion/battle-engine';
import type { CombatFeedbackKind, CombatFloatingFeedback } from './phaser-host.model';

const ELEMENT_COLOR_HEX: Readonly<Record<string, number>> = {
  normal: 0xe2e8f0,
  fire: 0xf97316,
  water: 0x38bdf8,
  grass: 0x4ade80,
  electric: 0xfacc15,
  ice: 0x67e8f9,
  fighting: 0xef4444,
  poison: 0xc084fc,
  ground: 0xd97706,
  flying: 0x93c5fd,
  psychic: 0xf472b6,
  bug: 0xa3e635,
  rock: 0xa8a29e,
  ghost: 0x818cf8,
  dragon: 0x6366f1,
  dark: 0x475569,
  steel: 0x94a3b8,
  fairy: 0xf9a8d4,
};

export function resolveElementColorHex(elementType: string): number {
  return ELEMENT_COLOR_HEX[elementType] ?? 0xfacc15;
}

export function pointToSegmentDistance(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq <= 0.0001) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
}

const _projVec = new THREE.Vector3();

export function projectWorldToCss(
  worldX: number,
  worldY: number,
  worldZ: number,
  camera: THREE.Camera,
  width: number,
  height: number,
): { readonly x: number; readonly y: number; readonly visible: boolean } {
  _projVec.set(worldX, worldY, worldZ);
  _projVec.project(camera);
  const visible =
    _projVec.z >= -1 &&
    _projVec.z <= 1 &&
    _projVec.x >= -1.05 &&
    _projVec.x <= 1.05 &&
    _projVec.y >= -1.05 &&
    _projVec.y <= 1.05;
  return {
    x: (_projVec.x * 0.5 + 0.5) * width,
    y: (-_projVec.y * 0.5 + 0.5) * height,
    visible,
  };
}

export function buildHitFeedbackEntries(
  hit: HitResult,
  screenX: number,
  screenY: number,
  idPrefix: string,
): CombatFloatingFeedback[] {
  const out: CombatFloatingFeedback[] = [];
  if (hit.missed) {
    out.push({ id: `${idPrefix}-miss`, text: 'ERROU', kind: 'miss', screenX, screenY });
    return out;
  }
  if (!hit.hit) return out;
  if (hit.effectiveness === 0) {
    out.push({ id: `${idPrefix}-imm`, text: 'IMUNE', kind: 'immune', screenX, screenY });
    return out;
  }
  const kind: CombatFeedbackKind = hit.critical
    ? 'crit'
    : hit.effectiveness > 1
      ? 'super'
      : hit.effectiveness < 1
        ? 'resist'
        : 'damage';
  const suffix = hit.critical
    ? ' CRIT!'
    : hit.effectiveness > 1
      ? ' SUPER!'
      : hit.effectiveness < 1
        ? ' (0.5x)'
        : '';
  out.push({
    id: `${idPrefix}-dmg`,
    text: `-${hit.damage}${suffix}`,
    kind,
    screenX,
    screenY,
  });
  if (hit.fainted) {
    out.push({
      id: `${idPrefix}-faint`,
      text: 'DERROTADO!',
      kind: 'faint',
      screenX,
      screenY: screenY - 22,
    });
  }
  return out;
}
