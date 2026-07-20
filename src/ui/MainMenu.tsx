import React, { useState } from 'react';
import { Play, Settings, Trophy, Star, ChevronLeft, ChevronRight, Zap, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, Difficulty } from '../types/game';
import { usePlayerManager, getXPForLevel } from '../managers/usePlayerManager';

interface MainMenuProps {
  setGameState: (state: GameState) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  playerManager: ReturnType<typeof usePlayerManager>;
}

const DifficultyLabels: Record<Difficulty, string> = {
  [Difficulty.BEGINNER]: 'Beginner',
  [Difficulty.EASY]: 'Easy',
  [Difficulty.MEDIUM]: 'Medium',
  [Difficulty.HARD]: 'Hard',
  [Difficulty.EXPERT]: 'Expert',
};

export const MainMenu: React.FC<MainMenuProps> = ({ setGameState, setDifficulty, playerManager }) => {
  const [currentDiff, setCurrentDiff] = useState<Difficulty>(Difficulty.BEGINNER);
  const { stats } = playerManager;

  const handleStart = () => {
    setDifficulty(currentDiff);
    setGameState(GameState.PLAYING);
  };

  const nextDiff = () => {
    setCurrentDiff((prev) => (prev < Difficulty.EXPERT ? prev + 1 : prev));
  };

  const prevDiff = () => {
    setCurrentDiff((prev) => (prev > Difficulty.BEGINNER ? prev - 1 : prev));
  };

  const xpRequired = getXPForLevel(stats.level);
  const progressPercent = Math.min(100, Math.max(0, (stats.xp / xpRequired) * 100));

  return (
    <div className="flex flex-col items-center justify-between w-full h-full bg-stone-900 text-stone-100 p-6">
      
      {/* Top Bar - Player Stats */}
      <div className="w-full flex items-center justify-between mt-4 mb-4 z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-stone-800 rounded-full flex items-center justify-center border-2 border-emerald-500 shadow-md">
            <span className="font-black text-lg text-emerald-400">{stats.level}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Level {stats.level}</span>
            <div className="w-24 h-2 bg-stone-800 rounded-full mt-1 overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                className="h-full bg-emerald-500"
              />
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-stone-800 px-3 py-1.5 rounded-full border border-stone-700/50">
          <Coins size={16} className="text-amber-400" />
          <span className="font-bold text-sm text-stone-200">{stats.coins}</span>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-4 mt-auto"
      >
        <h1 className="text-5xl font-black tracking-tight text-stone-100 mb-2 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">
          FLOW STATE
        </h1>
        <p className="text-emerald-500 font-bold tracking-widest text-sm uppercase">Logic Connection</p>
      </motion.div>

      <div className="w-full max-w-sm space-y-4 mb-12 mt-auto">
        <div className="bg-stone-800 p-4 rounded-2xl flex items-center justify-between mb-4 shadow-inner border border-stone-700/50">
          <button 
            onClick={prevDiff}
            disabled={currentDiff === Difficulty.BEGINNER}
            className="p-2 text-stone-400 hover:text-stone-200 disabled:opacity-30 transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          
          <div className="text-center flex-1">
             <p className="text-xs text-stone-500 font-bold uppercase tracking-widest mb-1">Difficulty</p>
             <p className="text-lg font-bold text-emerald-400">{DifficultyLabels[currentDiff]}</p>
          </div>

          <button 
            onClick={nextDiff}
            disabled={currentDiff === Difficulty.EXPERT}
            className="p-2 text-stone-400 hover:text-stone-200 disabled:opacity-30 transition-colors"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleStart}
          className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-lg shadow-lg shadow-emerald-900/50 flex items-center justify-center gap-3 transition-colors"
        >
          <Play fill="currentColor" size={24} />
          START PUZZLE
        </motion.button>

        <div className="grid grid-cols-2 gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="py-4 px-6 bg-stone-800 hover:bg-stone-700 rounded-2xl font-semibold text-stone-300 flex flex-col items-center justify-center gap-2 transition-colors border border-stone-700/50 shadow-sm"
          >
            <Trophy size={24} className="text-amber-400" />
            <span className="text-sm tracking-wide">Daily</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="py-4 px-6 bg-stone-800 hover:bg-stone-700 rounded-2xl font-semibold text-stone-300 flex flex-col items-center justify-center gap-2 transition-colors border border-stone-700/50 shadow-sm"
          >
            <Star size={24} className="text-rose-400" />
            <span className="text-sm tracking-wide">Challenges</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};;
