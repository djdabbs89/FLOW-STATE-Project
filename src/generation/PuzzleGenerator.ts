import { Difficulty } from '../types/game';
import { BoardData, TileType } from '../types/puzzle';
import { PuzzleBoard } from '../core/PuzzleBoard';
import { Direction } from '../core/Direction';
import { PuzzleSolver } from './PuzzleSolver';

export interface GenerationConfig {
  width: number;
  height: number;
  minPathLength: number;
  noiseDensity: number; // 0 to 1
  lockedTileChance: number; // 0 to 1 chance to lock a tile
  minMoves: number; // minimum required moves to solve
}

export const DifficultyConfigs: Record<Difficulty, GenerationConfig> = {
  [Difficulty.BEGINNER]: { width: 4, height: 4, minPathLength: 5, noiseDensity: 0.3, lockedTileChance: 0.0, minMoves: 3 },
  [Difficulty.EASY]: { width: 5, height: 5, minPathLength: 8, noiseDensity: 0.5, lockedTileChance: 0.05, minMoves: 8 },
  [Difficulty.MEDIUM]: { width: 6, height: 6, minPathLength: 12, noiseDensity: 0.7, lockedTileChance: 0.1, minMoves: 15 },
  [Difficulty.HARD]: { width: 7, height: 7, minPathLength: 18, noiseDensity: 0.9, lockedTileChance: 0.15, minMoves: 25 },
  [Difficulty.EXPERT]: { width: 8, height: 8, minPathLength: 25, noiseDensity: 1.0, lockedTileChance: 0.2, minMoves: 40 },
};

export class PuzzleGenerator {
  public static generate(difficulty: Difficulty): PuzzleBoard {
    const config = DifficultyConfigs[difficulty];
    let validBoardFound = false;
    let board = new PuzzleBoard(config.width, config.height);
    
    let genAttempts = 0;
    const MAX_ATTEMPTS = 50;

    while (!validBoardFound && genAttempts < MAX_ATTEMPTS) {
      board = new PuzzleBoard(config.width, config.height);
      
      let path = this.generatePath(config.width, config.height, config.minPathLength);
      
      // Ensure path is long enough
      let pathAttempts = 0;
      while(path.length < config.minPathLength && pathAttempts < 10) {
         path = this.generatePath(config.width, config.height, config.minPathLength);
         pathAttempts++;
      }

      this.applyPathToBoard(board, path);
      this.addNoise(board, config.noiseDensity);
      this.applyLocks(board, config.lockedTileChance);
      
      // At this point, the board is in its solved target state.
      // We can verify it works
      if (PuzzleSolver.isSolved(board.getBoardData().tiles)) {
         let scrambleAttempts = 0;
         while (scrambleAttempts < 10) {
           this.scramble(board);
           
           const isUnsolved = !PuzzleSolver.isSolved(board.getBoardData().tiles);
           const minMovesMet = PuzzleSolver.calculateMinimumMoves(board.getBoardData()) >= config.minMoves;
           
           if ((isUnsolved && minMovesMet) || (difficulty === Difficulty.BEGINNER && isUnsolved)) {
               validBoardFound = true;
               break;
           }
           scrambleAttempts++;
         }
      }
      
      genAttempts++;
    }
    
    // Evaluate initial power state after scramble
    board.evaluatePower();
    
    return board;
  }

  private static generatePath(width: number, height: number, minLength: number): {x: number, y: number}[] {
    const startX = Math.floor(Math.random() * width);
    const startY = Math.floor(Math.random() * height);
    
    let bestPath: {x: number, y: number}[] = [];
    let finalPath: {x: number, y: number}[] | null = null;
    const visited = new Set<string>();
    
    const dfs = (x: number, y: number, currentPath: {x: number, y: number}[]) => {
      if (finalPath) return;
      
      currentPath.push({x, y});
      visited.add(`${x},${y}`);
      
      if (currentPath.length > bestPath.length) {
        bestPath = [...currentPath];
      }
      
      if (currentPath.length >= minLength) {
        finalPath = [...currentPath];
        return;
      }
      
      const dirs = [Direction.UP, Direction.RIGHT, Direction.DOWN, Direction.LEFT];
      dirs.sort(() => Math.random() - 0.5);
      
      for (const dir of dirs) {
        if (finalPath) break;
        let nx = x;
        let ny = y;
        if (dir === Direction.UP) ny--;
        if (dir === Direction.RIGHT) nx++;
        if (dir === Direction.DOWN) ny++;
        if (dir === Direction.LEFT) nx--;
        
        if (nx >= 0 && nx < width && ny >= 0 && ny < height && !visited.has(`${nx},${ny}`)) {
          dfs(nx, ny, currentPath);
        }
      }
      
      if (!finalPath) {
        currentPath.pop();
        visited.delete(`${x},${y}`);
      }
    };
    
    dfs(startX, startY, []);
    return finalPath || bestPath;
  }

