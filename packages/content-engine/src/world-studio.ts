export interface StudioEditCommand<T> {
  readonly label: string;
  apply(state: T): T;
  revert(state: T): T;
}

export class StudioCommandStack<T> {
  private readonly undoStack: StudioEditCommand<T>[] = [];
  private readonly redoStack: StudioEditCommand<T>[] = [];

  constructor(private current: T) {}

  get state(): T {
    return this.current;
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  execute(cmd: StudioEditCommand<T>): T {
    this.current = cmd.apply(this.current);
    this.undoStack.push(cmd);
    this.redoStack.length = 0;
    return this.current;
  }

  undo(): T {
    const cmd = this.undoStack.pop();
    if (!cmd) return this.current;
    this.current = cmd.revert(this.current);
    this.redoStack.push(cmd);
    return this.current;
  }

  redo(): T {
    const cmd = this.redoStack.pop();
    if (!cmd) return this.current;
    this.current = cmd.apply(this.current);
    this.undoStack.push(cmd);
    return this.current;
  }
}

export function assertSafeRelativeAssetPath(relPath: string): { ok: boolean; reason?: string } {
  if (!relPath || relPath.trim().length === 0) {
    return { ok: false, reason: 'empty_path' };
  }
  if (relPath.startsWith('/') || relPath.startsWith('\\') || /^[a-zA-Z]:/.test(relPath)) {
    return { ok: false, reason: 'absolute_path_forbidden' };
  }
  const segments = relPath.split(/[/\\]+/);
  if (segments.some((s) => s === '..')) {
    return { ok: false, reason: 'path_traversal_forbidden' };
  }
  return { ok: true };
}
