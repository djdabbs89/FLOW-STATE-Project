import { TileType } from '../types/puzzle';
import { Direction } from './Direction';

/**
 * Defines which base directions each tile connects to when at rotation 0.
 * A rotation of 1 shifts these directions clockwise by 1 (UP -> RIGHT, etc.)
 */
export const BaseConnections: Record<TileType, Direction[]> = {
  [TileType.EMPTY]: [],
  [TileType.SOURCE]: [Direction.UP],
  [TileType.SINK]: [Direction.UP],
  [TileType.STRAIGHT]: [Direction.UP, Direction.DOWN],
  [TileType.CORNER]: [Direction.UP, Direction.RIGHT],
  [TileType.T_JUNCTION]: [Direction.LEFT, Direction.UP, Direction.RIGHT],
  [TileType.CROSS]: [Direction.UP, Direction.RIGHT, Direction.DOWN, Direction.LEFT],
};

/**
 * Gets the active connections for a tile given its type and current rotation.
 */
export const getTileConnections = (type: TileType, rotation: number): Direction[] => {
  const base = BaseConnections[type];
  if (!base) return [];
  
  // Rotate each connection point
  return base.map(dir => (dir + rotation) % 4 as Direction);
};

/**
 * Checks if a tile at a specific rotation connects to a specific direction.
 */
export const tileConnectsTo = (type: TileType, rotation: number, direction: Direction): boolean => {
  const connections = getTileConnections(type, rotation);
  return connections.includes(direction);
};
