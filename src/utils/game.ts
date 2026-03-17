import type { CardData, Difficulty } from '../types';

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { label: string; groupSize: number; color: string; bg: string }
> = {
  easy:   { label: '쉬움',   groupSize: 2, color: '#f472b6', bg: '#fce7f3' },
  normal: { label: '보통',   groupSize: 3, color: '#a78bfa', bg: '#ede9fe' },
  hard:   { label: '어려움', groupSize: 4, color: '#fb923c', bg: '#ffedd5' },
};

export const PLAYER_COLORS = [
  '#f472b6','#a78bfa','#34d399','#fb923c',
  '#38bdf8','#f87171','#a3e635','#fbbf24',
];
export const PLAYER_BG = [
  '#fce7f3','#ede9fe','#d1fae5','#ffedd5',
  '#e0f2fe','#fee2e2','#f0fdf4','#fef9c3',
];

export function createCards(images: string[], difficulty: Difficulty): CardData[] {
  const { groupSize } = DIFFICULTY_CONFIG[difficulty];
  const cards: CardData[] = [];
  let id = 0;
  images.forEach((imageSrc, imageId) => {
    for (let i = 0; i < groupSize; i++) {
      cards.push({ id: id++, imageId, imageSrc, isFlipped: false, isMatched: false });
    }
  });
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

/** Prefer wider layouts: cols >= rows (spreads horizontally, not vertically) */
export function getGridCols(cardCount: number): number {
  // Collect all valid divisors
  const divisors: number[] = [];
  for (let c = 2; c <= cardCount; c++) {
    if (cardCount % c === 0) divisors.push(c);
  }
  const sq = Math.sqrt(cardCount);
  // Pick smallest divisor that gives cols >= rows (wider than tall)
  const wide = divisors.filter(c => c >= sq);
  if (wide.length > 0) return wide[0];
  return divisors[divisors.length - 1] ?? Math.ceil(sq);
}

/**
 * Given available board container size, compute the pixel size each card
 * should be so all cards fit on screen with 2:3 aspect ratio (width:height).
 */
export function computeCardSize(
  containerW: number,
  containerH: number,
  cols: number,
  rows: number,
  gap: number,
): { cardW: number; cardH: number } {
  // Try fitting by width first
  const cardWbyWidth = (containerW - gap * (cols - 1)) / cols;
  const cardHbyWidth = cardWbyWidth * 1.5; // 2:3
  const totalHbyWidth = cardHbyWidth * rows + gap * (rows - 1);

  if (totalHbyWidth <= containerH) {
    return { cardW: cardWbyWidth, cardH: cardHbyWidth };
  }
  // Otherwise fit by height
  const cardHbyHeight = (containerH - gap * (rows - 1)) / rows;
  const cardWbyHeight = cardHbyHeight * (2 / 3);
  return { cardW: cardWbyHeight, cardH: cardHbyHeight };
}
