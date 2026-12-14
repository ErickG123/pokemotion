export type InputContextMode = 'exploration' | 'combat' | 'menu' | 'cutscene' | 'calibration';

export function projectJoystickToCameraXZ(
  moveX: number,
  moveY: number,
  cameraYawDeg: number,
): { readonly worldX: number; readonly worldZ: number } {
  if (Math.abs(cameraYawDeg) < 0.01) {
    return { worldX: moveX, worldZ: moveY };
  }
  const rad = (cameraYawDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    worldX: moveX * cos + moveY * sin,
    worldZ: -moveX * sin + moveY * cos,
  };
}

export class SpatialCursor3DFilter {
  private x = 0.5;
  private y = 0.5;
  private trackingLost = false;
  private rearmRequired = false;

  update(
    rawX: number | null,
    rawY: number | null,
    confidence: number,
    minConfidence = 0.45,
    smoothing = 0.35,
  ): {
    readonly x: number;
    readonly y: number;
    readonly valid: boolean;
    readonly rearmRequired: boolean;
  } {
    if (rawX === null || rawY === null || confidence < minConfidence) {
      this.trackingLost = true;
      this.rearmRequired = true;
      return { x: this.x, y: this.y, valid: false, rearmRequired: true };
    }

    const clampedX = Math.max(0, Math.min(1, rawX));
    const clampedY = Math.max(0, Math.min(1, rawY));

    if (this.rearmRequired) {
      const distFromNeutral = Math.hypot(clampedX - 0.5, clampedY - 0.5);
      if (distFromNeutral <= 0.22) {
        this.rearmRequired = false;
        this.trackingLost = false;
      } else {
        return { x: this.x, y: this.y, valid: false, rearmRequired: true };
      }
    }

    this.x += (clampedX - this.x) * smoothing;
    this.y += (clampedY - this.y) * smoothing;
    return {
      x: this.x,
      y: this.y,
      valid: !this.trackingLost,
      rearmRequired: false,
    };
  }
}

export class GestureContextGate {
  private lastAction = '';
  private lastAcceptedAtMs = 0;

  evaluate(
    context: InputContextMode,
    action: 'move' | 'attack' | 'special' | 'dodge' | 'interact' | 'confirm' | 'cancel',
    nowMs: number,
    cooldownMs = 120,
  ): { readonly allowed: boolean; readonly reason: string } {
    if (context === 'cutscene') {
      return { allowed: false, reason: 'blocked_by_cutscene' };
    }
    if (context === 'menu' && action !== 'confirm' && action !== 'cancel') {
      return { allowed: false, reason: 'blocked_in_menu' };
    }
    if (
      action !== 'move' &&
      action === this.lastAction &&
      nowMs - this.lastAcceptedAtMs < cooldownMs
    ) {
      return { allowed: false, reason: 'debounce_held_gesture' };
    }
    this.lastAction = action;
    this.lastAcceptedAtMs = nowMs;
    return { allowed: true, reason: 'accepted' };
  }

  reset(): void {
    this.lastAction = '';
  }
}

export function selectConeAssistedTarget<
  T extends { readonly id: string; readonly x: number; readonly y: number },
>(
  originX: number,
  originY: number,
  aimDirX: number,
  aimDirY: number,
  candidates: readonly T[],
  maxDist = 260,
  minConeCos = 0.65,
): T | null {
  const len = Math.hypot(aimDirX, aimDirY) || 1;
  const ux = aimDirX / len;
  const uy = aimDirY / len;

  let best: T | null = null;
  let bestScore = -Infinity;
  for (const c of candidates) {
    const dx = c.x - originX;
    const dy = c.y - originY;
    const d = Math.hypot(dx, dy);
    if (d < 1 || d > maxDist) continue;
    const dot = (dx / d) * ux + (dy / d) * uy;
    if (dot < minConeCos) continue;
    const score = dot * 2 - d / maxDist;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}
