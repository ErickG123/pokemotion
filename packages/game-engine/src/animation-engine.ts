export type SemanticAnimationState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'dodge'
  | 'interact'
  | 'basic_attack'
  | 'special_attack'
  | 'hurt'
  | 'stunned'
  | 'faint';

export const ANIMATION_PRIORITY: Record<SemanticAnimationState, number> = {
  idle: 10,
  walk: 20,
  run: 30,
  interact: 40,
  dodge: 50,
  basic_attack: 60,
  special_attack: 70,
  hurt: 80,
  stunned: 90,
  faint: 100,
};

const PMD_CANDIDATES: Record<SemanticAnimationState, readonly string[]> = {
  idle: ['Idle', 'Walk'],
  walk: ['Walk', 'Idle'],
  run: ['Walk', 'Idle'],
  dodge: ['Walk', 'Idle'],
  interact: ['Idle', 'Walk'],
  basic_attack: ['Attack', 'Strike', 'Swing', 'Idle'],
  special_attack: ['Shoot', 'Charge', 'Attack', 'Strike', 'Idle'],
  hurt: ['Hurt', 'Idle'],
  stunned: ['Sleep', 'Hurt', 'Idle'],
  faint: ['Faint', 'Hurt', 'Sleep', 'Idle'],
};

export function resolvePmdAnimationForState(
  semantic: SemanticAnimationState,
  availablePmdAnims: readonly string[],
): { pmdAnim: string; usedFallback: boolean } {
  const candidates = PMD_CANDIDATES[semantic];
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i]!;
    if (availablePmdAnims.includes(c)) {
      return { pmdAnim: c, usedFallback: i > 0 };
    }
  }
  return { pmdAnim: availablePmdAnims[0] ?? 'Idle', usedFallback: true };
}

export class AnimationPriorityController {
  private activeState: SemanticAnimationState = 'idle';
  private lockUntilMs = 0;

  getState(): SemanticAnimationState {
    return this.activeState;
  }

  request(state: SemanticAnimationState, nowMs: number, durationMs = 0): SemanticAnimationState {
    if (nowMs < this.lockUntilMs) {
      if (ANIMATION_PRIORITY[state] <= ANIMATION_PRIORITY[this.activeState]) {
        return this.activeState;
      }
    }
    this.activeState = state;
    this.lockUntilMs = durationMs > 0 ? nowMs + durationMs : 0;
    return this.activeState;
  }

  reset(): void {
    this.activeState = 'idle';
    this.lockUntilMs = 0;
  }
}
