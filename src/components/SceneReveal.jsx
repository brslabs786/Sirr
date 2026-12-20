import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Sparkles, Star } from 'lucide-react';

const FLOATING_STARS = [
  { top: '16%', left: '12%', size: 16, delay: 0 },
  { top: '22%', right: '14%', size: 20, delay: 0.6 },
  { top: '66%', left: '9%', size: 14, delay: 1.1 },
  { top: '60%', right: '11%', size: 18, delay: 0.3 },
  { top: '34%', left: '22%', size: 11, delay: 1.4 },
  { top: '38%', right: '21%', size: 12, delay: 0.9 },
];

export default function SceneReveal({ onNext, onCelebrationBurst }) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const t1 = window.setTimeout(() => {
      onCelebrationBurst?.(0.5, 0.42, 130);
    }, 350);
    const t2 = window.setTimeout(() => {
      onCelebrationBurst?.(0.26, 0.48, 55);
      onCelebrationBurst?.(0.74, 0.48, 55);
    }, 850);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onCelebrationBurst]);

  return (
    <section
      id="scene-2"
      data-scene="2"
      className="scene-section"
      style={{
        overflow: 'hidden',
        background:
          'radial-gradient(ellipse at 50% 25%, rgba(212, 175, 55, 0.14) 0%, rgba(91, 33, 182, 0.11) 35%, transparent 70%)',
      }}
    >
      {/* Animated cinematic light rays */}
      <div aria-hidden="true" className="light-rays" />

      {/* Central halo ring */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? {}
            : {
                scale: [1, 1.08, 1],
                opacity: [0.45, 0.72, 0.45],
              }
        }
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          width: 'min(640px, 92vw)',
          height: 'min(640px, 92vw)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(243, 229, 171, 0.12) 0%, rgba(212, 175, 55, 0.04) 40%, transparent 70%)',
          filter: 'blur(26px)',
          pointerEvents: 'none',
        }}
      />

      {/* Floating luxury star ornaments */}
      {FLOATING_STARS.map((star, idx) => (
        <motion.div
          key={idx}
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? {}
              : {
                  y: [-8, 10, -8],
                  opacity: [0.35, 0.9, 0.35],
                  rotate: [0, 12, 0],
                }
          }
          transition={{
            duration: 4.5 + idx * 0.4,
            repeat: Infinity,
            delay: star.delay,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            top: star.top,
            left: star.left,
            right: star.right,
            color: 'var(--gold-champagne)',
            pointerEvents: 'none',
            filter: 'drop-shadow(0 0 10px rgba(243, 229, 171, 0.55))',
          }}
        >
          <Star size={star.size} fill="currentColor" strokeWidth={1} />
        </motion.div>
      ))}

      <div
        style={{
          position: 'relative',
          zIndex: 4,
          maxWidth: '920px',
          width: '100%',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '999px',
            border: '1px solid rgba(243, 229, 171, 0.28)',
            background: 'rgba(13, 20, 48, 0.55)',
            backdropFilter: 'blur(12px)',
            marginBottom: '1.75rem',
            fontSize: '0.72rem',
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            color: 'var(--gold-champagne)',
          }}
        >
          <Sparkles size={13} />
          <span>A Midnight Celebration</span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 24, letterSpacing: '0.45em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.32em' }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          style={{
            margin: '0 0 0.65rem 0',
            fontSize: 'clamp(0.95rem, 2.3vw, 1.45rem)',
            fontWeight: 500,
            textTransform: 'uppercase',
            color: 'var(--warm-white)',
            textShadow: '0 0 24px rgba(255, 241, 193, 0.35)',
          }}
        >
          HAPPY BIRTHDAY
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, scale: 0.92, y: 22 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.15, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif-luxury gold-shimmer-text"
          style={{
            margin: '0 0 1.35rem 0',
            fontSize: 'clamp(3.6rem, 12vw, 8.25rem)',
            fontWeight: 700,
            lineHeight: 0.95,
            letterSpacing: '0.06em',
            filter: 'drop-shadow(0 8px 42px rgba(212, 175, 55, 0.36))',
          }}
        >
          KAFI SIR
        </motion.h1>

        {/* Gold hairline divider */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: 'min(220px, 50vw)',
            height: '1px',
            background:
              'linear-gradient(90deg, transparent, rgba(243, 229, 171, 0.85), transparent)',
            marginBottom: '1.5rem',
          }}
        />

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.15 }}
          style={{
            margin: '0 0 2.6rem 0',
            maxWidth: '580px',
            fontSize: 'clamp(1.05rem, 2.2vw, 1.35rem)',
            fontWeight: 300,
            lineHeight: 1.65,
            color: 'var(--text-muted)',
          }}
        >
          To an incredible teacher and an even more incredible human being.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.45 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}
        >
          <button
            type="button"
            className="luxury-btn"
            onClick={onNext}
            style={{ padding: '13px 28px', fontSize: '0.84rem' }}
          >
            <span>Read Your Message</span>
            <ChevronDown size={17} />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
