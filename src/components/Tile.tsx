import React from 'react';
import { motion } from 'motion/react';
import { TileData, TileType } from '../types/puzzle';

interface TileProps {
  data: TileData;
  onClick: () => void;
}

export const Tile: React.FC<TileProps> = ({ data, onClick }) => {
  const { type, rotation, isPowered, isLocked } = data;

  const isInteractive = type !== TileType.EMPTY && type !== TileType.CROSS && !isLocked;

  const getTileContent = () => {
    const strokeColor = isPowered ? '#34d399' : '#57534e'; // emerald-400 : stone-600
    const strokeWidth = 12;
    const center = 50;

    switch (type) {
      case TileType.SOURCE:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            <circle cx={center} cy={center} r={24} fill="#10b981" /> {/* emerald-500 */}
            <line x1={center} y1={center} x2={center} y2="0" stroke="#10b981" strokeWidth={strokeWidth} strokeLinecap="round" />
          </svg>
        );
      case TileType.SINK:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
            <circle cx={center} cy={center} r={20} fill={isPowered ? '#34d399' : 'transparent'} stroke={strokeColor} strokeWidth={strokeWidth} />
            <line x1={center} y1={center - (isPowered ? 0 : 20)} x2={center} y2="0" stroke={strokeColor} strokeWidth={strokeWidth} strokeLinecap="round" />
          </svg>
        );
      case TileType.STRAIGHT:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
            <line x1={center} y1="0" x2={center} y2="100" stroke={strokeColor} strokeWidth={strokeWidth} />
          </svg>
        );
      case TileType.CORNER:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
            <path d={`M 50 0 L 50 50 L 100 50`} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
          </svg>
        );
      case TileType.T_JUNCTION:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
            <path d={`M 0 50 L 100 50 M 50 50 L 50 0`} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
          </svg>
        );
      case TileType.CROSS:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
            <line x1={center} y1="0" x2={center} y2="100" stroke={strokeColor} strokeWidth={strokeWidth} />
            <line x1="0" y1={center} x2="100" y2={center} stroke={strokeColor} strokeWidth={strokeWidth} />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      className={`relative w-full aspect-square rounded-xl flex items-center justify-center 
        ${type !== TileType.EMPTY ? 'bg-stone-800 shadow-inner border border-stone-700/50' : ''}
        ${isInteractive ? 'cursor-pointer hover:bg-stone-700' : ''}
      `}
      onClick={() => isInteractive && onClick()}
      whileHover={isInteractive ? { scale: 1.05 } : {}}
      whileTap={isInteractive ? { scale: 0.95 } : {}}
    >
      <motion.div
        className="w-full h-full flex items-center justify-center"
        animate={{ rotate: rotation * 90 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        {getTileContent()}
      </motion.div>
      {isLocked && type !== TileType.EMPTY && (
        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
          <svg viewBox="0 0 24 24" className="w-1/3 h-1/3 text-stone-300" fill="currentColor">
             <path d="M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6-9V6a6 6 0 1 0-12 0v2h-1v14h14V8h-1zm-6-5a4 4 0 0 1 4 4v2H8V6a4 4 0 0 1 4-4z"/>
          </svg>
        </div>
      )}
    </motion.div>
  );
};
