export interface MenuActorConfig {
  readonly speciesId: number;
  readonly pmdId: string;
  readonly baseX: number;
  readonly baseZ: number;
  readonly orbitRadius: number;
  readonly speed: number;
  readonly phase: number;
}

export const DEFAULT_MENU_ACTORS: readonly MenuActorConfig[] = [
  { speciesId: 1, pmdId: '0001', baseX: 9.8, baseZ: 9.8, orbitRadius: 0.75, speed: 0.42, phase: 0 },
  {
    speciesId: 4,
    pmdId: '0004',
    baseX: 11.4,
    baseZ: 9.1,
    orbitRadius: 0.55,
    speed: 0.35,
    phase: 1.8,
  },
  {
    speciesId: 7,
    pmdId: '0007',
    baseX: 8.8,
    baseZ: 8.7,
    orbitRadius: 0.65,
    speed: 0.38,
    phase: 3.4,
  },
  { speciesId: 25, pmdId: '0025', baseX: 10.6, baseZ: 10.7, orbitRadius: 0, speed: 0, phase: 0.5 },
];
