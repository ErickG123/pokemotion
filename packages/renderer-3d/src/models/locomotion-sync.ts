import * as THREE from 'three';
import type { AnimationState3D } from './pokemon-rig-factory';

export interface LocomotionSyncSnapshot {
  readonly state: AnimationState3D;
  readonly previousState: AnimationState3D;
  readonly playbackSpeed: number;
  readonly requestedSpeed: number;
  readonly effectiveSpeed: number;
  readonly blocked: boolean;
  readonly dodging: boolean;
  readonly attacking: boolean;
  readonly transitionReason: string;
}

const WALK_ENTER_SPEED = 0.28;
const WALK_EXIT_SPEED = 0.14;
const BLOCKED_GRACE_MS = 110;

export function slerpYaw(
  currentYaw: number,
  targetYaw: number,
  dtSec: number,
  turnSpeed = 14,
): number {
  let diff = targetYaw - currentYaw;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const step = Math.min(1, Math.max(0, dtSec * turnSpeed));
  return currentYaw + diff * step;
}

const bindPoseRootOffsets = new WeakMap<THREE.Bone, { readonly x: number; readonly z: number }>();

export function captureBindPoseRootOffsets(objectRoot: THREE.Object3D): void {
  objectRoot.traverse((child) => {
    if (child instanceof THREE.Bone && /root|hips|pelvis|skeleton/i.test(child.name)) {
      bindPoseRootOffsets.set(child, { x: child.position.x, z: child.position.z });
    }
  });
}

export function neutralizeRootMotionXZ(objectRoot: THREE.Object3D): void {
  objectRoot.traverse((child) => {
    if (child instanceof THREE.Bone && /root|hips|pelvis|skeleton/i.test(child.name)) {
      const bind = bindPoseRootOffsets.get(child);
      child.position.x = bind ? bind.x : 0;
      child.position.z = bind ? bind.z : 0;
    }
  });
}

export class LocomotionAnimationController3D {
  private state: AnimationState3D = 'idle';
  private previousState: AnimationState3D = 'idle';
  private transitionReason = 'init';
  private blockedSinceMs: number | null = null;
  private attackUntilMs = 0;
  private dodgeUntilMs = 0;
  private hurtUntilMs = 0;
  private fainted = false;
  private playbackSpeed = 1;
  private lastRequestedSpeed = 0;
  private lastEffectiveSpeed = 0;

  constructor(private readonly referenceWalkSpeed = 3.6) {}

  triggerAttack(nowMs: number, durationMs = 340): void {
    if (this.fainted) return;
    this.attackUntilMs = Math.max(this.attackUntilMs, nowMs + durationMs);
    this.transitionTo('attack', 'combat-attack');
  }

  triggerDodge(nowMs: number, durationMs = 360): void {
    if (this.fainted) return;
    this.dodgeUntilMs = Math.max(this.dodgeUntilMs, nowMs + durationMs);
    this.transitionTo('walk', 'dodge-burst');
  }

  triggerHurt(nowMs: number, durationMs = 260): void {
    if (this.fainted) return;
    this.hurtUntilMs = Math.max(this.hurtUntilMs, nowMs + durationMs);
    this.transitionTo('hurt', 'damage-taken');
  }

  setFainted(fainted: boolean): void {
    this.fainted = fainted;
    if (fainted) {
      this.transitionTo('faint', 'hp-zero');
    }
  }

  update(requestedSpeed: number, effectiveSpeed: number, nowMs: number): LocomotionSyncSnapshot {
    this.lastRequestedSpeed = requestedSpeed;
    this.lastEffectiveSpeed = effectiveSpeed;

    if (this.fainted) {
      this.playbackSpeed = 1;
      this.transitionTo('faint', 'fainted');
      return this.snapshot(false);
    }

    if (nowMs < this.hurtUntilMs) {
      this.playbackSpeed = 1;
      this.transitionTo('hurt', 'hurt-window');
      return this.snapshot(false);
    }

    if (nowMs < this.attackUntilMs) {
      this.playbackSpeed = 1.15;
      this.transitionTo('attack', 'attack-priority-lock');
      return this.snapshot(false);
    }

    if (nowMs < this.dodgeUntilMs) {
      this.playbackSpeed = 1.65;
      this.transitionTo('walk', 'dodge-active');
      return this.snapshot(false);
    }

    const tryingToMove = requestedSpeed > WALK_ENTER_SPEED;
    const actuallyMoving = effectiveSpeed > WALK_EXIT_SPEED;

    let blocked = false;
    if (tryingToMove && !actuallyMoving) {
      if (this.blockedSinceMs === null) {
        this.blockedSinceMs = nowMs;
      }
      if (nowMs - this.blockedSinceMs >= BLOCKED_GRACE_MS) {
        blocked = true;
      }
    } else {
      this.blockedSinceMs = null;
    }

    if (blocked) {
      this.playbackSpeed = 1;
      this.transitionTo('idle', 'blocked-by-obstacle');
      return this.snapshot(true);
    }
    if (tryingToMove && !actuallyMoving) {
      return this.snapshot(false);
    }

    const shouldWalk =
      this.state === 'walk'
        ? effectiveSpeed >= WALK_EXIT_SPEED
        : effectiveSpeed >= WALK_ENTER_SPEED;

    if (shouldWalk) {
      const ratio = effectiveSpeed / Math.max(0.5, this.referenceWalkSpeed);
      this.playbackSpeed = Math.max(0.65, Math.min(1.85, ratio));
      this.transitionTo('walk', 'physical-displacement');
    } else {
      this.playbackSpeed = 1;
      this.transitionTo('idle', 'velocity-settled');
    }

    return this.snapshot(false);
  }

  isAttackLocked(nowMs: number): boolean {
    return nowMs < this.attackUntilMs;
  }

  isDodging(nowMs: number): boolean {
    return nowMs < this.dodgeUntilMs;
  }

  private transitionTo(next: AnimationState3D, reason: string): void {
    if (this.state !== next) {
      this.previousState = this.state;
      this.state = next;
      this.transitionReason = reason;
    }
  }

  private snapshot(blocked: boolean): LocomotionSyncSnapshot {
    const now = performance.now();
    return {
      state: this.state,
      previousState: this.previousState,
      playbackSpeed: Number(this.playbackSpeed.toFixed(2)),
      requestedSpeed: Number(this.lastRequestedSpeed.toFixed(2)),
      effectiveSpeed: Number(this.lastEffectiveSpeed.toFixed(2)),
      blocked,
      dodging: now < this.dodgeUntilMs,
      attacking: now < this.attackUntilMs,
      transitionReason: this.transitionReason,
    };
  }
}
