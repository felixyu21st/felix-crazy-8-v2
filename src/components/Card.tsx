import React from 'react';
import { motion } from 'motion/react';
import { Card as CardType, Suit } from '../types';
import { getSuitSymbol, getSuitColor } from '../constants';
import { cn } from '../utils';

interface CardProps {
  card: CardType;
  isFaceUp?: boolean;
  onClick?: () => void;
  isPlayable?: boolean;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ 
  card, 
  isFaceUp = true, 
  onClick, 
  isPlayable = false,
  className
}) => {
  const suitSymbol = card?.suit ? getSuitSymbol(card.suit) : '';
  const suitColor = card?.suit ? getSuitColor(card.suit) : 'text-slate-400';

  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={isPlayable ? { y: -20, scale: 1.05 } : {}}
      onClick={isPlayable ? onClick : undefined}
      className={cn(
        "relative w-24 h-36 sm:w-32 sm:h-48 rounded-xl border-2 transition-all duration-200 cursor-default",
        isFaceUp ? "bg-white border-slate-200" : "bg-indigo-800 border-indigo-400",
        isPlayable && "cursor-pointer ring-4 ring-yellow-400 ring-offset-2 ring-offset-emerald-900",
        className
      )}
    >
      {isFaceUp && card ? (
        <div className="w-full h-full p-2 flex flex-col justify-between select-none">
          <div className={cn("flex flex-col items-start leading-none", suitColor)}>
            <span className="text-xl sm:text-2xl font-bold">{card.rank}</span>
            <span className="text-lg sm:text-xl">{suitSymbol}</span>
          </div>
          
          <div className={cn("absolute inset-0 flex items-center justify-center text-4xl sm:text-6xl opacity-20", suitColor)}>
            {suitSymbol}
          </div>

          <div className={cn("flex flex-col items-end leading-none rotate-180", suitColor)}>
            <span className="text-xl sm:text-2xl font-bold">{card.rank}</span>
            <span className="text-lg sm:text-xl">{suitSymbol}</span>
          </div>
        </div>
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-4/5 h-4/5 border-2 border-indigo-300/30 rounded-lg flex items-center justify-center">
             <div className="text-indigo-300/20 text-4xl font-serif italic">Felix</div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
