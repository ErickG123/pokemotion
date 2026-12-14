import { describe, expect, it } from 'vitest';
import { computeSpriteSheetGrid, parseAnimDataXml, resolveAnimationWithFallback } from './index';

const SAMPLE_XML = `<AnimData>
  <ShadowSize>1</ShadowSize>
  <Anims>
    <Anim>
      <Name>Idle</Name>
      <Index>0</Index>
      <FrameWidth>32</FrameWidth>
      <FrameHeight>40</FrameHeight>
      <Durations><Duration>20</Duration><Duration>20</Duration></Durations>
    </Anim>
    <Anim>
      <Name>Attack</Name>
      <CopyOf>Idle</CopyOf>
    </Anim>
  </Anims>
</AnimData>`;

const PIKACHU_VARIED_XML = `<AnimData>
  <ShadowSize>1</ShadowSize>
  <Anims>
    <Anim>
      <Name>Walk</Name>
      <Index>0</Index>
      <FrameWidth>32</FrameWidth>
      <FrameHeight>40</FrameHeight>
      <Durations><Duration>8</Duration><Duration>10</Duration><Duration>8</Duration><Duration>10</Duration></Durations>
    </Anim>
    <Anim>
      <Name>Attack</Name>
      <Index>1</Index>
      <FrameWidth>80</FrameWidth>
      <FrameHeight>80</FrameHeight>
      <Durations><Duration>2</Duration><Duration>4</Duration><Duration>2</Duration></Durations>
    </Anim>
  </Anims>
</AnimData>`;

describe('@pokemotion/asset-engine', () => {
  it('parses AnimData.xml with CopyOf alias and resolves fallback safely', () => {
    const parsed = parseAnimDataXml(SAMPLE_XML);
    expect(parsed.shadowSize).toBe(1);
    expect(parsed.animations).toHaveLength(2);

    const attack = resolveAnimationWithFallback(parsed, 'Attack');
    expect(attack.resolved).toBe('Idle');
    expect(attack.usedFallback).toBe(true);
    expect(attack.entry?.frameWidth).toBe(32);

    const grid = computeSpriteSheetGrid(64, 320, attack.entry!);
    expect(grid.cols).toBe(2);
    expect(grid.rows).toBe(8);
  });

  it('rejects XXE/DOCTYPE and invalid frame dimensions', () => {
    expect(() => parseAnimDataXml('<!DOCTYPE foo><AnimData></AnimData>')).toThrow(/Unsafe XML/);
    expect(() =>
      parseAnimDataXml(
        `<AnimData><Anims><Anim><Name>Bad</Name><FrameWidth>0</FrameWidth><FrameHeight>32</FrameHeight><Durations><Duration>10</Duration></Durations></Anim></Anims></AnimData>`,
      ),
    ).toThrow(/Invalid frame dimensions/);
  });

  it('handles species with different frame dimensions per animation (e.g. Pikachu 32x40 Walk vs 80x80 Attack)', () => {
    const parsed = parseAnimDataXml(PIKACHU_VARIED_XML);
    const walk = resolveAnimationWithFallback(parsed, 'Walk');
    const attack = resolveAnimationWithFallback(parsed, 'Attack');
    expect(walk.entry?.frameWidth).toBe(32);
    expect(walk.entry?.frameHeight).toBe(40);
    expect(attack.entry?.frameWidth).toBe(80);
    expect(attack.entry?.frameHeight).toBe(80);
  });
});
