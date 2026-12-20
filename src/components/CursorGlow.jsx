import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Subtle cursor-following champagne golden spotlight on desktop pointers.
 */
export default function CursorGlow() {
  const shouldReduceMotion = useReducedMotion();
  const [pos, setPos] = useState({ x: -300, y: -300, visible: false });

  useEffect(() => {
    if (shouldReduceMotion) return undefined;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return undefined;

    let frameId = null;
    let latestX = -300;
    let latestY = -300;

    const handleMove = (e) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (!frameId) {
        frameId = requestAnimationFrame(() => {
          setPos({ x: latestX, y: latestY, visible: true });
          frameId = null;
        });
      }
    };

    const handleLeave = () => {
      setPos((prev) => ({ ...prev, visible: false }));
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [shouldReduceMotion]);

  if (shouldReduceMotion || !pos.visible) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '420px',
        height: '420px',
        borderRadius: '50%',
        pointerEvents: 'none',
        zIndex: 1,
        transform: `translate3d(${pos.x - 210}px, ${pos.y - 210}px, 0)`,
        background:
          'radial-gradient(circle, rgba(243, 229, 171, 0.11) 0%, rgba(212, 175, 55, 0.045) 36%, rgba(124, 58, 237, 0.025) 60%, transparent 74%)',
        transition: 'opacity 0.35s ease',
        willChange: 'transform',
      }}
    />
  );
}
