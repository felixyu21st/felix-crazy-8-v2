import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useCrazyEights } from './hooks/useCrazyEights';
import { Card } from './components/Card';
import { SuitSelector } from './components/SuitSelector';
import { GameStatus, Suit, Rank } from './types';
import { getSuitSymbol, getSuitColor } from './constants';
import { cn } from './utils';
import { Trophy, RotateCcw, Info, ChevronUp, Play, X } from 'lucide-react';

export default function App() {
  const {
    playerHand,
    aiHand,
    discardPile,
    currentSuit,
    gameStatus,
    turn,
    message,
    deck,
    startNewGame,
    playCard,
    drawCard,
    selectSuit,
  } = useCrazyEights();

  const [showRestartConfirm, setShowRestartConfirm] = useState(false);

  const topCard = discardPile[discardPile.length - 1];

  const isValidMove = (card: any) => {
    if (!topCard) return false;
    if (card.rank === Rank.EIGHT) return true;
    return card.suit === currentSuit || card.rank === topCard.rank;
  };

  const handleRestartClick = () => {
    if (gameStatus === GameStatus.PLAYING || gameStatus === GameStatus.SELECTING_SUIT) {
      setShowRestartConfirm(true);
    } else {
      startNewGame();
    }
  };

  const confirmRestart = () => {
    setShowRestartConfirm(false);
    startNewGame();
  };

  return (
    <div className="min-h-screen felt-gradient flex flex-col overflow-hidden font-sans">
      {/* Header */}
      <header className="p-4 flex justify-between items-center bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
            <span className="text-2xl font-serif italic font-bold">F</span>
          </div>
          <h1 className="text-xl font-serif italic font-bold tracking-tight">Felix 疯狂 8 点</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-medium">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            在线对局
          </div>
          <button 
            onClick={handleRestartClick}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            title="重新开始"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 relative flex flex-col items-center justify-between p-4 sm:p-8">
        
        {/* AI Hand */}
        <div className="w-full flex justify-center perspective-1000">
          <div className="flex -space-x-12 sm:-space-x-16 hover:space-x-2 transition-all duration-500">
            {aiHand.map((card, index) => (
              <div 
                key={card.id} 
                className="transform transition-transform"
                style={{ 
                  zIndex: index,
                  transform: `rotate(${(index - (aiHand.length - 1) / 2) * 2}deg)`
                }}
              >
                <Card card={card} isFaceUp={false} className="scale-75 sm:scale-90" />
              </div>
            ))}
          </div>
        </div>

        {/* Center Table */}
        <div className="flex flex-col sm:flex-row items-center gap-8 sm:gap-16 my-8">
          {/* Draw Pile */}
          <div className="relative group">
            <div className="absolute -inset-2 bg-indigo-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <div 
              className={cn(
                "relative cursor-pointer transition-transform active:scale-95",
                turn === 'PLAYER' && gameStatus === GameStatus.PLAYING ? "hover:-translate-y-2" : "opacity-50 grayscale cursor-not-allowed"
              )}
              onClick={() => turn === 'PLAYER' && gameStatus === GameStatus.PLAYING && drawCard('PLAYER')}
            >
              <Card card={{} as any} isFaceUp={false} className="shadow-2xl" />
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-mono uppercase tracking-widest opacity-60 whitespace-nowrap">
                摸牌堆 ({deck.length})
              </div>
            </div>
          </div>

          {/* Discard Pile */}
          <div className="relative">
            <div className="absolute -inset-4 bg-white/5 blur-2xl rounded-full" />
            <div className="relative">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={topCard?.id}
                  initial={{ x: 100, y: -100, rotate: 45, opacity: 0 }}
                  animate={{ x: 0, y: 0, rotate: (Math.random() - 0.5) * 10, opacity: 1 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                >
                  <Card card={topCard} className="shadow-2xl" />
                </motion.div>
              </AnimatePresence>
              
              {/* Current Suit Indicator (for 8s) */}
              {topCard?.rank === Rank.EIGHT && currentSuit && (
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    "absolute -top-4 -right-4 w-12 h-12 rounded-full bg-white shadow-xl flex items-center justify-center text-2xl border-2 border-slate-100",
                    getSuitColor(currentSuit)
                  )}
                >
                  {getSuitSymbol(currentSuit)}
                </motion.div>
              )}

              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-mono uppercase tracking-widest opacity-60 whitespace-nowrap">
                弃牌堆
              </div>
            </div>
          </div>
        </div>

        {/* Message Banner */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 w-full max-w-md px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={message}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-black/40 backdrop-blur-lg border border-white/10 px-6 py-3 rounded-2xl text-center shadow-2xl"
            >
              <p className="text-sm sm:text-base font-medium text-white/90 italic font-serif">
                {message}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Player Hand */}
        <div className="w-full flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest opacity-60 mb-2">
            <ChevronUp size={14} className="animate-bounce" />
            你的手牌
          </div>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 max-w-5xl px-4">
            <AnimatePresence>
              {playerHand.map((card) => (
                <Card 
                  key={card.id} 
                  card={card} 
                  isPlayable={turn === 'PLAYER' && gameStatus === GameStatus.PLAYING && isValidMove(card)}
                  onClick={() => playCard(card, 'PLAYER')}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Overlays */}
      <AnimatePresence>
        {gameStatus === GameStatus.IDLE && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md overflow-y-auto py-10"
          >
            <div className="text-center p-8 max-w-lg w-full">
              <div className="w-24 h-24 bg-indigo-600 rounded-3xl mx-auto mb-8 flex items-center justify-center shadow-2xl rotate-12">
                <span className="text-6xl font-serif italic font-bold">F</span>
              </div>
              <h2 className="text-4xl font-serif italic font-bold mb-4">Felix 疯狂 8 点</h2>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 text-left">
                <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <Info size={18} className="text-indigo-400" />
                  游戏规则
                </h3>
                <ul className="space-y-2 text-sm text-white/70 leading-relaxed">
                  <li>• <span className="text-white font-medium">发牌：</span>玩家和 AI 初始各发 8 张牌。</li>
                  <li>• <span className="text-white font-medium">出牌：</span>所出的牌必须在“花色”或“点数”上与弃牌堆顶部的牌匹配。</li>
                  <li>• <span className="text-white font-medium">万能 8 点：</span>数字“8”是万用牌，可在任何时候打出，并指定一个新花色。</li>
                  <li>• <span className="text-white font-medium">摸牌：</span>若无牌可出，必须从摸牌堆摸一张牌。</li>
                  <li>• <span className="text-white font-medium">胜利：</span>最先清空手牌的一方获胜。</li>
                </ul>
              </div>

              <button 
                onClick={startNewGame}
                className="w-full py-4 bg-white text-emerald-900 font-bold rounded-2xl hover:bg-emerald-50 transition-colors shadow-xl flex items-center justify-center gap-2 text-lg"
              >
                <Play size={20} fill="currentColor" />
                开始游戏
              </button>
            </div>
          </motion.div>
        )}

        {gameStatus === GameStatus.SELECTING_SUIT && (
          <SuitSelector onSelect={selectSuit} />
        )}

        {showRestartConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full mx-4">
              <h2 className="text-2xl font-bold text-slate-900 mb-4 font-serif italic">重新开始？</h2>
              <p className="text-slate-600 mb-8">当前对局尚未结束，确定要放弃并重新开始吗？</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowRestartConfirm(false)}
                  className="flex-1 py-3 border-2 border-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={confirmRestart}
                  className="flex-1 py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors shadow-lg"
                >
                  确定
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {(gameStatus === GameStatus.PLAYER_WON || gameStatus === GameStatus.AI_WON) && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl"
          >
            <div className="text-center p-12 bg-white/5 border border-white/10 rounded-3xl shadow-2xl max-w-sm w-full mx-4">
              <div className={cn(
                "w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center shadow-2xl",
                gameStatus === GameStatus.PLAYER_WON ? "bg-yellow-500" : "bg-slate-700"
              )}>
                <Trophy size={40} className="text-white" />
              </div>
              <h2 className="text-3xl font-serif italic font-bold mb-2">
                {gameStatus === GameStatus.PLAYER_WON ? "胜利！" : "失败"}
              </h2>
              <p className="text-white/60 mb-8">
                {gameStatus === GameStatus.PLAYER_WON 
                  ? "你展现了高超的技艺，清空了所有手牌！" 
                  : "AI 棋高一着，下次再接再厉。"}
              </p>
              <button 
                onClick={startNewGame}
                className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-500 transition-colors shadow-xl flex items-center justify-center gap-2"
              >
                <RotateCcw size={20} />
                再玩一局
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="p-4 flex justify-center opacity-40 hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em]">
          <Info size={12} />
          标准 52 张牌堆 • 万能 8 点 • 无大小王
        </div>
      </footer>
    </div>
  );
}
