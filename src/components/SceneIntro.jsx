import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const INTRO_LINES = [
  'Some people teach us lessons...',
  'Some people inspire us to become better.',
  'And some make learning an unforgettable journey.',
];

const FINAL_INTRO_LINE = 'Today, we celebrate one such person.';

export default function SceneIntro({ onBegin }) {
  const shouldReduceMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(shouldReduceMotion ? 3 : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setStepIndex(3);
      return undefined;
    }

    if (stepIndex >= 3) return undefined;

    const delays = [2100, 2200, 2400];
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, 3));
    }, delays[stepIndex] ?? 2200);

    return () => clearTimeout(timer);
  }, [stepIndex, shouldReduceMotion]);

  const handleAdvanceTap = () => {
    if (stepIndex < 3) {
      setStepIndex((prev) => Math.min(prev + 1, 3));
    }
  };

  return (
    <motion.section
      key="scene-intro"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(10px)' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      onClick={handleAdvanceTap}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(1.5rem, 5vw, 3rem)',
        background:
          'radial-gradient(circle at 50% 42%, rgba(24, 18, 54, 0.65) 0%, rgba(5, 8, 22, 0.96) 52%, #020308 100%)',
        cursor: stepIndex < 3 ? 'pointer' : 'default',
        textAlign: 'center',
      }}
    >
      {/* Subtle ambient spotlight */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 'min(520px, 85vw)',
          height: 'min(520px, 85vw)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(212, 175, 55, 0.08) 0%, rgba(124, 58, 237, 0.05) 45%, transparent 72%)',
          filter: 'blur(30px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          maxWidth: '760px',
          width: '100%',
          minHeight: '220px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.75rem',
        }}
      >
        <AnimatePresence mode="wait">
          {stepIndex < 3 ? (
            <motion.p
              key={`intro-line-${stepIndex}`}
              initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif-luxury"
              style={{
                margin: 0,
                fontSize: 'clamp(1.75rem, 4.5vw, 3.15rem)',
                fontWeight: 400,
                lineHeight: 1.32,
                letterSpacing: '0.01em',
                color: 'rgba(253, 251, 247, 0.92)',
                textShadow: '0 4px 30px rgba(0, 0, 0, 0.7)',
              }}
            >
              {INTRO_LINES[stepIndex]}
            </motion.p>
          ) : (
            <motion.div
              key="intro-final"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2.25rem',
              }}
            >
              <motion.p
                className="font-serif-luxury gold-gradient-text"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.9, delay: 0.1 }}
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.95rem, 5vw, 3.5rem)',
                  fontWeight: 600,
                  lineHeight: 1.25,
                  letterSpacing: '0.015em',
                  filter: 'drop-shadow(0 0 28px rgba(212, 175, 55, 0.25))',
                }}
              >
                {FINAL_INTRO_LINE}
              </motion.p>

              <motion.button
                type="button"
                className="luxury-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onBegin();
                }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <span>BEGIN THE SURPRISE</span>
                <Sparkles size={18} strokeWidth={1.8} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle progress dots during the intro sequence */}
        <div
          aria-hidden="true"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '0.5rem',
            opacity: stepIndex < 3 ? 0.65 : 0,
            transition: 'opacity 0.5s ease',
          }}
        >
          {[0, 1, 2, 3].map((dot) => (
            <span
              key={dot}
              style={{
                width: dot === stepIndex ? '20px' : '6px',
                height: '6px',
                borderRadius: '999px',
                background:
                  dot === stepIndex
                    ? 'var(--gold-champagne)'
                    : 'rgba(253, 251, 247, 0.24)',
                transition: 'all 0.4s ease',
              }}
            />
          ))}
        </div>
      </div>

      {stepIndex < 3 && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.45 }}
          transition={{ delay: 1.2 }}
          style={{
            position: 'absolute',
            bottom: 'max(2rem, env(safe-area-inset-bottom))',
            fontSize: '0.75rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          Tap anywhere to continue
        </motion.span>
      )}
    </motion.section>
  );
}
