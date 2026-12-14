import { SeededRng } from './index';

export type GameplayEventType =
  | 'CalibrationCompleted'
  | 'GestureRecognized'
  | 'MoveExecuted'
  | 'PokemonEncountered'
  | 'PokemonDefeated'
  | 'PokemonRecruited'
  | 'ItemCollected'
  | 'ItemConsumed'
  | 'RegionEntered'
  | 'QuestAccepted'
  | 'QuestCompleted'
  | 'LevelIncreased'
  | 'DungeonFloorCompleted'
  | 'NpcInteracted';

export interface GameplayEvent {
  readonly type: GameplayEventType;
  readonly targetId?: string;
  readonly count?: number;
  readonly timestampMs: number;
}

export type GameplayEventListener = (event: GameplayEvent) => void;

export class GameplayEventBus {
  private readonly listeners = new Set<GameplayEventListener>();
  private dispatching = false;

  subscribe(listener: GameplayEventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emit(event: GameplayEvent): void {
    if (this.dispatching) {
      return;
    }
    this.dispatching = true;
    try {
      for (const listener of this.listeners) {
        listener(event);
      }
    } finally {
      this.dispatching = false;
    }
  }
}

export interface DungeonRoom {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly centerX: number;
  readonly centerY: number;
}

export interface DungeonFloorLayout {
  readonly floorNumber: number;
  readonly seed: number;
  readonly width: number;
  readonly height: number;
  readonly rooms: readonly DungeonRoom[];
  readonly corridors: readonly { readonly fromRoomId: number; readonly toRoomId: number }[];
  readonly entranceTile: { readonly x: number; readonly y: number };
  readonly exitTile: { readonly x: number; readonly y: number };
}

export function generateDungeonFloor(
  baseSeed: number,
  floorNumber: number,
  minRooms = 4,
  maxRooms = 7,
): DungeonFloorLayout {
  const seed = (baseSeed + floorNumber * 7919) >>> 0;
  const rng = new SeededRng(seed);
  const width = 40;
  const height = 30;
  const roomCount = minRooms + Math.floor(rng.nextFloat() * Math.max(1, maxRooms - minRooms + 1));

  const rooms: DungeonRoom[] = [];
  for (let i = 0; i < roomCount; i += 1) {
    const rw = 5 + Math.floor(rng.nextFloat() * 4);
    const rh = 5 + Math.floor(rng.nextFloat() * 3);
    const col = i % 3;
    const row = Math.floor(i / 3);
    const rx = Math.min(width - rw - 2, 2 + col * 12 + Math.floor(rng.nextFloat() * 3));
    const ry = Math.min(height - rh - 2, 2 + row * 10 + Math.floor(rng.nextFloat() * 2));
    rooms.push({
      id: i + 1,
      x: rx,
      y: ry,
      width: rw,
      height: rh,
      centerX: rx + Math.floor(rw / 2),
      centerY: ry + Math.floor(rh / 2),
    });
  }

  const corridors: { fromRoomId: number; toRoomId: number }[] = [];
  for (let i = 1; i < rooms.length; i += 1) {
    corridors.push({ fromRoomId: rooms[i - 1]!.id, toRoomId: rooms[i]!.id });
  }

  const first = rooms[0]!;
  const last = rooms[rooms.length - 1]!;
  return {
    floorNumber,
    seed,
    width,
    height,
    rooms,
    corridors,
    entranceTile: { x: first.centerX, y: first.centerY },
    exitTile: { x: last.centerX, y: last.centerY },
  };
}
