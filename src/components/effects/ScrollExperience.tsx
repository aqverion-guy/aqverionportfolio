import { useEffect, type ReactNode } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ReactLenis, useLenis } from 'lenis/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface SmoothScrollProviderProps {
  children: ReactNode;
  modalOpen?: boolean;
}

function LenisModalSync({ modalOpen }: { modalOpen: boolean }) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    if (modalOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [lenis, modalOpen]);

  return null;
}

function ScrollProgressThread() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.0005,
  });

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-16 left-0 right-0 z-40 h-[2px] overflow-hidden"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#e62429] via-[#e62429] to-[#1e6bff] opacity-90 will-change-transform"
      />
    </div>
  );
}

/**
 * Provides inertial smooth scrolling (Lenis) with exact header-offset anchor glides,
 * modal scroll-lock synchronization, nested scroll preservation, and a GPU-composited
 * top web-thread scroll progress indicator.
 */
export function SmoothScrollProvider({
  children,
  modalOpen = false,
}: SmoothScrollProviderProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4,
        autoRaf: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        anchors: {
          offset: -64,
          duration: 1.15,
        },
      }}
    >
      <LenisModalSync modalOpen={modalOpen} />
      <ScrollProgressThread />
      {children}
    </ReactLenis>
  );
}
