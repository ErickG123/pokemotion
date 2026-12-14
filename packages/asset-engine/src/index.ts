import type { AnimationMetadata, AssetManifest } from '@pokemotion/contracts';

const MAX_XML_BYTES = 512 * 1024;

export interface ParsedAnimEntry {
  readonly name: string;
  readonly index: number | null;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly durationsTicks: readonly number[];
  readonly copyOf: string | null;
  readonly rushFrame: number | null;
  readonly hitFrame: number | null;
  readonly returnFrame: number | null;
}

export interface ParsedAnimData {
  readonly shadowSize: number;
  readonly animations: readonly ParsedAnimEntry[];
}

export interface AnimationResolution {
  readonly requested: string;
  readonly resolved: string | null;
  readonly usedFallback: boolean;
  readonly entry: ParsedAnimEntry | null;
}

export function hasValidLicenseMetadata(manifest: AssetManifest): boolean {
  return (
    manifest.originCommit.trim().length > 0 &&
    manifest.sha256.trim().length > 0 &&
    manifest.license.trim().length > 0 &&
    manifest.credits.length > 0
  );
}

export function parseAnimDataXml(xml: string): ParsedAnimData {
  if (xml.length > MAX_XML_BYTES) {
    throw new Error(`AnimData.xml exceeds max allowed size (${MAX_XML_BYTES} bytes)`);
  }
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) {
    throw new Error('Unsafe XML construct detected (DOCTYPE/ENTITY is forbidden)');
  }

  const shadowMatch = /<ShadowSize>(\d+)<\/ShadowSize>/i.exec(xml);
  const shadowSize = shadowMatch ? Number.parseInt(shadowMatch[1] ?? '1', 10) : 1;

  const animBlocks = [...xml.matchAll(/<Anim>([\s\S]*?)<\/Anim>/gi)];
  const animations: ParsedAnimEntry[] = [];

  for (const match of animBlocks) {
    const block = match[1] ?? '';
    const name = extractTag(block, 'Name');
    if (!name) {
      throw new Error('Anim block missing required <Name>');
    }
    const copyOf = extractTag(block, 'CopyOf');
    const indexRaw = extractTag(block, 'Index');
    const widthRaw = extractTag(block, 'FrameWidth');
    const heightRaw = extractTag(block, 'FrameHeight');

    if (copyOf) {
      animations.push({
        name,
        index: indexRaw ? Number.parseInt(indexRaw, 10) : null,
        frameWidth: widthRaw ? Number.parseInt(widthRaw, 10) : 0,
        frameHeight: heightRaw ? Number.parseInt(heightRaw, 10) : 0,
        durationsTicks: [],
        copyOf,
        rushFrame: null,
        hitFrame: null,
        returnFrame: null,
      });
      continue;
    }

    const frameWidth = widthRaw ? Number.parseInt(widthRaw, 10) : 0;
    const frameHeight = heightRaw ? Number.parseInt(heightRaw, 10) : 0;
    if (
      !Number.isFinite(frameWidth) ||
      frameWidth <= 0 ||
      !Number.isFinite(frameHeight) ||
      frameHeight <= 0
    ) {
      throw new Error(`Invalid frame dimensions for animation "${name}"`);
    }

    const durationsTicks = [...block.matchAll(/<Duration>(-?\d+)<\/Duration>/gi)].map((d) => {
      const val = Number.parseInt(d[1] ?? '0', 10);
      if (!Number.isFinite(val) || val <= 0) {
        throw new Error(`Invalid frame duration in animation "${name}"`);
      }
      return val;
    });

    if (durationsTicks.length === 0) {
      throw new Error(`Animation "${name}" has no frame durations`);
    }

    animations.push({
      name,
      index: indexRaw ? Number.parseInt(indexRaw, 10) : null,
      frameWidth,
      frameHeight,
      durationsTicks,
      copyOf: null,
      rushFrame: parseOptionalInt(extractTag(block, 'RushFrame')),
      hitFrame: parseOptionalInt(extractTag(block, 'HitFrame')),
      returnFrame: parseOptionalInt(extractTag(block, 'ReturnFrame')),
    });
  }

  return { shadowSize, animations };
}

const FALLBACK_CHAIN: Record<string, readonly string[]> = {
  Attack: ['Strike', 'Swing', 'Idle'],
  Hurt: ['Idle'],
  Walk: ['Idle'],
  Idle: ['Walk'],
};

export function resolveAnimationWithFallback(
  data: ParsedAnimData,
  requestedName: string,
): AnimationResolution {
  const byName = new Map(data.animations.map((a) => [a.name, a]));

  const resolveAlias = (entry: ParsedAnimEntry | undefined, depth = 0): ParsedAnimEntry | null => {
    if (!entry || depth > 4) return null;
    if (!entry.copyOf) return entry;
    return resolveAlias(byName.get(entry.copyOf), depth + 1);
  };

  const direct = resolveAlias(byName.get(requestedName));
  if (direct) {
    return {
      requested: requestedName,
      resolved: direct.name,
      usedFallback: direct.name !== requestedName,
      entry: direct,
    };
  }

  const fallbacks = FALLBACK_CHAIN[requestedName] ?? ['Idle'];
  for (const candidate of fallbacks) {
    const resolved = resolveAlias(byName.get(candidate));
    if (resolved) {
      return {
        requested: requestedName,
        resolved: resolved.name,
        usedFallback: true,
        entry: resolved,
      };
    }
  }

  return { requested: requestedName, resolved: null, usedFallback: true, entry: null };
}

export function animEntryToMetadata(entry: ParsedAnimEntry, directions = 8): AnimationMetadata {
  const tickMs = Math.round(1000 / 60);
  return {
    name: entry.name,
    frames: entry.durationsTicks.length,
    directions,
    durationsMs: entry.durationsTicks.map((t) => t * tickMs),
    anchorX: Math.round(entry.frameWidth / 2),
    anchorY: Math.round(entry.frameHeight * 0.8),
    shadowOffsetY: Math.round(entry.frameHeight * 0.1),
  };
}

export interface SpriteSheetGrid {
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly cols: number;
  readonly rows: number;
  readonly durationsMs: readonly number[];
}

export function computeSpriteSheetGrid(
  imageWidth: number,
  imageHeight: number,
  entry: ParsedAnimEntry,
): SpriteSheetGrid {
  const frameWidth = Math.max(1, entry.frameWidth);
  const frameHeight = Math.max(1, entry.frameHeight);
  const cols = Math.max(1, Math.floor(imageWidth / frameWidth));
  const rows = Math.max(1, Math.floor(imageHeight / frameHeight));
  const tickMs = 1000 / 60;
  const durationsMs =
    entry.durationsTicks.length > 0
      ? entry.durationsTicks.map((t) => Math.max(16, Math.round(t * tickMs)))
      : Array.from({ length: cols }, () => 120);
  return { frameWidth, frameHeight, cols, rows, durationsMs };
}

function extractTag(xml: string, tag: string): string | null {
  const match = new RegExp(`<${tag}>([^<]*)</${tag}>`, 'i').exec(xml);
  return match ? (match[1] ?? '').trim() : null;
}

function parseOptionalInt(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : null;
}
