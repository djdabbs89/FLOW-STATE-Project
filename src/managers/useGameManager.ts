import { useState, useCallback, useRef } from 'react';
import { PuzzleBoard } from '../core/PuzzleBoard';
import { BoardData } from '../types/puzzle';
import { Difficulty } from '../types/game';
import { PuzzleGenerator, DifficultyConfigs } from '../generation/PuzzleGenerator';

export const useGameManager = () => {
  const boardRef = useRef<PuzzleBoard | null>(null);
  const [boardData, setBoardData] = useState<BoardData | null>(null);

  // Initialize an empty board
  const initBoard = useCallback((width: number, height: number) => {
    const newBoard = new PuzzleBoard(width, height);
    
    newBoard.setOnBoardStateChanged((newBoardData) => {
      setBoardData(newBoardData);
    });

    boardRef.current = newBoard;
    newBoard.evaluatePower(); 
  }, []);

  const generateBoard = useCallback((difficulty: Difficulty) => {
    const newBoard = PuzzleGenerator.generate(difficulty);
    
    newBoard.setOnBoardStateChanged((newBoardData) => {
      setBoardData(newBoardData);
    });

    boardRef.current = newBoard;
    setBoardData(newBoard.getBoardData()); // Trigger initial render
  }, []);


  // Handle tile rotation interactions
  const handleTileClick = useCallback((x: number, y: number) => {
    if (!boardRef.current || boardRef.current.getBoardData().isSolved) return;
    boardRef.current.rotateTile(x, y);
  }, []);

  // Get raw access to board for generation later
  const getBoard = useCallback(() => {
    return boardRef.current;
  }, []);

  return {
    boardData,
    initBoard,
    generateBoard,
    handleTileClick,
    getBoard
  };
};
