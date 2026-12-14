import { describe, expect, it } from 'vitest';
import { REGION_CATALOG, validateWorldMap } from '../index';
import {
  BIOME_PROFILES_V3,
  SURFACE_PROPERTIES_V3,
  deriveSubsystemSeed,
  generateDungeonV3,
  generateWorldV3,
  sampleTerrainV3,
} from './index';

describe('WORLD-03 World Engine V3 (Procedural, Biomes, Terrain & Dungeons)', () => {
  it('validates 100 seeds across Golden Worlds (Floresta Verdejante & Vale Nevado) with 100% connectivity and determinism', () => {
    for (let seed = 1001; seed <= 1100; seed++) {
      const forest = generateWorldV3('floresta-verdejante', seed);
      const snow = generateWorldV3('vale-nevado', seed);
      expect(forest.validation.valid).toBe(true);
      expect(snow.validation.valid).toBe(true);
      expect(validateWorldMap(forest.map).valid).toBe(true);
      expect(validateWorldMap(snow.map).valid).toBe(true);
    }

    // Strict determinism check
    const fA = generateWorldV3('floresta-verdejante', 2002);
    const fB = generateWorldV3('floresta-verdejante', 2002);
    expect(fA.map.spawn).toEqual(fB.map.spawn);
    expect(fA.map.tiles).toEqual(fB.map.tiles);
    expect(fA.scatterProps).toEqual(fB.scatterProps);
  });

  it('produces structurally distinct topologies across biomes (not recolored copies)', () => {
    const forest = generateWorldV3('floresta-verdejante', 2002);
    const snow = generateWorldV3('vale-nevado', 2002);
    const desert = generateWorldV3('deserto-dourado', 2002);
    const volcano = generateWorldV3('cratera-vulcanica', 2002);
    const village = generateWorldV3('vila-inicial', 2002);

    expect(forest.definition.worldType).toBe('overworld');
    expect(village.definition.worldType).toBe('hub');
    expect(forest.hydrology[0]?.kind).toBe('river');
    expect(snow.hydrology[0]?.kind).toBe('frozen_lake');
    expect(desert.hydrology[0]?.kind).toBe('oasis');
    expect(forest.biome.encounterHabitats).not.toEqual(snow.biome.encounterHabitats);
    expect(volcano.biome.lighting.skyColorHex).not.toBe(snow.biome.lighting.skyColorHex);
    expect(SURFACE_PROPERTIES_V3.ice.friction).toBeLessThan(0.3);
    expect(SURFACE_PROPERTIES_V3.mud_swamp.speedMultiplier).toBeLessThan(0.8);
    expect(SURFACE_PROPERTIES_V3.lava.damagePerSec).toBeGreaterThan(0);
  });

  it('validates 100 seeds x 3 floors in Mystery Dungeon V3 with semantic rooms, wide corridors and vila-inicial return portal', () => {
    for (let seed = 3001; seed <= 3100; seed++) {
      for (const floor of [1, 2, 3]) {
        const d = generateDungeonV3(seed, floor);
        expect(d.validation.valid).toBe(true);
        expect(d.dungeonRooms.length).toBeGreaterThanOrEqual(6);
        expect(d.validation.repairAttempts).toBeLessThanOrEqual(5);
        if (floor === 3) {
          expect(d.map.portals[0]?.targetMapId).toBe('vila-inicial');
        }
      }
    }
  });

  it('isolates subsystem PRNG seeds and samples smooth continuous terrain across all regions', () => {
    expect(deriveSubsystemSeed(2002, 'topology')).not.toBe(deriveSubsystemSeed(2002, 'vegetation'));
    for (const meta of REGION_CATALOG) {
      const world = generateWorldV3(meta.id, 2002);
      expect(world.validation.valid).toBe(true);
      const s = sampleTerrainV3(
        world.map,
        world.map.spawn.x + 0.5,
        world.map.spawn.y + 0.5,
        2002,
        world.biome.id,
        world.biome.elevationScale,
      );
      expect(Number.isFinite(s.height)).toBe(true);
      expect(s.walkable).toBe(true);
    }
    expect(Object.keys(BIOME_PROFILES_V3).length).toBeGreaterThanOrEqual(10);
  });
});
