import React from 'react';
import { BoardData } from '../types/puzzle';
import { Tile } from './Tile';

interface BoardProps {
  boardData: BoardData | null;
  onTileClick: (x: number, y: number) => void;
}

export const Board: React.FC<BoardProps> = ({ boardData, onTileClick }) => {
  if (!boardData) {
    return (
      <div className="w-full aspect-square bg-stone-800/50 rounded-2xl flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-stone-600 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-stone-400 font-medium tracking-widest text-sm uppercase">Loading Area</p>
        </div>
      </div>
    );
  }

  const { width, height, tiles } = boardData;

  return (
    <div 
      className="w-full aspect-square bg-stone-800/30 rounded-2xl p-2 gap-1.5 flex flex-col shadow-inner"
    >
      {tiles.map((row, y) => (
        <div key={y} className="flex-1 flex gap-1.5 w-full">
          {row.map((tile, x) => (
            <div key={`${x}-${y}`} className="flex-1">
              <Tile data={tile} onClick={() => onTileClick(x, y)} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
