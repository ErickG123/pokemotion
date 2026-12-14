import { describe, expect, it } from 'vitest';
import { assertSafeRelativeAssetPath, StudioCommandStack } from './world-studio';

describe('world-studio Content API & security (AUX-23)', () => {
  it('supports deterministic undo/redo/reset on studio drafts', () => {
    const stack = new StudioCommandStack({ count: 1, label: 'init' });
    stack.execute({
      label: 'increment',
      apply: (s) => ({ ...s, count: s.count + 1 }),
      revert: (s) => ({ ...s, count: s.count - 1 }),
    });
    expect(stack.state.count).toBe(2);
    expect(stack.canUndo).toBe(true);
    stack.undo();
    expect(stack.state.count).toBe(1);
    expect(stack.canRedo).toBe(true);
    stack.redo();
    expect(stack.state.count).toBe(2);
  });

  it('rejects path traversal and absolute paths', () => {
    expect(assertSafeRelativeAssetPath('assets/3d/environment/kaykit/chest.glb').ok).toBe(true);
    expect(assertSafeRelativeAssetPath('../secrets.json')).toEqual({
      ok: false,
      reason: 'path_traversal_forbidden',
    });
    expect(assertSafeRelativeAssetPath('C:\\Windows\\System32')).toEqual({
      ok: false,
      reason: 'absolute_path_forbidden',
    });
    expect(assertSafeRelativeAssetPath('/etc/passwd')).toEqual({
      ok: false,
      reason: 'absolute_path_forbidden',
    });
  });
});
