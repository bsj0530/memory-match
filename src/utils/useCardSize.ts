import { useEffect, useRef, useState } from 'react';
import { computeCardSize } from './game';

const GAP = 8;

export function useCardSize(cardCount: number, cols: number) {
  const boardRef = useRef<HTMLDivElement>(null);
  const rows = Math.ceil(cardCount / cols);
  const [cardSize, setCardSize] = useState({ cardW: 80, cardH: 120 });

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;

    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setCardSize(computeCardSize(width, height, cols, rows, GAP));
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cols, rows]);

  return { boardRef, GAP, ...cardSize };
}
