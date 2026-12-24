import { useEffect, useState } from 'react';

export interface NormalizedMouse {
  x: number;
  y: number;
}

export function useMousePosition(enabled = true): NormalizedMouse {
  const [pos, setPos] = useState<NormalizedMouse>({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    let rafId = 0;
    let nextX = 0;
    let nextY = 0;

    const handleMove = (e: PointerEvent) => {
      nextX = (e.clientX / window.innerWidth) * 2 - 1;
      nextY = (e.clientY / window.innerHeight) * 2 - 1;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          setPos({ x: nextX, y: nextY });
          rafId = 0;
        });
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  return pos;
}
