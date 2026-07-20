import { BoardData, TileData, TileType } from '../types/puzzle';
import { Direction, getOppositeDirection } from '../core/Direction';
import { getTileConnections, tileConnectsTo } from '../core/TileConnections';

export class PuzzleSolver {
  /**
   * Fast, stateless check to see if a grid of tiles is solved.
   * Useful for verifying generated boards without triggering React state updates.
   */
  public static isSolved(tiles: TileData[][]): boolean {
    const height = tiles.length;
    const width = tiles[0].length;
    
    // Deep copy powered state for simulation
    const powerGrid: boolean[][] = Array(height).fill(false).map(() => Array(width).fill(false));
    const queue: {x: number, y: number}[] = [];
    
    let hasSinks = false;
    
    // Find sources and sinks
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (tiles[y][x].type === TileType.SOURCE) {
          powerGrid[y][x] = true;
          queue.push({x, y});
        }
        if (tiles[y][x].type === TileType.SINK) {
          hasSinks = true;
        }
      }
    }
    
    if (!hasSinks) return false;

    // Flood fill
    while (queue.length > 0) {
      const {x, y} = queue.shift()!;
      const current = tiles[y][x];
      const connections = getTileConnections(current.type, current.rotation);

      for (const dir of connections) {
        let nx = x, ny = y;
        if (dir === Direction.UP) ny--;
        if (dir === Direction.RIGHT) nx++;
        if (dir === Direction.DOWN) ny++;
        if (dir === Direction.LEFT) nx--;

        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          if (!powerGrid[ny][nx]) {
            const neighbor = tiles[ny][nx];
            const oppositeDir = getOppositeDirection(dir);
            if (tileConnectsTo(neighbor.type, neighbor.rotation, oppositeDir)) {
              powerGrid[ny][nx] = true;
              queue.push({x: nx, y: ny});
            }
          }
        }
      }
    }

    // Verify all sinks are powered
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (tiles[y][x].type === TileType.SINK && !powerGrid[y][x]) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Calculates the minimum number of rotations required to solve the board
   * based on the known target rotations.
   */
  public static calculateMinimumMoves(board: BoardData): number {
    let moves = 0;
    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const tile = board.tiles[y][x];
        if (tile.isPartOfPath && tile.type !== TileType.EMPTY && tile.type !== TileType.CROSS && !tile.isLocked) {
          // Calculate shortest rotation distance (mod 4)
          let diff = (tile.targetRotation - tile.rotation) % 4;
          if (diff < 0) diff += 4;
          
          // Since our interactions are only one-way rotation (+90deg),
          // the number of required moves is exactly diff.
          moves += diff;
        }
      }
    }
    return moves;
  }
}
