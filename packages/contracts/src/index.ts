export type Direction8 = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';

export type InputSource = 'keyboard' | 'mouse' | 'vision' | 'neutral';

export type ActionName = 'interact' | 'attack' | 'special' | 'dash' | 'targetNext' | 'menu';

export interface ActionEdges {
  readonly interact: boolean;
  readonly attack: boolean;
  readonly special?: boolean;
  readonly dash: boolean;
  readonly targetNext?: boolean;
  readonly menu: boolean;
}

export interface InputIntent {
  readonly tick: number;
  readonly timestampMs: number;
  readonly source: InputSource;
  readonly moveX: number;
  readonly moveY: number;
  readonly facing: Direction8;
  readonly actions: ActionEdges;
  readonly confidence?: number;
  readonly quality?: number;
}

export interface NormalizedLandmark {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export type Handedness = 'Left' | 'Right' | 'Unknown';

export interface VisionFrame {
  readonly timestampMs: number;
  readonly trackedId: number | null;
  readonly handedness: Handedness;
  readonly confidence: number;
  readonly landmarks: readonly NormalizedLandmark[];
  readonly quality: number;
  readonly modelVersion: string;
}

export interface GameEvent<TPayload = Record<string, unknown>> {
  readonly type: string;
  readonly tick: number;
  readonly entityId: string;
  readonly payload: TPayload;
}

export interface AnimationMetadata {
  readonly name: string;
  readonly frames: number;
  readonly directions: number;
  readonly durationsMs: readonly number[];
  readonly anchorX: number;
  readonly anchorY: number;
  readonly shadowOffsetY: number;
}

export interface AssetCredit {
  readonly author: string;
  readonly role: string;
  readonly sourceUrl: string;
}

export interface AssetManifest {
  readonly version: string;
  readonly speciesId: number;
  readonly form: string;
  readonly shiny: boolean;
  readonly originCommit: string;
  readonly path: string;
  readonly sha256: string;
  readonly license: string;
  readonly conditions: string;
  readonly credits: readonly AssetCredit[];
  readonly animations: readonly AnimationMetadata[];
  readonly fallbackSpeciesId: number | null;
}

export interface SaveSnapshot {
  readonly schemaVersion: number;
  readonly seed: number;
  readonly rngState: number;
  readonly mapId: string;
  readonly player: {
    readonly speciesId: number;
    readonly x: number;
    readonly y: number;
    readonly facing: Direction8;
    readonly hp: number;
    readonly maxHp: number;
  };
  readonly party: readonly unknown[];
  readonly inventory: readonly unknown[];
  readonly quests: readonly unknown[];
  readonly settings: Record<string, unknown>;
  readonly contentVersion: string;
}

export type PreferredInputMode = 'keyboard' | 'webcam' | 'hybrid';
export type ThemeMode = 'dark-pixel' | 'high-contrast';

export interface AppSettings {
  readonly language: 'pt-BR' | 'en';
  readonly theme: ThemeMode;
  readonly reducedMotion: boolean;
  readonly fullscreen: boolean;
  readonly preferredInputMode: PreferredInputMode;
  readonly mirrorCamera: boolean;
  readonly cameraZoom: number;
  readonly showWebcamPreview: boolean;
  readonly showLandmarksOverlay: boolean;
  readonly masterVolume: number;
  readonly musicVolume: number;
  readonly sfxVolume: number;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  language: 'pt-BR',
  theme: 'dark-pixel',
  reducedMotion: false,
  fullscreen: false,
  preferredInputMode: 'keyboard',
  mirrorCamera: true,
  cameraZoom: 1.5,
  showWebcamPreview: true,
  showLandmarksOverlay: true,
  masterVolume: 0.8,
  musicVolume: 0.6,
  sfxVolume: 0.8,
};

export const NEUTRAL_ACTIONS: ActionEdges = {
  interact: false,
  attack: false,
  special: false,
  dash: false,
  targetNext: false,
  menu: false,
};

export function clampNormalizedAxis(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  if (value < -1) return -1;
  if (value > 1) return 1;
  return value;
}

export function createNeutralInputIntent(tick: number, timestampMs: number): InputIntent {
  return {
    tick,
    timestampMs,
    source: 'neutral',
    moveX: 0,
    moveY: 0,
    facing: 's',
    actions: NEUTRAL_ACTIONS,
  };
}
