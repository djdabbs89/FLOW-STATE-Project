import { Direction } from '../core/Direction';

export enum TileType {
  EMPTY = 0,
  SOURCE = 1, // Starting point of power
  SINK = 2,   // Ending point that needs power
  STRAIGHT = 3,
  CORNER = 4,
  T_JUNCTION = 5,
  CROSS = 6,
}

export interface TileData {
  x: number;
  y: number;
  type: TileType;
  rotation: number; // 0, 1, 2, 3 (Multiplied by 90 degrees)
  isPowered: boolean;
  isLocked: boolean;
  targetRotation: number; // The known valid rotation for hints/solving
  isPartOfPath: boolean;
}

export interface BoardData {
  width: number;
  height: number;
  tiles: TileData[][];
  isSolved: boolean;
}
