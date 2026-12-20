import { motion } from 'framer-motion';
import { ChevronDown, Feather } from 'lucide-react';

const MESSAGE_PARAGRAPHS = [
  { text: 'Dear Kafi Sir,', style: 'salutation' },
  { text: 'Happy Birthday!', style: 'highlight' },
  {
    text: 'Learning English and working on my American accent has become a much more enjoyable journey because of your guidance.',
    style: 'body',
  },
  {
    text: 'Thank you for your patience, encouragement, and for sharing your knowledge with us.',
    style: 'body',
  },
  {
    text: "You don't just teach pronunciation; you inspire us to communicate with confidence.",
    style: 'body',
  },
  {
    text: 'May this new chapter of your life bring you endless happiness, success, good health, and countless beautiful moments.',
    style: 'body',
  },
  {
    text: 'Keep inspiring, keep smiling, and keep being amazing!',
    style: 'accent',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.34,
      delayChildren: 0.15,
    },
  },
};

const lineVariants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.78,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function SceneMessage({ onNext }) {
  return (
    <section
      id="scene-3"
      data-scene="3"
      className="scene-section"
      style={{
        background:
          'radial-gradient(circle at 20% 30%, rgba(91, 33, 182, 0.12) 0%, transparent 48%), radial-gradient(circle at 80% 70%, rgba(212, 175, 55, 0.08) 0%, transparent 50%)',
      }}
    >
      <div style={{ width: '100%', maxWidth: '760px', position: 'relative', zIndex: 4 }}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            marginBottom: '1.35rem',
            fontSize: '0.74rem',
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            color: 'var(--gold-champagne)',
          }}
        >
          <Feather size={14} />
          <span>A Personal Note</span>
        </motion.div>

        <motion.article
          className="luxury-glass"
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'relative',
            borderRadius: '28px',
            padding: 'clamp(1.45rem, 3.8vw, 2.75rem)',
            overflow: 'hidden',
          }}
        >
          {/* Subtle top gold accent line */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              left: '12%',
              right: '12%',
              height: '1px',
              background:
                'linear-gradient(90deg, transparent, rgba(243, 229, 171, 0.65), transparent)',
            }}
          />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'clamp(0.75rem, 1.7vw, 1.05rem)',
            }}
          >
            {MESSAGE_PARAGRAPHS.map((item, idx) => {
              if (item.style === 'salutation') {
                return (
                  <motion.p
                    key={idx}
                    variants={lineVariants}
                    className="font-serif-luxury"
                    style={{
                      margin: 0,
                      fontSize: 'clamp(1.6rem, 3.2vw, 2.15rem)',
                      fontWeight: 600,
                      color: 'var(--gold-champagne)',
                    }}
                  >
                    {item.text}
                  </motion.p>
                );
              }

              if (item.style === 'highlight') {
                return (
                  <motion.p
                    key={idx}
                    variants={lineVariants}
                    className="font-serif-luxury gold-gradient-text"
                    style={{
                      margin: 0,
                      fontSize: 'clamp(1.5rem, 3vw, 2rem)',
                      fontWeight: 600,
                      letterSpacing: '0.02em',
                    }}
                  >
                    {item.text}
                  </motion.p>
                );
              }

              if (item.style === 'accent') {
                return (
                  <motion.p
                    key={idx}
                    variants={lineVariants}
                    style={{
                      margin: '0.25rem 0 0 0',
                      fontSize: 'clamp(1rem, 2vw, 1.16rem)',
                      fontWeight: 500,
                      lineHeight: 1.75,
                      color: 'var(--gold-bright)',
                    }}
                  >
                    {item.text}
                  </motion.p>
                );
              }

              return (
                <motion.p
                  key={idx}
                  variants={lineVariants}
                  style={{
                    margin: 0,
                    fontSize: 'clamp(0.98rem, 1.9vw, 1.12rem)',
                    fontWeight: 300,
                    lineHeight: 1.8,
                    color: 'rgba(253, 251, 247, 0.88)',
                  }}
                >
                  {item.text}
                </motion.p>
              );
            })}

            <motion.div
              variants={lineVariants}
              style={{
                marginTop: '0.85rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid rgba(243, 229, 171, 0.14)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.2rem',
              }}
            >
              <span
                style={{
                  fontSize: '0.96rem',
                  color: 'var(--text-muted)',
                  fontStyle: 'italic',
                }}
              >
                With respect and gratitude,
              </span>
              <span
                className="font-serif-luxury"
                style={{
                  fontSize: 'clamp(1.5rem, 3vw, 1.95rem)',
                  fontWeight: 600,
                }}
              >
                <span className="gold-gradient-text">Raj</span>{' '}
                <span aria-hidden="true">❤️</span>
              </span>
            </motion.div>
          </motion.div>
        </motion.article>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginTop: '2.2rem',
          }}
        >
          <button
            type="button"
            className="luxury-btn"
            onClick={onNext}
            style={{ padding: '12px 26px', fontSize: '0.82rem' }}
          >
            <span>Make a Birthday Wish</span>
            <ChevronDown size={17} />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
