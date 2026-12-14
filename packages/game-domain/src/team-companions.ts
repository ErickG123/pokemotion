import type { Direction8 } from '@pokemotion/contracts';
import { isNavTileTraversable, type NavMapLike, type NavPointPx } from './navigation-3d';

export type CompanionCommand = 'follow' | 'wait' | 'defend' | 'attack_target' | 'regroup';
export type FormationKind = 'trail' | 'wedge' | 'guard';

export interface PartyMemberInstance {
  readonly instanceId: string;
  readonly speciesNationalId: number;
  readonly pmdId: string;
  readonly displayName: string;
  readonly level: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly xp: number;
  readonly friendship: number;
  readonly moves: readonly string[];
}

export interface RecruitOffer {
  readonly offerId: string;
  readonly member: Omit<PartyMemberInstance, 'instanceId'>;
  readonly allowReserve?: boolean;
}

export interface TeamState {
  readonly activeParty: readonly PartyMemberInstance[];
  readonly reserve: readonly PartyMemberInstance[];
  readonly leaderInstanceId: string;
  readonly formation: FormationKind;
  readonly command: CompanionCommand;
  readonly processedOfferIds: readonly string[];
}

export const MAX_ACTIVE_PARTY_SIZE = 4;

export function createTeamState(starter: PartyMemberInstance): TeamState {
  return {
    activeParty: [starter],
    reserve: [],
    leaderInstanceId: starter.instanceId,
    formation: 'wedge',
    command: 'follow',
    processedOfferIds: [],
  };
}

export function recruitCompanion(
  team: TeamState,
  offer: RecruitOffer,
): {
  team: TeamState;
  status: 'added_active' | 'added_reserve' | 'duplicate_ignored' | 'party_full';
} {
  if (team.processedOfferIds.includes(offer.offerId)) {
    return { team, status: 'duplicate_ignored' };
  }

  const nextIdx = team.activeParty.length + team.reserve.length + 1;
  const instance: PartyMemberInstance = {
    ...offer.member,
    instanceId: `ally-${offer.member.speciesNationalId}-${nextIdx}-${offer.offerId}`,
  };
  const processedOfferIds = [...team.processedOfferIds, offer.offerId];

  if (team.activeParty.length < MAX_ACTIVE_PARTY_SIZE) {
    return {
      team: {
        ...team,
        activeParty: [...team.activeParty, instance],
        processedOfferIds,
      },
      status: 'added_active',
    };
  }

  if (offer.allowReserve !== false) {
    return {
      team: {
        ...team,
        reserve: [...team.reserve, instance],
        processedOfferIds,
      },
      status: 'added_reserve',
    };
  }

  return { team, status: 'party_full' };
}

export function switchTeamLeader(
  team: TeamState,
  targetInstanceId: string,
): { team: TeamState; switched: boolean } {
  const candidate = team.activeParty.find((m) => m.instanceId === targetInstanceId);
  if (!candidate || candidate.hp <= 0 || candidate.instanceId === team.leaderInstanceId) {
    return { team, switched: false };
  }
  return {
    team: {
      ...team,
      leaderInstanceId: candidate.instanceId,
    },
    switched: true,
  };
}

export function issueCompanionCommand(team: TeamState, command: CompanionCommand): TeamState {
  return {
    ...team,
    command,
  };
}

function facingToVector(facing: Direction8): { x: number; y: number } {
  const x = facing.includes('e') ? 1 : facing.includes('w') ? -1 : 0;
  const y = facing.includes('s') ? 1 : facing.includes('n') ? -1 : 0;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len };
}

export function computeFormationSlots(
  leaderX: number,
  leaderY: number,
  leaderFacing: Direction8,
  companionCount: number,
  formation: FormationKind,
  map?: NavMapLike,
): readonly NavPointPx[] {
  const fwd = facingToVector(leaderFacing);
  const right = { x: -fwd.y, y: fwd.x };
  const offsets: readonly [number, number][] =
    formation === 'trail'
      ? [
          [-34, 0],
          [-68, 0],
          [-102, 0],
        ]
      : formation === 'guard'
        ? [
            [0, -34],
            [0, 34],
            [-36, 0],
          ]
        : [
            [-32, -26],
            [-32, 26],
            [-58, 0],
          ];

  const slots: NavPointPx[] = [];
  for (let i = 0; i < companionCount; i++) {
    const [fOff, rOff] = offsets[i] ?? [-34 * (i + 1), 0];
    const sx = leaderX + fwd.x * fOff + right.x * rOff;
    const sy = leaderY + fwd.y * fOff + right.y * rOff;
    if (map) {
      const gx = Math.floor(sx / map.tileSize);
      const gy = Math.floor(sy / map.tileSize);
      if (!isNavTileTraversable(map, gx, gy, 'terrestrial')) {
        slots.push({ x: leaderX - fwd.x * 24, y: leaderY - fwd.y * 24 });
        continue;
      }
    }
    slots.push({ x: sx, y: sy });
  }
  return slots;
}
