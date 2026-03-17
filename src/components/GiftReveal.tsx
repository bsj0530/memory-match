import { useState } from "react";
import { PLAYER_COLORS, PLAYER_BG } from "../utils/game";

interface Props {
  players: { name: string; score: number }[];
  gifts: string[];
  onRestart: () => void;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function GiftReveal({ players, gifts, onRestart, onBack }: Props) {
  // Shuffle gifts once on mount, assign one per player
  const [assigned] = useState<string[]>(() => shuffle(gifts));
  const [opened, setOpened] = useState<boolean[]>(() =>
    new Array(players.length).fill(false),
  );
  const allOpened = opened.every(Boolean);

  const open = (i: number) => {
    setOpened((prev) => prev.map((v, j) => (j === i ? true : v)));
  };

  const openAll = () => setOpened(new Array(players.length).fill(true));

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center z-50 gap-6 p-6"
      style={{
        background:
          "linear-gradient(160deg,#fff0f9 0%,#f5f0ff 50%,#f0f8ff 100%)",
      }}
    >
      {/* Title */}
      <div className="text-center">
        <div className="text-5xl mb-2 animate-bounce">🎉</div>
        <h1 className="text-3xl font-black text-pink-500">게임 종료!</h1>
        <p className="text-purple-400 text-sm font-semibold mt-1">
          {allOpened
            ? "모든 선물이 공개됐어요! 🎊"
            : "상자를 클릭해서 선물을 열어보세요!"}
        </p>
      </div>

      {/* Gift boxes grid */}
      <div
        className="grid gap-4 w-full max-w-3xl"
        style={{
          gridTemplateColumns: `repeat(${Math.min(players.length, 4)}, 1fr)`,
        }}
      >
        {players.map((player, i) => {
          const isOpen = opened[i];
          return (
            <div key={i} className="flex flex-col items-center gap-2">
              {/* Box */}
              <button
                onClick={() => open(i)}
                disabled={isOpen}
                className="w-full flex items-center justify-center transition-all duration-300 disabled:cursor-default"
                style={{
                  aspectRatio: "1",
                  position: "relative",
                  perspective: 800,
                }}
              >
                <div
                  className="w-full h-full relative"
                  style={{
                    transformStyle: "preserve-3d",
                    transition: "transform 0.6s cubic-bezier(0.4,0,0.2,1)",
                    transform: isOpen ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                >
                  {/* Front: box image */}
                  <div
                    className="absolute inset-0 rounded-2xl overflow-hidden flex items-center justify-center"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      background: PLAYER_BG[i],
                      border: `3px solid ${PLAYER_COLORS[i]}`,
                      boxShadow: `0 6px 20px ${PLAYER_COLORS[i]}44`,
                    }}
                  >
                    <img
                      src="/assets/box.png"
                      alt="선물 상자"
                      className="w-4/5 h-4/5 object-contain"
                      style={{ filter: !isOpen ? "none" : undefined }}
                    />
                    {!isOpen && (
                      <div className="absolute bottom-2 text-xs font-black text-purple-400 animate-pulse">
                        탭하세요!
                      </div>
                    )}
                  </div>

                  {/* Back: gift reveal */}
                  <div
                    className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-2 p-3"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                      background: PLAYER_BG[i],
                      border: `3px solid ${PLAYER_COLORS[i]}`,
                      boxShadow: `0 6px 24px ${PLAYER_COLORS[i]}55`,
                    }}
                  >
                    <span className="text-4xl">🎁</span>
                    <span
                      className="text-5xl font-black text-center leading-tight"
                      style={{ color: PLAYER_COLORS[i] }}
                    >
                      {assigned[i]}
                    </span>
                  </div>
                </div>
              </button>

              {/* Player name below box */}
              <div
                className="flex items-center gap-1.5 px-3 py-1 rounded-full border-2"
                style={{
                  background: PLAYER_BG[i],
                  borderColor: PLAYER_COLORS[i],
                }}
              >
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: PLAYER_COLORS[i] }}
                />
                <span
                  className="text-xs font-black"
                  style={{ color: PLAYER_COLORS[i] }}
                >
                  {player.name}
                </span>
                <span className="text-xs font-bold text-purple-400">
                  · {player.score}점
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex gap-3 w-full max-w-sm">
        {!allOpened && (
          <button
            onClick={openAll}
            className="flex-1 py-3 rounded-2xl text-white font-black text-sm border-2 border-purple-200 bg-purple-100 text-purple-600 hover:bg-purple-200 transition-colors"
          >
            전체 열기 🎊
          </button>
        )}
        <button
          onClick={onRestart}
          className="flex-1 py-3 rounded-2xl text-white font-black text-sm transition-all hover:-translate-y-0.5"
          style={{
            background: "linear-gradient(135deg,#f472b6,#a78bfa)",
            boxShadow: "0 4px 14px rgba(167,139,250,0.3)",
          }}
        >
          다시 하기 🔄
        </button>
        <button
          onClick={onBack}
          className="flex-1 py-3 rounded-2xl font-black text-sm border-2 border-purple-100 bg-purple-50 text-purple-500 hover:border-purple-400 hover:text-purple-700 transition-colors"
        >
          새 게임
        </button>
      </div>
    </div>
  );
}
