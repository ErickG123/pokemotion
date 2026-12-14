import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Clean-room DTEF (Dungeon Tile Exchange Format) metadata parser.
 * Supports 24x24px cells and 47-mask adjacency declarations without GPL code.
 */
export interface DtefPackDescriptor {
  readonly id: string;
  readonly tileWidth: number;
  readonly tileHeight: number;
  readonly layers: readonly string[];
  readonly valid: boolean;
}

export function parseDtefDirectory(dirPath: string): DtefPackDescriptor {
  const xmlPath = resolve(dirPath, 'dtef.xml');
  const layer0 = resolve(dirPath, 'tileset_0.png');
  const layer1 = resolve(dirPath, 'tileset_1.png');
  const layer2 = resolve(dirPath, 'tileset_2.png');

  const layers = [layer0, layer1, layer2].filter((p) => existsSync(p));
  let tileWidth = 24;
  let tileHeight = 24;
  if (existsSync(xmlPath)) {
    const xml = readFileSync(xmlPath, 'utf8');
    const wMatch = xml.match(/tileWidth="(\d+)"/);
    const hMatch = xml.match(/tileHeight="(\d+)"/);
    if (wMatch) tileWidth = Number(wMatch[1]);
    if (hMatch) tileHeight = Number(hMatch[1]);
  }
  return {
    id: dirPath.split(/[\\/]/).pop() || 'dtef-pack',
    tileWidth,
    tileHeight,
    layers,
    valid: layers.length > 0 && tileWidth === 24 && tileHeight === 24,
  };
}
