import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Optional ultra-subtle fine web-line trail following cursor movement on desktop only.
 * Automatically disabled on touch devices and when prefers-reduced-motion is active.
 */
export function WebCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const setSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    setSize();
    window.addEventListener('resize', setSize, { passive: true });

    const points: Array<{ x: number; y: number; life: number }> = [];
    let active = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      points.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (points.length > 10) points.shift();
      active = true;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      if (points.length > 1) {
        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const alpha = Math.min(p0.life, p1.life) * 0.24;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = i % 2 === 0 ? `rgba(230,36,41,${alpha})` : `rgba(30,107,255,${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        // Fine radial web tick at cursor tip
        const head = points[points.length - 1];
        if (head.life > 0.2) {
          ctx.fillStyle = `rgba(245,247,255,${head.life * 0.4})`;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = points.length - 1; i >= 0; i--) {
        points[i].life -= 0.065;
        if (points[i].life <= 0) points.splice(i, 1);
      }

      if (points.length > 0 || active) {
        active = points.length > 0;
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setSize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden md:block"
    />
  );
}
