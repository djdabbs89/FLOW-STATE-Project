import { useState, useEffect, useCallback } from 'react';
import { PlayerStats, Difficulty } from '../types/game';

const STORAGE_KEY = 'nexus_player_stats';

const DEFAULT_STATS: PlayerStats = {
  level: 1,
  xp: 0,
  coins: 0,
  stars: 0,
  puzzlesCompleted: 0,
};

export const getXPForLevel = (level: number) => {
  return Math.floor(100 * Math.pow(1.5, level - 1));
};

export function usePlayerManager() {
  const [stats, setStats] = useState<PlayerStats>(DEFAULT_STATS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setStats({ ...DEFAULT_STATS, ...parsed });
      } catch (e) {
        console.error('Failed to parse player stats', e);
      }
    }
    setIsLoaded(true);
  }, []);

  const saveStats = useCallback((newStats: PlayerStats) => {
    setStats(newStats);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newStats));
  }, []);

  const addXP = useCallback((amount: number) => {
    setStats((prev) => {
      let currentXp = prev.xp + amount;
      let currentLevel = prev.level;
      let xpNeeded = getXPForLevel(currentLevel);

      while (currentXp >= xpNeeded) {
        currentXp -= xpNeeded;
        currentLevel++;
        xpNeeded = getXPForLevel(currentLevel);
      }

      const newStats = {
        ...prev,
        xp: currentXp,
        level: currentLevel,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newStats));
      return newStats;
    });
  }, []);

  const addCoins = useCallback((amount: number) => {
    setStats((prev) => {
      const newStats = { ...prev, coins: prev.coins + amount };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newStats));
      return newStats;
    });
  }, []);

  const incrementPuzzlesCompleted = useCallback(() => {
    setStats((prev) => {
      const newStats = { ...prev, puzzlesCompleted: prev.puzzlesCompleted + 1 };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newStats));
      return newStats;
    });
  }, []);

  const getDifficultyRewards = (difficulty: Difficulty) => {
    switch (difficulty) {
      case Difficulty.BEGINNER: return { xp: 10, coins: 5 };
      case Difficulty.EASY: return { xp: 25, coins: 15 };
      case Difficulty.MEDIUM: return { xp: 50, coins: 30 };
      case Difficulty.HARD: return { xp: 100, coins: 60 };
      case Difficulty.EXPERT: return { xp: 200, coins: 120 };
      default: return { xp: 10, coins: 5 };
    }
  };

  return {
    stats,
    isLoaded,
    addXP,
    addCoins,
    incrementPuzzlesCompleted,
    getDifficultyRewards,
  };
}
