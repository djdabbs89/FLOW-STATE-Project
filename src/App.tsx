/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GameState, Difficulty } from './types/game';
import { MainMenu } from './ui/MainMenu';
import { PlayingView } from './ui/PlayingView';
import { usePlayerManager } from './managers/usePlayerManager';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);
  const playerManager = usePlayerManager();

  if (!playerManager.isLoaded) {
    return <div className="w-full h-screen bg-stone-950 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="w-full h-screen bg-stone-950 overflow-hidden font-sans select-none touch-none">
      <div className="w-full h-full max-w-lg mx-auto bg-stone-900 shadow-2xl relative overflow-hidden">
        {gameState === GameState.MENU && <MainMenu setGameState={setGameState} setDifficulty={setDifficulty} playerManager={playerManager} />}
        {gameState === GameState.PLAYING && <PlayingView setGameState={setGameState} difficulty={difficulty} playerManager={playerManager} />}
      </div>
    </div>
  );
}
