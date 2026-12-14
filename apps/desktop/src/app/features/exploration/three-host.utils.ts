import type { ObstacleBox } from '@pokemotion/game-domain';
import type { WorldMapDefinition } from '@pokemotion/world-engine';

export const SAVE_3D_STORAGE_KEY = 'pokemotion_save_3d_exp_v1';

export function buildObstaclesFromMap(map: WorldMapDefinition): ObstacleBox[] {
  const obstacles: ObstacleBox[] = [];
  for (let gy = 0; gy < map.heightTiles; gy++) {
    for (let gx = 0; gx < map.widthTiles; gx++) {
      if (map.solidGrid[gy]?.[gx]) {
        obstacles.push({
          x: gx * map.tileSize,
          y: gy * map.tileSize,
          width: map.tileSize,
          height: map.tileSize,
        });
      }
    }
  }
  return obstacles;
}
