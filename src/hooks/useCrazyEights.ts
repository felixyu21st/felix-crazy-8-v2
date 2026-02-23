import { useState, useCallback, useEffect } from 'react';
import { Card, Suit, Rank, GameStatus, Turn } from '../types';
import { createDeck, shuffleDeck } from '../constants';
import confetti from 'canvas-confetti';

export const useCrazyEights = () => {
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [aiHand, setAiHand] = useState<Card[]>([]);
  const [discardPile, setDiscardPile] = useState<Card[]>([]);
  const [currentSuit, setCurrentSuit] = useState<Suit | null>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [turn, setTurn] = useState<Turn>('PLAYER');
  const [message, setMessage] = useState<string>('Welcome to Felix Crazy Eights!');

  const startNewGame = useCallback(() => {
    const fullDeck = shuffleDeck(createDeck());
    
    const pHand = fullDeck.splice(0, 8);
    const aHand = fullDeck.splice(0, 8);
    
    // Find a non-8 card for the first discard
    let firstDiscardIndex = 0;
    while (fullDeck[firstDiscardIndex].rank === Rank.EIGHT) {
      firstDiscardIndex++;
    }
    const firstDiscard = fullDeck.splice(firstDiscardIndex, 1)[0];

    setPlayerHand(pHand);
    setAiHand(aHand);
    setDiscardPile([firstDiscard]);
    setCurrentSuit(firstDiscard.suit);
    setDeck(fullDeck);
    setGameStatus(GameStatus.PLAYING);
    setTurn('PLAYER');
    setMessage('轮到你了！请匹配花色或点数。');
  }, []);

  const isValidMove = (card: Card) => {
    if (card.rank === Rank.EIGHT) return true;
    const topCard = discardPile[discardPile.length - 1];
    return card.suit === currentSuit || card.rank === topCard.rank;
  };

  const drawCard = (target: Turn) => {
    if (deck.length === 0) {
      setMessage('摸牌堆已空！跳过回合。');
      setTurn(target === 'PLAYER' ? 'AI' : 'PLAYER');
      return;
    }

    const newDeck = [...deck];
    const drawnCard = newDeck.pop()!;
    
    if (target === 'PLAYER') {
      setPlayerHand(prev => [...prev, drawnCard]);
      setMessage('你摸了一张牌。');
      setTurn('AI');
    } else {
      setAiHand(prev => [...prev, drawnCard]);
      setMessage('AI 摸了一张牌。');
      setTurn('PLAYER');
    }
    setDeck(newDeck);
  };

  const playCard = (card: Card, target: Turn, newSuit?: Suit) => {
    const isEight = card.rank === Rank.EIGHT;
    
    if (target === 'PLAYER') {
      setPlayerHand(prev => prev.filter(c => c.id !== card.id));
    } else {
      setAiHand(prev => prev.filter(c => c.id !== card.id));
    }

    setDiscardPile(prev => [...prev, card]);
    
    if (isEight) {
      if (target === 'PLAYER') {
        setGameStatus(GameStatus.SELECTING_SUIT);
        setMessage('请选择一个新的花色！');
      } else {
        // AI logic for choosing suit
        const suitCounts: Record<Suit, number> = {
          [Suit.HEARTS]: 0,
          [Suit.DIAMONDS]: 0,
          [Suit.CLUBS]: 0,
          [Suit.SPADES]: 0,
        };
        aiHand.forEach(c => {
          if (c.id !== card.id) suitCounts[c.suit]++;
        });
        const bestSuit = (Object.keys(suitCounts) as Suit[]).reduce((a, b) => suitCounts[a] > suitCounts[b] ? a : b);
        setCurrentSuit(bestSuit);
        const suitNames = { [Suit.HEARTS]: '红心', [Suit.DIAMONDS]: '方块', [Suit.CLUBS]: '梅花', [Suit.SPADES]: '黑桃' };
        setMessage(`AI 出了 8 并选择了 ${suitNames[bestSuit]}！`);
        setTurn('PLAYER');
      }
    } else {
      setCurrentSuit(card.suit);
      setTurn(target === 'PLAYER' ? 'AI' : 'PLAYER');
      setMessage(target === 'PLAYER' ? "AI 正在思考..." : "轮到你了！");
    }
  };

  const selectSuit = (suit: Suit) => {
    setCurrentSuit(suit);
    setGameStatus(GameStatus.PLAYING);
    const suitNames = { [Suit.HEARTS]: '红心', [Suit.DIAMONDS]: '方块', [Suit.CLUBS]: '梅花', [Suit.SPADES]: '黑桃' };
    setMessage(`你选择了 ${suitNames[suit]}。轮到 AI 了...`);
    setTurn('AI');
  };

  // AI Logic
  useEffect(() => {
    if (turn === 'AI' && gameStatus === GameStatus.PLAYING) {
      const timer = setTimeout(() => {
        const playableCards = aiHand.filter(isValidMove);
        if (playableCards.length > 0) {
          const nonEight = playableCards.find(c => c.rank !== Rank.EIGHT);
          const cardToPlay = nonEight || playableCards[0];
          playCard(cardToPlay, 'AI');
        } else {
          drawCard('AI');
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [turn, aiHand, gameStatus, discardPile, currentSuit]);

  // Check Win Condition
  useEffect(() => {
    if (gameStatus === GameStatus.PLAYING || gameStatus === GameStatus.SELECTING_SUIT) {
      if (playerHand.length === 0) {
        setGameStatus(GameStatus.PLAYER_WON);
        setMessage('恭喜！你赢了！');
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 }
        });
      } else if (aiHand.length === 0) {
        setGameStatus(GameStatus.AI_WON);
        setMessage('AI 赢了！下次好运。');
      }
    }
  }, [playerHand.length, aiHand.length, gameStatus]);

  return {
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
  };
};
