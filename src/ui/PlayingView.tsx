import React, { useEffect, useState } from 'react';
import { GameState, Difficulty } from '../types/game';
import { ArrowLeft, RotateCcw, Zap, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Board } from '../components/Board';
import { useGameManager } from '../managers/useGameManager';
import { usePlayerManager } from '../managers/usePlayerManager';

interface PlayingViewProps {
  setGameState: (state: GameState) => void;
  difficulty: Difficulty;
  playerManager: ReturnType<typeof usePlayerManager>;
}

const DifficultyLabels: Record<Difficulty, string> = {
  [Difficulty.BEGINNER]: 'Beginner',
  [Difficulty.EASY]: 'Easy',
  [Difficulty.MEDIUM]: 'Medium',
  [Difficulty.HARD]: 'Hard',
  [Difficulty.EXPERT]: 'Expert',
};

export const PlayingView: React.FC<PlayingViewProps> = ({ setGameState, difficulty, playerManager }) => {
  const { boardData, generateBoard, handleTileClick } = useGameManager();
  const [hasGrantedReward, setHasGrantedReward] = useState(false);
  
  useEffect(() => {
    generateBoard(difficulty);
    setHasGrantedReward(false);
  }, [generateBoard, difficulty]);

  useEffect(() => {
    if (boardData?.isSolved && !hasGrantedReward) {
      setHasGrantedReward(true);
      const rewards = playerManager.getDifficultyRewards(difficulty);
      playerManager.addXP(rewards.xp);
      playerManager.addCoins(rewards.coins);
      playerManager.incrementPuzzlesCompleted();
    }
  }, [boardData?.isSolved, hasGrantedReward, difficulty, playerManager]);

  const rewards = playerManager.getDifficultyRewards(difficulty);

  const handleNextPuzzle = () => {
    generateBoard(difficulty);
    setHasGrantedReward(false);
  };

  return (
    <div className="flex flex-col items-center w-full h-full bg-stone-900 text-stone-100 p-6 relative">
      
      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-8 z-10 mt-4">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setGameState(GameState.MENU)}
          className="p-3 bg-stone-800 rounded-full text-stone-400 hover:text-stone-200 shadow-sm border border-stone-700/50"
        >
          <ArrowLeft size={24} />
        </motion.button>

        <div className="text-center">
          <h2 className="text-lg font-bold text-stone-200 tracking-wide">Puzzle {playerManager.stats.puzzlesCompleted + (boardData?.isSolved ? 0 : 1)}</h2>
          <p className="text-sm text-emerald-500 font-bold uppercase tracking-widest">{DifficultyLabels[difficulty]}</p>
        </div>

        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
             generateBoard(difficulty);
             setHasGrantedReward(false);
          }}
          className="p-3 bg-stone-800 rounded-full text-stone-400 hover:text-stone-200 shadow-sm border border-stone-700/50"
        >
          <RotateCcw size={24} />
        </motion.button>
      </div>

      {/* Board Area */}
      <div className="flex-1 w-full max-w-md flex flex-col items-center justify-center z-10 pb-12">
        <Board boardData={boardData} onTileClick={handleTileClick} />
      </div>

      {/* Victory Overlay */}
      <AnimatePresence>
        {boardData?.isSolved && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 bg-stone-900/90 backdrop-blur-md z-20 flex flex-col items-center justify-center p-6"
          >
            <div className="bg-stone-800 p-8 rounded-3xl shadow-2xl flex flex-col items-center border border-stone-700 w-full max-w-sm">
              <h2 className="text-4xl font-black text-emerald-400 mb-2 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]">SOLVED</h2>
              <p className="text-stone-400 mb-8 font-medium text-center">Connection established successfully.</p>
              
              <div className="flex items-center gap-6 mb-8 w-full justify-center">
                 <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-emerald-900/30 rounded-full flex items-center justify-center mb-2 border border-emerald-500/50">
                       <Zap size={24} className="text-emerald-400" />
                    </div>
                    <span className="text-emerald-400 font-bold">+{rewards.xp} XP</span>
                 </div>
                 
                 <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-amber-900/30 rounded-full flex items-center justify-center mb-2 border border-amber-500/50">
                       <Coins size={24} className="text-amber-400" />
                    </div>
                    <span className="text-amber-400 font-bold">+{rewards.coins} Coins</span>
                 </div>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNextPuzzle}
                  className="w-full py-4 px-8 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-emerald-900/50 transition-colors"
                >
                  NEXT PUZZLE
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setGameState(GameState.MENU)}
                  className="w-full py-3 px-8 bg-transparent hover:bg-stone-700 text-stone-300 rounded-xl font-bold text-sm transition-colors"
                >
                  RETURN TO MENU
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
    </div>
  );
};
