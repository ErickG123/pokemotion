export type WorldTimePeriod = 'morning' | 'day' | 'evening' | 'night';

export type WeatherKind = 'clear' | 'rain' | 'storm' | 'fog' | 'snow' | 'wind' | 'sandstorm';

export interface WorldClockState {
  readonly worldMinutes: number; // 0 .. 1440
  readonly dayCount: number;
  readonly period: WorldTimePeriod;
  readonly paused: boolean;
  readonly timeScale: number; // world minutes per real second
}

export interface WeatherProfile3D {
  readonly kind: WeatherKind;
  readonly intensity: number;
  readonly skyTintHex: number;
  readonly lightMultiplier: number;
  readonly fogNear: number;
  readonly fogFar: number;
  readonly particleKind: 'none' | 'rain' | 'snow' | 'sand';
}

export interface WorldWeatherState {
  readonly naturalWeather: WeatherKind;
  readonly activeWeather: WeatherKind;
  readonly overrideRemainingSec: number;
}

export const WEATHER_PROFILES: Readonly<Record<WeatherKind, WeatherProfile3D>> = {
  clear: {
    kind: 'clear',
    intensity: 0,
    skyTintHex: 0x87ceeb,
    lightMultiplier: 1.0,
    fogNear: 18,
    fogFar: 46,
    particleKind: 'none',
  },
  rain: {
    kind: 'rain',
    intensity: 0.65,
    skyTintHex: 0x64748b,
    lightMultiplier: 0.78,
    fogNear: 12,
    fogFar: 34,
    particleKind: 'rain',
  },
  storm: {
    kind: 'storm',
    intensity: 0.9,
    skyTintHex: 0x334155,
    lightMultiplier: 0.62,
    fogNear: 10,
    fogFar: 28,
    particleKind: 'rain',
  },
  fog: {
    kind: 'fog',
    intensity: 0.75,
    skyTintHex: 0x94a3b8,
    lightMultiplier: 0.82,
    fogNear: 7,
    fogFar: 24,
    particleKind: 'none',
  },
  snow: {
    kind: 'snow',
    intensity: 0.7,
    skyTintHex: 0xcbd5e1,
    lightMultiplier: 0.9,
    fogNear: 13,
    fogFar: 35,
    particleKind: 'snow',
  },
  wind: {
    kind: 'wind',
    intensity: 0.5,
    skyTintHex: 0x93c5fd,
    lightMultiplier: 0.96,
    fogNear: 16,
    fogFar: 42,
    particleKind: 'none',
  },
  sandstorm: {
    kind: 'sandstorm',
    intensity: 0.8,
    skyTintHex: 0xd6b072,
    lightMultiplier: 0.84,
    fogNear: 9,
    fogFar: 28,
    particleKind: 'sand',
  },
};

export function resolvePeriodFromMinutes(worldMinutes: number): WorldTimePeriod {
  const m = ((worldMinutes % 1440) + 1440) % 1440;
  if (m >= 360 && m < 600) return 'morning';
  if (m >= 600 && m < 1020) return 'day';
  if (m >= 1020 && m < 1200) return 'evening';
  return 'night';
}

export function createWorldClock(initialMinutes = 720, timeScale = 4): WorldClockState {
  return {
    worldMinutes: ((initialMinutes % 1440) + 1440) % 1440,
    dayCount: 1,
    period: resolvePeriodFromMinutes(initialMinutes),
    paused: false,
    timeScale,
  };
}

export function advanceWorldClock(
  clock: WorldClockState,
  dtSec: number,
): { next: WorldClockState; periodChanged: boolean } {
  if (clock.paused || dtSec <= 0) {
    return { next: clock, periodChanged: false };
  }
  const raw = clock.worldMinutes + dtSec * clock.timeScale;
  const dayInc = Math.floor(raw / 1440);
  const wrapped = ((raw % 1440) + 1440) % 1440;
  const nextPeriod = resolvePeriodFromMinutes(wrapped);
  return {
    next: {
      ...clock,
      worldMinutes: wrapped,
      dayCount: clock.dayCount + dayInc,
      period: nextPeriod,
    },
    periodChanged: nextPeriod !== clock.period,
  };
}

export function resolveDeterministicWeather(
  seed: number,
  regionId: string,
  dayCount: number,
  period: WorldTimePeriod,
): WeatherKind {
  let hash = (seed ^ (dayCount * 31)) >>> 0;
  for (let i = 0; i < regionId.length; i++) {
    hash = (hash * 33 + regionId.charCodeAt(i)) >>> 0;
  }
  const roll = (hash + period.length * 7) % 10;
  if (regionId.includes('deserto')) {
    return roll < 3 ? 'sandstorm' : roll < 5 ? 'wind' : 'clear';
  }
  if (regionId.includes('nevado')) {
    return roll < 5 ? 'snow' : 'clear';
  }
  if (regionId.includes('pantano')) {
    return roll < 5 ? 'fog' : roll < 8 ? 'rain' : 'clear';
  }
  if (regionId.includes('dungeon') || regionId.includes('caverna')) {
    return 'clear';
  }
  return roll === 0 ? 'rain' : roll === 1 ? 'wind' : 'clear';
}

export function applyWeatherOverride(
  state: WorldWeatherState,
  overrideWeather: WeatherKind,
  durationSec: number,
): WorldWeatherState {
  return {
    ...state,
    activeWeather: overrideWeather,
    overrideRemainingSec: Math.max(0.5, durationSec),
  };
}

export function stepWeatherState(state: WorldWeatherState, dtSec: number): WorldWeatherState {
  if (state.overrideRemainingSec <= 0) return state;
  const nextRem = Math.max(0, state.overrideRemainingSec - dtSec);
  if (nextRem <= 0) {
    return {
      ...state,
      activeWeather: state.naturalWeather,
      overrideRemainingSec: 0,
    };
  }
  return {
    ...state,
    overrideRemainingSec: nextRem,
  };
}

export function sampleAtmosphere3D(
  clock: WorldClockState,
  weather: WeatherKind,
  isInteriorOrDungeon: boolean,
): {
  readonly skyColorHex: number;
  readonly dirLightIntensity: number;
  readonly hemiIntensity: number;
  readonly fogNear: number;
  readonly fogFar: number;
} {
  if (isInteriorOrDungeon) {
    return {
      skyColorHex: 0x0f172a,
      dirLightIntensity: 0.9,
      hemiIntensity: 0.65,
      fogNear: 12,
      fogFar: 32,
    };
  }
  const profile = WEATHER_PROFILES[weather];
  const periodMult =
    clock.period === 'night'
      ? 0.52
      : clock.period === 'evening'
        ? 0.78
        : clock.period === 'morning'
          ? 0.9
          : 1.0;
  const skyColorHex =
    clock.period === 'night'
      ? 0x1e293b
      : clock.period === 'evening'
        ? 0xf59e0b
        : profile.skyTintHex;
  return {
    skyColorHex,
    dirLightIntensity: 1.35 * profile.lightMultiplier * periodMult,
    hemiIntensity: 0.85 * (0.7 + 0.3 * periodMult),
    fogNear: profile.fogNear,
    fogFar: profile.fogFar,
  };
}
