import { BoardData, TileData, TileType } from '../types/puzzle';
import { Direction, getOppositeDirection } from './Direction';
import { getTileConnections, tileConnectsTo } from './TileConnections';

export class PuzzleBoard {
  private board: BoardData;
  private onBoardStateChanged?: (board: BoardData) => void;

  constructor(width: number, height: number) {
    this.board = {
      width,
      height,
      tiles: this.createEmptyGrid(width, height),
      isSolved: false,
    };
  }

  public setOnBoardStateChanged(callback: (board: BoardData) => void) {
    this.onBoardStateChanged = callback;
  }

  public getBoardData(): BoardData {
    return this.board;
  }

  public setTile(x: number, y: number, type: TileType, rotation: number = 0, isLocked: boolean = false, isPartOfPath: boolean = false) {
    if (!this.isValidCoordinate(x, y)) return;
    this.board.tiles[y][x] = {
      x,
      y,
      type,
      rotation,
      isPowered: false,
      isLocked,
      targetRotation: rotation,
      isPartOfPath,
    };
    this.evaluatePower();
  }

  public scrambleTile(x: number, y: number, rotation: number) {
    if (!this.isValidCoordinate(x, y)) return;
    const tile = this.board.tiles[y][x];
    if (tile.isLocked || tile.type === TileType.EMPTY || tile.type === TileType.CROSS) return;
    tile.rotation = rotation;
    this.evaluatePower();
  }

  public rotateTile(x: number, y: number) {
    if (!this.isValidCoordinate(x, y)) return;
    
    const tile = this.board.tiles[y][x];
    if (tile.isLocked || tile.type === TileType.EMPTY || tile.type === TileType.CROSS) return;
    
    tile.rotation = (tile.rotation + 1) % 4;
    this.evaluatePower();
  }

  private isValidCoordinate(x: number, y: number): boolean {
    return x >= 0 && x < this.board.width && y >= 0 && y < this.board.height;
  }

  private createEmptyGrid(width: number, height: number): TileData[][] {
    const grid: TileData[][] = [];
    for (let y = 0; y < height; y++) {
      const row: TileData[] = [];
      for (let x = 0; x < width; x++) {
        row.push({ x, y, type: TileType.EMPTY, rotation: 0, isPowered: false, isLocked: false, targetRotation: 0, isPartOfPath: false });
      }
      grid.push(row);
    }
    return grid;
  }

  /**
   * Recalculates the power flow from all SOURCE tiles.
   * Updates isPowered for all tiles and checks if all SINK tiles are powered.
   */
  public evaluatePower() {
    // Reset all power
    for (let y = 0; y < this.board.height; y++) {
      for (let x = 0; x < this.board.width; x++) {
        this.board.tiles[y][x].isPowered = false;
      }
    }

    const queue: TileData[] = [];
    
    // Find sources
    for (let y = 0; y < this.board.height; y++) {
      for (let x = 0; x < this.board.width; x++) {
        if (this.board.tiles[y][x].type === TileType.SOURCE) {
          this.board.tiles[y][x].isPowered = true;
          queue.push(this.board.tiles[y][x]);
        }
      }
    }

    // Flood fill power
    while (queue.length > 0) {
      const current = queue.shift()!;
      const connections = getTileConnections(current.type, current.rotation);

      for (const dir of connections) {
        const neighbor = this.getNeighbor(current.x, current.y, dir);
        if (neighbor && !neighbor.isPowered) {
          // Check if neighbor connects back
          const oppositeDir = getOppositeDirection(dir);
          if (tileConnectsTo(neighbor.type, neighbor.rotation, oppositeDir)) {
            neighbor.isPowered = true;
            queue.push(neighbor);
          }
        }
      }
    }

    this.checkWinCondition();
    this.notifyStateChanged();
  }

  private getNeighbor(x: number, y: number, dir: Direction): TileData | null {
    let nx = x;
    let ny = y;
    
    switch (dir) {
      case Direction.UP: ny -= 1; break;
      case Direction.RIGHT: nx += 1; break;
      case Direction.DOWN: ny += 1; break;
      case Direction.LEFT: nx -= 1; break;
    }

    if (this.isValidCoordinate(nx, ny)) {
      return this.board.tiles[ny][nx];
    }
    return null;
  }

  private checkWinCondition() {
    let hasSinks = false;
    let allSinksPowered = true;

    for (let y = 0; y < this.board.height; y++) {
      for (let x = 0; x < this.board.width; x++) {
        const tile = this.board.tiles[y][x];
        if (tile.type === TileType.SINK) {
          hasSinks = true;
          if (!tile.isPowered) {
            allSinksPowered = false;
          }
        }
      }
    }

    this.board.isSolved = hasSinks && allSinksPowered;
  }

  private notifyStateChanged() {
    if (this.onBoardStateChanged) {
      // Create a deep copy to trigger React state updates if used
      const boardCopy = { ...this.board, tiles: this.board.tiles.map(row => [...row.map(t => ({...t}))]) };
      this.onBoardStateChanged(boardCopy);
    }
  }
}
