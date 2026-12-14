import { describe, expect, it } from 'vitest';
import {
  computeFormationSlots,
  createTeamState,
  issueCompanionCommand,
  recruitCompanion,
  switchTeamLeader,
} from './team-companions';

describe('team-companions (AUX-22)', () => {
  it('supports idempotent recruitment, duplicate species, full party reserve and leader switching', () => {
    let team = createTeamState({
      instanceId: 'starter-1',
      speciesNationalId: 1,
      pmdId: '0001',
      displayName: 'Bulbasaur',
      level: 5,
      hp: 30,
      maxHp: 30,
      xp: 0,
      friendship: 50,
      moves: ['tackle', 'vine_whip'],
    });

    const offer1 = {
      offerId: 'o-pikachu-1',
      member: {
        speciesNationalId: 25,
        pmdId: '0025',
        displayName: 'Pikachu',
        level: 4,
        hp: 24,
        maxHp: 24,
        xp: 0,
        friendship: 30,
        moves: ['thunder_shock'],
      },
    };
    const r1 = recruitCompanion(team, offer1);
    expect(r1.status).toBe('added_active');
    team = r1.team;

    // Duplicate offer ignored idempotently
    expect(recruitCompanion(team, offer1).status).toBe('duplicate_ignored');

    // Recruit second Pikachu (distinct instanceId) + 2 more to fill 4-member active party
    team = recruitCompanion(team, { ...offer1, offerId: 'o-pikachu-2' }).team;
    team = recruitCompanion(team, { ...offer1, offerId: 'o-squirtle' }).team;
    expect(team.activeParty.length).toBe(4);

    // 5th goes to reserve
    const r5 = recruitCompanion(team, { ...offer1, offerId: 'o-eevee' });
    expect(r5.status).toBe('added_reserve');
    expect(r5.team.reserve.length).toBe(1);

    // Switch leader to alive companion
    const switched = switchTeamLeader(team, team.activeParty[1]!.instanceId);
    expect(switched.switched).toBe(true);
    expect(switched.team.leaderInstanceId).toBe(team.activeParty[1]!.instanceId);

    // Cannot switch to fainted member
    const faintedParty = team.activeParty.map((m, idx) => (idx === 2 ? { ...m, hp: 0 } : m));
    expect(
      switchTeamLeader({ ...team, activeParty: faintedParty }, faintedParty[2]!.instanceId)
        .switched,
    ).toBe(false);

    const ordered = issueCompanionCommand(team, 'defend');
    expect(ordered.command).toBe('defend');

    const slots = computeFormationSlots(320, 320, 'e', 3, 'wedge');
    expect(slots.length).toBe(3);
  });
});
