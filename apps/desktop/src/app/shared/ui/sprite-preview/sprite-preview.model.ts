import type { Direction8 } from '@pokemotion/contracts';

export interface SpritePreviewDebugOptions {
  readonly showBoundingBox: boolean;
  readonly showOrigin: boolean;
  readonly showShadow: boolean;
}

export const DEFAULT_SPRITE_DEBUG: SpritePreviewDebugOptions = {
  showBoundingBox: false,
  showOrigin: false,
  showShadow: true,
};

export interface SpriteFrameInfo {
  readonly frameIndex: number;
  readonly totalFrames: number;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly resolvedAnimation: string;
  readonly direction: Direction8;
}
