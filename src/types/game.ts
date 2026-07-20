export enum GameState {
  MENU,
  PLAYING,
  PAUSED,
  VICTORY,
}

export enum Difficulty {
  BEGINNER,
  EASY,
  MEDIUM,
  HARD,
  EXPERT,
}

export interface PlayerStats {
  level: number;
  xp: number;
  coins: number;
  stars: number;
  puzzlesCompleted: number;
}
