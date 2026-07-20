export enum Direction {
  UP = 0,
  RIGHT = 1,
  DOWN = 2,
  LEFT = 3,
}

// Utility to get opposite direction
export const getOppositeDirection = (dir: Direction): Direction => {
  return (dir + 2) % 4;
};
