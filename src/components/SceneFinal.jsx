import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';

export default function SceneFinal({ onReplay }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="scene-5"
      data-scene="5"
      className="scene-section"
      style={{
        overflow: 'hidden',
        background:
          'radial-gradient(ellipse at 50% 60%, rgba(91, 33, 182, 0.16) 0%, rgba(13, 20, 48, 0.45) 45%, rgba(3, 5, 12, 0.92) 85%)',
      }}
    >
      {/* Subtle shooting star accent */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ x: '-20vw', y: '18vh', opacity: 0 }}
          animate={{
            x: ['110vw'],
            y: ['42vh'],
            opacity: [0, 0.9, 0.9, 0],
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatDelay: 6.5,
            ease: 'easeOut',
          }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '120px',
            height: '2px',
            borderRadius: '999px',
            background:
              'linear-gradient(90deg, transparent, rgba(255, 241, 193, 0.95), #ffffff)',
            boxShadow: '0 0 14px rgba(255, 241, 193, 0.8)',
            transform: 'rotate(16deg)',
            pointerEvents: 'none',
          }}
        />
      )}

      <div
        style={{
          position: 'relative',
          zIndex: 4,
          maxWidth: '780px',
          width: '100%',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.85rem',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.74rem',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: 'var(--gold-champagne)',
          }}
        >
          <Sparkles size={14} />
          <span>Forever Appreciated</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.95, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif-luxury"
          style={{
            margin: 0,
            fontSize: 'clamp(1.85rem, 4.8vw, 3.35rem)',
            fontWeight: 500,
            lineHeight: 1.28,
            color: 'var(--warm-white)',
            textShadow: '0 6px 32px rgba(0, 0, 0, 0.65)',
          }}
        >
          Great teachers leave a mark that time cannot erase.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif-luxury gold-gradient-text"
          style={{
            margin: 0,
            fontSize: 'clamp(1.45rem, 3.5vw, 2.35rem)',
            fontWeight: 600,
            lineHeight: 1.35,
          }}
        >
          Thank you for being one of them, Kafi Sir.
        </motion.p>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, delay: 0.65 }}
          style={{
            width: '140px',
            height: '1px',
            background:
              'linear-gradient(90deg, transparent, rgba(243, 229, 171, 0.75), transparent)',
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, delay: 0.85 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.3rem',
          }}
        >
          <span
            style={{
              fontSize: '0.95rem',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}
          >
            With Respect,
          </span>
          <span
            className="font-serif-luxury"
            style={{
              fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          >
            <span className="gold-shimmer-text">RAJ</span>{' '}
            <span aria-hidden="true">❤️</span>
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, delay: 1.1 }}
          style={{ marginTop: '0.75rem' }}
        >
          <button
            type="button"
            className="luxury-btn"
            onClick={onReplay}
          >
            <RotateCcw size={17} />
            <span>REPLAY THE MAGIC</span>
            <Sparkles size={17} />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
