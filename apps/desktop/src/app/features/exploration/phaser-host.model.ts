import type { Direction8, InputSource } from '@pokemotion/contracts';

export type AssetLoadState =
  | 'ExternalAssetLoaded'
  | 'OriginalAssetLoaded'
  | 'ProceduralFallback'
  | 'MissingAsset'
  | 'InvalidAsset'
  | 'LoadingError';

export interface RuntimeAssetInspectorSnapshot {
  readonly worldTextureKey: string;
  readonly worldTextureLoaded: boolean;
  readonly worldSourceId: string;
  readonly worldLoadState: AssetLoadState;
  readonly vfxTextureKey: string;
  readonly vfxTextureLoaded: boolean;
  readonly vfxSourceId: string;
  readonly vfxLoadState: AssetLoadState;
  readonly renderedTiles: number;
  readonly lastMoveId: string;
  readonly lastVfxId: string;
  readonly fallbackCount: number;
  readonly activeVfxCount: number;
}

export interface TargetHudSnapshot {
  readonly instanceId: string;
  readonly displayName: string;
  readonly level: number;
  readonly hp: number;
  readonly maxHp: number;
}

export interface ExplorationHudState {
  readonly x: number;
  readonly y: number;
  readonly facing: Direction8;
  readonly tick: number;
  readonly activeSource: InputSource;
  readonly playerLevel: number;
  readonly playerHp: number;
  readonly playerMaxHp: number;
  readonly playerXp: number;
  readonly playerNextXp: number;
  readonly defeatedCount: number;
  readonly basicCooldownPct: number;
  readonly specialCooldownPct: number;
  readonly target: TargetHudSnapshot | null;
  readonly paused: boolean;
  readonly assetInspector?: RuntimeAssetInspectorSnapshot;
}
