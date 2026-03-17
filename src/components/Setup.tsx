import { useState, useRef, useCallback, useEffect } from 'react';
import type { Difficulty, GameConfig } from '../types';
import { DIFFICULTY_CONFIG, PLAYER_COLORS } from '../utils/game';

interface Props { onStart: (config: GameConfig) => void; }
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

export function Setup({ onStart }: Props) {
  const [images, setImages] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [playerNames, setPlayerNames] = useState<string[]>(['', '']);
  const [gifts, setGifts] = useState<string[]>(['', '']);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // keep gifts array in sync with player count
  useEffect(() => {
    setGifts(prev => {
      const next = [...prev];
      while (next.length < playerNames.length) next.push('');
      return next.slice(0, playerNames.length);
    });
  }, [playerNames.length]);

  const loadFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    const imgs = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (!imgs.length) return;
    Promise.all(imgs.map(f => new Promise<string>(res => {
      const r = new FileReader();
      r.onload = e => res(e.target!.result as string);
      r.readAsDataURL(f);
    }))).then(srcs => setImages(prev => [...prev, ...srcs]));
  }, []);

  const { groupSize } = DIFFICULTY_CONFIG[difficulty];
  const totalCards = images.length * groupSize;
  const validPlayers = playerNames.filter(n => n.trim());
  const validGifts = gifts.filter(g => g.trim());
  const canStart = images.length >= 2 && validPlayers.length >= 2 && validGifts.length === playerNames.length;

  const addPlayer = () => {
    if (playerNames.length < 8) {
      setPlayerNames(p => [...p, '']);
      setGifts(p => [...p, '']);
    }
  };

  const removePlayer = (i: number) => {
    if (playerNames.length > 2) {
      setPlayerNames(p => p.filter((_, j) => j !== i));
      setGifts(p => p.filter((_, j) => j !== i));
    }
  };

  return (
    <div className="min-h-screen flex justify-center py-8 px-4"
      style={{ background: 'linear-gradient(160deg,#fff0f9 0%,#f5f0ff 50%,#f0f8ff 100%)' }}>
      <div className="w-full max-w-2xl flex flex-col gap-5">

        {/* Header */}
        <div className="text-center pt-2">
          <div className="text-5xl mb-2">🃏</div>
          <h1 className="text-3xl font-black text-pink-500 tracking-tight">Memory Match</h1>
          <p className="mt-1.5 text-purple-400 text-sm font-semibold">사진을 올리고 친구들과 함께 짝을 맞춰보세요!</p>
        </div>

        {/* Upload */}
        <div className="bg-white rounded-2xl p-5 shadow-[0_4px_20px_rgba(180,140,220,0.12)] flex flex-col gap-4">
          <h2 className="text-sm font-black text-purple-700">📸 사진 업로드</h2>
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
              ${dragging ? 'border-pink-400 bg-pink-50' : 'border-purple-200 bg-purple-50 hover:border-pink-300 hover:bg-pink-50'}`}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); loadFiles(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" accept="image/*" multiple className="hidden"
              onChange={e => { loadFiles(e.target.files); e.target.value = ''; }} />
            <div className="text-3xl mb-2">📂</div>
            <p className="text-sm font-bold text-purple-600 mb-1">
              {dragging ? '여기에 놓으세요!' : '클릭하거나 드래그해서 추가'}
            </p>
            <p className="text-xs font-semibold text-purple-300">PNG · JPG · WEBP</p>
          </div>

          {images.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-500">✨ {images.length}장 업로드됨</span>
                <button onClick={() => setImages([])}
                  className="text-xs font-bold text-pink-400 bg-pink-50 hover:bg-pink-100 px-3 py-1 rounded-full transition-colors">
                  전체 삭제
                </button>
              </div>
              <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(68px,1fr))' }}>
                {images.map((src, i) => (
                  <div key={i} className="relative rounded-xl overflow-hidden shadow-md" style={{ aspectRatio: '2/3' }}>
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/90 text-pink-400 hover:bg-pink-400 hover:text-white text-sm font-black flex items-center justify-center leading-none transition-colors"
                      onClick={e => { e.stopPropagation(); setImages(p => p.filter((_, j) => j !== i)); }}>×</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Players */}
        <div className="bg-white rounded-2xl p-5 shadow-[0_4px_20px_rgba(180,140,220,0.12)] flex flex-col gap-3">
          <h2 className="text-sm font-black text-purple-700">👥 플레이어</h2>
          <div className="flex flex-col gap-2">
            {playerNames.map((name, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                  style={{ background: PLAYER_COLORS[i] }}>P{i+1}</div>
                <input
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border-2 border-purple-100 bg-purple-50 text-sm font-bold text-purple-700 outline-none focus:border-purple-400 placeholder:text-purple-300 placeholder:font-semibold"
                  placeholder={`플레이어 ${i+1} 이름`}
                  value={name} maxLength={10}
                  onChange={e => setPlayerNames(p => p.map((n, j) => j === i ? e.target.value : n))} />
                {playerNames.length > 2 && (
                  <button
                    className="w-7 h-7 rounded-full border-2 border-pink-100 text-pink-400 hover:bg-pink-400 hover:text-white hover:border-pink-400 font-black text-sm flex items-center justify-center transition-colors flex-shrink-0"
                    onClick={() => removePlayer(i)}>×</button>
                )}
              </div>
            ))}
          </div>
          {playerNames.length < 8 && (
            <button onClick={addPlayer}
              className="self-start text-xs font-black text-purple-400 border-2 border-dashed border-purple-200 bg-purple-50 hover:border-purple-400 hover:bg-purple-100 px-3 py-1.5 rounded-full transition-all">
              + 플레이어 추가
            </button>
          )}
          <p className="text-xs font-bold text-purple-300">틀리면 다음 플레이어 차례로 넘어가요 · 맞추면 연속 진행!</p>
        </div>

        {/* Gifts */}
        <div className="bg-white rounded-2xl p-5 shadow-[0_4px_20px_rgba(180,140,220,0.12)] flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-black text-purple-700">🎁 선물</h2>
            <span className="text-xs font-semibold text-purple-300">플레이어 수({playerNames.length})만큼 입력해주세요</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {gifts.map((g, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-lg flex-shrink-0">🎁</span>
                <input
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border-2 border-pink-100 bg-pink-50 text-sm font-bold text-pink-700 outline-none focus:border-pink-400 placeholder:text-pink-300 placeholder:font-semibold"
                  placeholder={`선물 ${i+1}`}
                  value={g} maxLength={15}
                  onChange={e => setGifts(p => p.map((v, j) => j === i ? e.target.value : v))} />
              </div>
            ))}
          </div>
          <p className="text-xs font-bold text-purple-300">게임이 끝나면 랜덤으로 선물이 배정돼요!</p>
        </div>

        {/* Difficulty */}
        <div className="bg-white rounded-2xl p-5 shadow-[0_4px_20px_rgba(180,140,220,0.12)] flex flex-col gap-3">
          <h2 className="text-sm font-black text-purple-700">🎯 난이도</h2>
          <div className="grid grid-cols-3 gap-3">
            {DIFFICULTIES.map(d => {
              const cfg = DIFFICULTY_CONFIG[d];
              const active = difficulty === d;
              return (
                <button key={d}
                  className="flex flex-col items-center gap-1 py-4 px-2 rounded-2xl border-2 transition-all"
                  style={{
                    borderColor: active ? cfg.color : '#f0e0ff',
                    background: active ? cfg.bg : '#fdf8ff',
                    boxShadow: active ? `0 4px 14px ${cfg.color}44` : 'none',
                    transform: active ? 'translateY(-1px)' : 'none',
                  }}
                  onClick={() => setDifficulty(d)}>
                  <span className="text-2xl">{d === 'easy' ? '🌸' : d === 'normal' ? '⭐' : '🔥'}</span>
                  <span className="text-sm font-black" style={{ color: active ? cfg.color : '#9d7bb5' }}>{cfg.label}</span>
                  <span className="text-xs font-semibold text-purple-300">{cfg.groupSize}개씩 맞추기</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Summary */}
        {canStart && (
          <div className="flex items-center justify-center gap-3 py-3 bg-white rounded-xl shadow-sm text-sm font-black text-purple-600">
            <span>🃏 카드 {totalCards}장</span>
            <span className="text-purple-200">·</span>
            <span>👥 {playerNames.length}명</span>
            <span className="text-purple-200">·</span>
            <span>🎁 {gifts.length}개</span>
          </div>
        )}

        <button
          className="w-full py-4 rounded-2xl text-white font-black text-base tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: canStart ? 'linear-gradient(135deg,#f472b6,#a78bfa)' : '#e0d0f0',
            boxShadow: canStart ? '0 6px 20px rgba(167,139,250,0.4)' : 'none',
          }}
          disabled={!canStart}
          onClick={() => onStart({
            images, difficulty,
            players: playerNames.map((n, i) => n.trim() || `플레이어 ${i+1}`),
            gifts: gifts.map((g, i) => g.trim() || `선물 ${i+1}`),
          })}>
          게임 시작! 🚀
        </button>
        {!canStart && (
          <p className="text-center text-xs font-bold text-purple-300 -mt-3">
            {images.length < 2 ? '사진을 2장 이상 올려주세요'
              : validPlayers.length < 2 ? '플레이어 이름을 2명 이상 입력해주세요'
              : '선물 이름을 모두 입력해주세요'}
          </p>
        )}
      </div>
    </div>
  );
}
