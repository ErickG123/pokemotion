import { describe, expect, it } from 'vitest';
import {
  GestureContextGate,
  projectJoystickToCameraXZ,
  selectConeAssistedTarget,
  SpatialCursor3DFilter,
} from './spatial-input-3d';

describe('spatial-input-3d (AUX-25)', () => {
  it('projects 2D joystick onto camera-relative X/Z basis', () => {
    expect(projectJoystickToCameraXZ(1, 0, 0)).toEqual({ worldX: 1, worldZ: 0 });
    const rot90 = projectJoystickToCameraXZ(0, -1, 90);
    expect(rot90.worldX).toBeCloseTo(-1, 4);
    expect(rot90.worldZ).toBeCloseTo(0, 4);
  });

  it('smooths cursor, requires neutral rearm after tracking loss, and gates context', () => {
    const cursor = new SpatialCursor3DFilter();
    expect(cursor.update(0.7, 0.5, 0.9).valid).toBe(true);
    const lost = cursor.update(null, null, 0.1);
    expect(lost.valid).toBe(false);
    expect(lost.rearmRequired).toBe(true);

    // Off-center does not rearm
    expect(cursor.update(0.95, 0.95, 0.95).rearmRequired).toBe(true);
    // Neutral center rearms
    expect(cursor.update(0.52, 0.49, 0.95).rearmRequired).toBe(false);

    const gate = new GestureContextGate();
    expect(gate.evaluate('cutscene', 'attack', 100).allowed).toBe(false);
    expect(gate.evaluate('menu', 'move', 100).allowed).toBe(false);
    expect(gate.evaluate('menu', 'confirm', 100).allowed).toBe(true);
    expect(gate.evaluate('exploration', 'attack', 200).allowed).toBe(true);
    expect(gate.evaluate('exploration', 'attack', 240).allowed).toBe(false);
  });

  it('selects cone-assisted target aligned with aim direction', () => {
    const target = selectConeAssistedTarget(
      100,
      100,
      1,
      0,
      [
        { id: 'behind', x: 40, y: 100 },
        { id: 'ahead', x: 180, y: 105 },
      ],
      250,
    );
    expect(target?.id).toBe('ahead');
  });
});
