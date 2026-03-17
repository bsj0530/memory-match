import { useState, useEffect, useCallback, useRef } from 'react';
import type { CardData, GameConfig, Player } from '../types';
import { createCards, DIFFICULTY_CONFIG, getGridCols, PLAYER_COLORS, PLAYER_BG } from '../utils/game';
import { Card } from './Card';
import { GiftReveal } from './GiftReveal';

interface Props { config: GameConfig; onBack: () => void; }

// Sound helpers — preload once
const correctAudio = new Audio('/assets/correct.mp3');
const wrongAudio   = new Audio('/assets/wrong.mp3');
correctAudio.preload = 'auto';
wrongAudio.preload   = 'auto';
function playSound(audio: HTMLAudioElement) {
  audio.currentTime = 0;
  audio.play().catch(() => {}); // ignore autoplay policy errors
}

export function Board({ config, onBack }: Props) {
  const [cards, setCards] = useState<CardData[]>(() =>
    createCards(config.images, config.difficulty));
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [players, setPlayers] = useState<Player[]>(
    config.players.map(name => ({ name, score: 0 })));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [won, setWon] = useState(false);
  const [moves, setMoves] = useState(0);

  const cardsRef = useRef(cards);
  cardsRef.current = cards;

  const { groupSize } = DIFFICULTY_CONFIG[config.difficulty];
  const totalGroups = config.images.length;
  const matchedGroups = cards.filter(
    (c, i, arr) => c.isMatched && arr.findIndex(x => x.imageId === c.imageId) === i
  ).length;

  const cols = getGridCols(cards.length);
  const rows = Math.ceil(cards.length / cols);

  useEffect(() => {
    if (cards.length > 0 && cards.every(c => c.isMatched)) setWon(true);
  }, [cards]);

  const handleCardClick = useCallback((id: number) => {
    if (locked || won) return;
    const newFlipped = [...flippedIds, id];
    setCards(prev => prev.map(c => c.id === id ? { ...c, isFlipped: true } : c));
    setFlippedIds(newFlipped);
    if (newFlipped.length < groupSize) return;

    setMoves(m => m + 1);
    setLocked(true);
    const involved = cardsRef.current.filter(c => newFlipped.includes(c.id));
    const firstId = involved[0]?.imageId;
    const isMatch = involved.length === groupSize && involved.every(c => c.imageId === firstId);

    if (isMatch) {
      playSound(correctAudio);
      setTimeout(() => {
        setCards(prev => prev.map(c =>
          newFlipped.includes(c.id) ? { ...c, isFlipped: false, isMatched: true } : c));
        setPlayers(prev => prev.map((p, i) =>
          i === currentIdx ? { ...p, score: p.score + 1 } : p));
        // Same player keeps their turn — do NOT advance currentIdx
        setFlippedIds([]);
        setLocked(false);
      }, 500);
    } else {
      playSound(wrongAudio);
      setTimeout(() => {
        setCards(prev => prev.map(c =>
          newFlipped.includes(c.id) ? { ...c, isFlipped: false } : c));
        setFlippedIds([]);
        setCurrentIdx(prev => (prev + 1) % players.length); // next player
        setLocked(false);
      }, 1000);
    }
  }, [locked, flippedIds, groupSize, currentIdx, players.length, won]);

  const restart = () => {
    setCards(createCards(config.images, config.difficulty));
    setFlippedIds([]); setLocked(false);
    setPlayers(config.players.map(name => ({ name, score: 0 })));
    setCurrentIdx(0); setWon(false); setMoves(0);
  };

  if (won) {
    return (
      <GiftReveal
        players={players}
        gifts={config.gifts}
        onRestart={restart}
        onBack={onBack}
      />
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden p-3 gap-2"
      style={{ background: 'linear-gradient(160deg,#fff0f9 0%,#f5f0ff 50%,#f0f8ff 100%)' }}>

      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <button onClick={onBack}
          className="bg-white border-2 border-purple-100 text-purple-500 hover:border-pink-400 hover:text-pink-500 transition-colors px-4 py-1.5 rounded-full text-sm font-black">
          ← 설정
        </button>
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-purple-400">🃏 {matchedGroups}/{totalGroups}</span>
          <span className="text-sm font-bold text-purple-400">🔄 {moves}번</span>
        </div>
        <button onClick={restart}
          className="bg-white border-2 border-purple-100 text-purple-500 hover:border-purple-400 transition-all w-9 h-9 rounded-full flex items-center justify-center text-base font-black hover:rotate-180">
          ↺
        </button>
      </div>

      {/* Player chips */}
      <div className="flex gap-1.5 flex-wrap flex-shrink-0">
        {players.map((p, i) => {
          const active = i === currentIdx;
          return (
            <div key={i}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 text-sm font-bold transition-all duration-200"
              style={{
                background: active ? PLAYER_BG[i] : '#fff',
                borderColor: active ? PLAYER_COLORS[i] : '#f0e0ff',
                boxShadow: active ? `0 3px 12px ${PLAYER_COLORS[i]}44` : 'none',
                transform: active ? 'translateY(-1px)' : 'none',
              }}>
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PLAYER_COLORS[i] }} />
              <span style={{ color: active ? PLAYER_COLORS[i] : '#6d3fa0' }}>{p.name}</span>
              <span className="text-xs font-black px-1.5 rounded-full"
                style={{ background: active ? PLAYER_COLORS[i] : '#f0e0ff', color: active ? '#fff' : '#7c3aed' }}>
                {p.score}
              </span>
            </div>
          );
        })}
      </div>

      {/* Turn banner */}
      <div className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 flex-shrink-0"
        style={{ background: PLAYER_BG[currentIdx], borderColor: PLAYER_COLORS[currentIdx] }}>
        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 animate-pulse"
          style={{ background: PLAYER_COLORS[currentIdx] }} />
        <span className="text-sm font-bold text-purple-900 flex-1">
          <strong style={{ color: PLAYER_COLORS[currentIdx] }}>{players[currentIdx].name}</strong>의 차례
          {' '}· 맞추면 계속!
        </span>
        {flippedIds.length > 0 && !locked && (
          <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white"
            style={{ color: PLAYER_COLORS[currentIdx] }}>
            {flippedIds.length} / {groupSize}
          </span>
        )}
      </div>

      {/* Board */}
      <div className="flex-1 min-h-0 w-full overflow-hidden">
        <div className="w-full h-full"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
            gap: 6,
          }}>
          {cards.map(card => (
            <Card key={card.id} card={card}
              onClick={() => handleCardClick(card.id)}
              clickable={!locked && !card.isFlipped && !card.isMatched}
              highlighted={flippedIds.includes(card.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}
