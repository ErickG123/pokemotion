import { describe, expect, it } from 'vitest';
import {
  advanceWorldClock,
  applyWeatherOverride,
  createWorldClock,
  resolveDeterministicWeather,
  sampleAtmosphere3D,
  stepWeatherState,
  type WorldWeatherState,
} from './dynamic-world';

describe('dynamic-world clock & weather (AUX-21)', () => {
  it('advances periods across boundaries, respects pause and wraps days', () => {
    let clock = createWorldClock(590, 20);
    expect(clock.period).toBe('morning');
    const step1 = advanceWorldClock(clock, 1);
    clock = step1.next;
    expect(clock.period).toBe('day');
    expect(step1.periodChanged).toBe(true);

    const pausedClock = { ...clock, paused: true };
    expect(advanceWorldClock(pausedClock, 50).next.worldMinutes).toBe(clock.worldMinutes);

    const wrap = advanceWorldClock(createWorldClock(1430, 20), 1);
    expect(wrap.next.dayCount).toBe(2);
    expect(wrap.next.period).toBe('night');
  });

  it('selects deterministic biome weather, applies combat override and restores natural weather', () => {
    const w1 = resolveDeterministicWeather(2002, 'vale-nevado', 1, 'day');
    const w2 = resolveDeterministicWeather(2002, 'vale-nevado', 1, 'day');
    expect(w1).toBe(w2);

    let ws: WorldWeatherState = {
      naturalWeather: 'clear',
      activeWeather: 'clear',
      overrideRemainingSec: 0,
    };
    ws = applyWeatherOverride(ws, 'rain', 3);
    expect(ws.activeWeather).toBe('rain');
    ws = stepWeatherState(ws, 2);
    expect(ws.activeWeather).toBe('rain');
    ws = stepWeatherState(ws, 2);
    expect(ws.activeWeather).toBe('clear');

    const nightAtmo = sampleAtmosphere3D(createWorldClock(120, 4), 'clear', false);
    const dayAtmo = sampleAtmosphere3D(createWorldClock(720, 4), 'clear', false);
    expect(nightAtmo.dirLightIntensity).toBeLessThan(dayAtmo.dirLightIntensity);
  });
});
