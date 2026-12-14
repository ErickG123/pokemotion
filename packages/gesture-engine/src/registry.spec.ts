import { describe, expect, it } from 'vitest';
import { GESTURE_REGISTRY, filterGestures, findGestureById } from './registry';

describe('@pokemotion/gesture-engine registry (AUX-03.01..02)', () => {
  it('registers all mandatory movement and combat gestures', () => {
    const requiredIds = [
      'move_8way',
      'closed_fist',
      'open_palm',
      'victory_peace',
      'pinch',
      'pointing_up',
      'thumbs_up',
      'thumbs_down',
      'circle_motion',
      'forward_push',
    ];
    for (const id of requiredIds) {
      expect(findGestureById(id)).toBeDefined();
    }
    expect(GESTURE_REGISTRY.length).toBeGreaterThanOrEqual(10);
  });

  it('filters gestures by category, hand, and search query', () => {
    const combat = filterGestures('punho', 'combat', 'action');
    expect(combat.map((g) => g.id)).toEqual(['closed_fist']);
  });
});