  private static applyPathToBoard(board: PuzzleBoard, path: {x: number, y: number}[]) {
    for (let i = 0; i < path.length; i++) {
      const current = path[i];
      
      if (i === 0) {
        // Source
        const next = path[i+1];
        const exitDir = this.getDirectionTo(current, next);
        const rotation = exitDir;
        board.setTile(current.x, current.y, TileType.SOURCE, rotation, true, true);
      } else if (i === path.length - 1) {
        // Sink
        const prev = path[i-1];
        const entryDir = this.getDirectionTo(current, prev);
        const rotation = entryDir;
        board.setTile(current.x, current.y, TileType.SINK, rotation, true, true);
      } else {
        // Path tile
        const prev = path[i-1];
        const next = path[i+1];
        const dir1 = this.getDirectionTo(current, prev);
        const dir2 = this.getDirectionTo(current, next);
        
        const isStraight = Math.abs(dir1 - dir2) === 2;
        
        if (isStraight) {
           const rotation = (dir1 === Direction.UP || dir1 === Direction.DOWN) ? 0 : 1;
           board.setTile(current.x, current.y, TileType.STRAIGHT, rotation, false, true);
        } else {
           // Corner
           let rotation = 0;
           if ((dir1 === Direction.UP && dir2 === Direction.RIGHT) || (dir2 === Direction.UP && dir1 === Direction.RIGHT)) rotation = 0;
           if ((dir1 === Direction.RIGHT && dir2 === Direction.DOWN) || (dir2 === Direction.RIGHT && dir1 === Direction.DOWN)) rotation = 1;
           if ((dir1 === Direction.DOWN && dir2 === Direction.LEFT) || (dir2 === Direction.DOWN && dir1 === Direction.LEFT)) rotation = 2;
           if ((dir1 === Direction.LEFT && dir2 === Direction.UP) || (dir2 === Direction.LEFT && dir1 === Direction.UP)) rotation = 3;
           
           board.setTile(current.x, current.y, TileType.CORNER, rotation, false, true);
        }
      }
    }
  }

  private static getDirectionTo(from: {x: number, y: number}, to: {x: number, y: number}): Direction {
    if (to.y < from.y) return Direction.UP;
    if (to.x > from.x) return Direction.RIGHT;
    if (to.y > from.y) return Direction.DOWN;
    return Direction.LEFT;
  }

  private static addNoise(board: PuzzleBoard, density: number) {
    const data = board.getBoardData();
    for (let y = 0; y < data.height; y++) {
      for (let x = 0; x < data.width; x++) {
        if (data.tiles[y][x].type === TileType.EMPTY) {
           if (Math.random() < density) {
              const types = [TileType.STRAIGHT, TileType.CORNER, TileType.T_JUNCTION, TileType.CROSS];
              const randomType = types[Math.floor(Math.random() * types.length)];
              board.setTile(x, y, randomType, 0, false);
           }
        }
      }
    }
  }

  private static applyLocks(board: PuzzleBoard, chance: number) {
    if (chance <= 0) return;
    
    const data = board.getBoardData();
    for (let y = 0; y < data.height; y++) {
      for (let x = 0; x < data.width; x++) {
        const tile = data.tiles[y][x];
        if (tile.type !== TileType.EMPTY && tile.type !== TileType.CROSS && tile.type !== TileType.SOURCE && tile.type !== TileType.SINK) {
           if (Math.random() < chance) {
              board.setTile(x, y, tile.type, tile.rotation, true, tile.isPartOfPath);
           }
        }
      }
    }
  }

  private static scramble(board: PuzzleBoard) {
    const data = board.getBoardData();
    for (let y = 0; y < data.height; y++) {
      for (let x = 0; x < data.width; x++) {
        const tile = data.tiles[y][x];
        if (!tile.isLocked && tile.type !== TileType.EMPTY && tile.type !== TileType.CROSS) {
           board.scrambleTile(x, y, Math.floor(Math.random() * 4));
        }
      }
    }
  }
}
