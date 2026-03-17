import type { CardData } from '../types';

interface Props {
  card: CardData;
  onClick: () => void;
  clickable: boolean;
  highlighted: boolean;
}

export function Card({ card, onClick, clickable, highlighted }: Props) {
  const faceUp = card.isFlipped || card.isMatched;

  return (
    // Cell wrapper — fills the grid cell, centers the card
    <div
      className={`flex items-center justify-center w-full h-full ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
      onClick={clickable ? onClick : undefined}
    >
      {/* Card — 2:3 ratio, constrained to fit within cell */}
      <div
        className="relative select-none"
        style={{
          aspectRatio: '2 / 3',
          maxWidth: '100%',
          maxHeight: '100%',
          /* when cell is wide: height=100% drives size via aspect-ratio */
          height: '100%',
          perspective: 1000,
        }}
      >
        {/* Flipper */}
        <div
          className={`card-flip ${faceUp ? 'flipped' : ''} ${clickable && !faceUp ? 'card-flip-hover' : ''} absolute inset-0`}
          style={{
            borderRadius: 10,
            boxShadow: highlighted
              ? '0 0 0 3px #a78bfa, 0 0 16px rgba(167,139,250,0.5)'
              : card.isMatched
              ? '0 0 0 2px #86efac'
              : '0 2px 8px rgba(180,120,220,0.15)',
          }}
        >
          {/* Unrevealed — ? */}
          <div
            className="card-face card-back flex items-center justify-center border-2"
            style={{
              background: 'linear-gradient(135deg, #fce7f3 0%, #ede9fe 100%)',
              borderColor: clickable && !faceUp ? '#e9d5ff' : '#e9d5ff',
            }}
          >
            <span className="font-black text-purple-400 leading-none select-none"
              style={{ fontSize: 'clamp(1rem, 5cqh, 3rem)' }}>
              ?
            </span>
          </div>

          {/* Revealed — photo */}
          <div
            className="card-face card-front border-2"
            style={{
              borderColor: card.isMatched ? '#86efac' : '#f0e0ff',
              background: '#fff',
            }}
          >
            <img
              src={card.imageSrc}
              alt=""
              draggable={false}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
            {card.isMatched && (
              <div className="absolute inset-0 flex items-center justify-center"
                style={{ background: 'rgba(134,239,172,0.28)' }}>
                <span className="font-black text-green-700 leading-none text-3xl">✓</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
