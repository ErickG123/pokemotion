import { describe, expect, it } from 'vitest';
import { findMoveById } from '@pokemotion/pokemon-domain';
import {
  CombatCommandDeduplicator,
  CombatEventLog,
  CombatExecutionController,
  evaluateBossPhaseTransition,
  isSegmentBlockedByWall,
  resolveMoveEmissionSocket,
  resolveSpatialTargets,
} from './combat-execution';
import { applyMoveHit } from './index';

describe('combat-execution (AUX-19)', () => {
  it('deduplicates commands and runs windup/active/recovery/completed + cancel/interrupt', () => {
    const deduper = new CombatCommandDeduplicator(4);
    expect(deduper.tryAccept('cmd-1')).toBe(true);
    expect(deduper.tryAccept('cmd-1')).toBe(false);
    expect(deduper.tryAccept('cmd-2')).toBe(true);

    const ctrl = new CombatExecutionController();
    expect(
      ctrl.start({
        attackId: 'atk-1',
        commandId: 'cmd-1',
        moveId: 'tackle',
        actorId: 'player',
        teamId: 'player',
        originX: 100,
        originY: 100,
        dirX: 1,
        dirY: 0,
        targetId: null,
        startedAtMs: 1000,
        windupMs: 80,
        activeMs: 120,
        recoveryMs: 100,
      }),
    ).toBe(true);
    expect(ctrl.currentPhase).toBe('windup');
    expect(ctrl.update(1050).emitActiveNow).toBe(false);
    expect(ctrl.update(1100)).toEqual({ phase: 'active', emitActiveNow: true });
    expect(ctrl.update(1150)).toEqual({ phase: 'active', emitActiveNow: false });
    expect(ctrl.update(1240)).toEqual({ phase: 'recovery', emitActiveNow: false });
    expect(ctrl.update(1350)).toEqual({ phase: 'completed', emitActiveNow: false });

    ctrl.start({
      attackId: 'atk-2',
      commandId: 'cmd-2',
      moveId: 'ember',
      actorId: 'player',
      teamId: 'player',
      originX: 100,
      originY: 100,
      dirX: 0,
      dirY: 1,
      targetId: null,
      startedAtMs: 2000,
      windupMs: 100,
      activeMs: 100,
      recoveryMs: 100,
    });
    ctrl.cancel();
    expect(ctrl.currentPhase).toBe('cancelled');
  });

  it('resolves spatial targets with 8-dir facing, obstacle LoS blocking and friendly fire prevention', () => {
    const map = {
      tileSize: 32,
      widthTiles: 10,
      heightTiles: 10,
      solidGrid: Array.from({ length: 10 }, (_, y) =>
        Array.from({ length: 10 }, (_, x) => x === 4 && y >= 2 && y <= 6),
      ),
    };
    expect(isSegmentBlockedByWall(map, 2.5 * 32, 4.5 * 32, 6.5 * 32, 4.5 * 32)).toBe(true);
    expect(isSegmentBlockedByWall(map, 2.5 * 32, 1.5 * 32, 6.5 * 32, 1.5 * 32)).toBe(false);

    const move = findMoveById('vine_whip') ?? findMoveById('tackle')!;
    const attacker = {
      id: 'player',
      teamId: 'player' as const,
      hp: 50,
      maxHp: 50,
      attack: 12,
      defense: 10,
      types: ['grass'] as const,
      x: 2.5 * 32,
      y: 4.5 * 32,
      invulnerableUntilMs: 0,
    };
    const ally = { ...attacker, id: 'ally-1', x: 3.2 * 32, y: 4.5 * 32 };
    const blockedEnemy = {
      ...attacker,
      id: 'wild-blocked',
      teamId: 'wild' as const,
      x: 5.2 * 32,
      y: 4.5 * 32,
    };
    const clearEnemy = {
      ...attacker,
      id: 'wild-clear',
      teamId: 'wild' as const,
      x: 3.3 * 32,
      y: 4.5 * 32,
    };

    const hits = resolveSpatialTargets(attacker, move, 1, 0, [ally, blockedEnemy, clearEnemy], map);
    expect(hits.map((h) => h.id)).toEqual(['wild-clear']);
  });

  it('evaluates boss phase transitions and bounds combat log history', () => {
    expect(evaluateBossPhaseTransition(80, 100, 'phase_1')).toEqual({
      nextPhase: 'phase_1',
      transitioned: false,
    });
    expect(evaluateBossPhaseTransition(45, 100, 'phase_1')).toEqual({
      nextPhase: 'phase_2_enraged',
      transitioned: true,
    });

    const log = new CombatEventLog(2);
    log.push({ timestampMs: 1, kind: 'attack_started', actorId: 'player', moveId: 'tackle' });
    log.push({ timestampMs: 2, kind: 'hit', actorId: 'player', targetId: 'w1', damage: 12 });
    log.push({ timestampMs: 3, kind: 'fainted', actorId: 'player', targetId: 'w1' });
    expect(log.list().length).toBe(2);
    expect(log.list()[0]!.kind).toBe('hit');
  });

  it('resolves emission sockets, damage, immunity, dodge invulnerability and range checks (AUX-19.1)', () => {
    const waterGun = findMoveById('water_gun')!;
    const vineWhip = findMoveById('vine_whip')!;
    const tackle = findMoveById('tackle')!;

    expect(resolveMoveEmissionSocket(waterGun)).toBe('mouth');
    expect(resolveMoveEmissionSocket(vineWhip)).toBe('bulb');
    expect(resolveMoveEmissionSocket(tackle)).toBe('body');

    const squirtle = {
      id: 'player',
      level: 5,
      hp: 60,
      maxHp: 60,
      attack: 14,
      defense: 14,
      spAttack: 16,
      spDefense: 14,
      types: ['water'] as const,
      x: 100,
      y: 100,
      invulnerableUntilMs: 0,
    };
    const caterpie = {
      id: 'wild-1',
      level: 3,
      hp: 30,
      maxHp: 30,
      attack: 9,
      defense: 9,
      spDefense: 8,
      types: ['bug'] as const,
      x: 128,
      y: 100,
      invulnerableUntilMs: 0,
    };
    const ghostTarget = { ...caterpie, id: 'wild-ghost', types: ['ghost'] as const };

    // Valid hit reduces HP cleanly and never goes negative
    const hit = applyMoveHit(squirtle, caterpie, tackle, 1000, 0.5, false);
    expect(hit.hit).toBe(true);
    expect(hit.damage).toBeGreaterThan(0);
    expect(hit.defenderHpAfter).toBe(caterpie.hp - hit.damage);

    // Out-of-range melee tackle does not reduce HP
    const farTarget = { ...caterpie, x: 400, y: 400 };
    const outOfRange = applyMoveHit(squirtle, farTarget, tackle, 1000, 0.5, false);
    expect(outOfRange.hit).toBe(false);
    expect(outOfRange.defenderHpAfter).toBe(caterpie.hp);

    // Normal move vs Ghost type deals 0 damage (immunity)
    const immune = applyMoveHit(squirtle, ghostTarget, tackle, 1000, 0.5, false);
    expect(immune.hit).toBe(true);
    expect(immune.effectiveness).toBe(0);
    expect(immune.damage).toBe(0);
    expect(immune.defenderHpAfter).toBe(ghostTarget.hp);

    // Invulnerable dodge prevents hit
    const dodging = { ...caterpie, invulnerableUntilMs: 1500 };
    const dodged = applyMoveHit(squirtle, dodging, waterGun, 1000, 0.5, false);
    expect(dodged.hit).toBe(false);
    expect(dodged.defenderHpAfter).toBe(dodging.hp);
  });
});
