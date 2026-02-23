import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Suit } from '../types';
import { getSuitSymbol, getSuitColor } from '../constants';
import { cn } from '../utils';

interface SuitSelectorProps {
  onSelect: (suit: Suit) => void;
}

export const SuitSelector: React.FC<SuitSelectorProps> = ({ onSelect }) => {
  const suits = [Suit.HEARTS, Suit.DIAMONDS, Suit.CLUBS, Suit.SPADES];
  const suitNames = { [Suit.HEARTS]: '红心', [Suit.DIAMONDS]: '方块', [Suit.CLUBS]: '梅花', [Suit.SPADES]: '黑桃' };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <div className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full mx-4">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 font-serif italic">选择新花色</h2>
        <div className="grid grid-cols-2 gap-4">
          {suits.map((suit) => (
            <button
              key={suit}
              onClick={() => onSelect(suit)}
              className={cn(
                "flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group",
                getSuitColor(suit)
              )}
            >
              <span className="text-5xl mb-2 group-hover:scale-110 transition-transform">
                {getSuitSymbol(suit)}
              </span>
              <span className="text-sm font-bold uppercase tracking-wider opacity-60">
                {suitNames[suit]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
