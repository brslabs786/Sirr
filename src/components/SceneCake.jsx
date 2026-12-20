import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Cake, ChevronDown, Mic, MicOff, RotateCcw, Sparkles, Star } from 'lucide-react';
import { birthdayAudio } from '../utils/birthdayAudio';

const CANDLES = [
  { id: 0, left: '24%', height: 48, topOffset: 6, stripe: 'gold' },
  { id: 1, left: '37%', height: 54, topOffset: 2, stripe: 'ivory' },
  { id: 2, left: '50%', height: 60, topOffset: 0, stripe: 'gold' },
  { id: 3, left: '63%', height: 54, topOffset: 2, stripe: 'ivory' },
  { id: 4, left: '76%', height: 48, topOffset: 6, stripe: 'gold' },
];

export default function SceneCake({
  candlesBlown,
  onBlowCandles,
  onRelightCandles,
  onCelebrationBurst,
  onNext,
}) {
  const shouldReduceMotion = useReducedMotion();
  const smokeCanvasRef = useRef(null);
  const smokeParticlesRef = useRef([]);
  const [micActive, setMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState('');

  const micStreamRef = useRef(null);
  const micAudioCtxRef = useRef(null);
  const micRafRef = useRef(null);

  const stopMic = useCallback(() => {
    if (micRafRef.current) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (micAudioCtxRef.current) {
      micAudioCtxRef.current.close().catch(() => {});
      micAudioCtxRef.current = null;
    }
    setMicActive(false);
    setMicLevel(0);
  }, []);

  useEffect(() => () => stopMic(), [stopMic]);

  const spawnSmoke = useCallback(() => {
    const canvas = smokeCanvasRef.current;
    if (!canvas || shouldReduceMotion) return;
    const width = canvas.width;
    const baseY = canvas.height * 0.72;

    CANDLES.forEach((candle) => {
      const pct = parseFloat(candle.left) / 100;
      const cx = width * pct;
      const cy = baseY + candle.topOffset * 0.6;
      for (let i = 0; i < 14; i += 1) {
        smokeParticlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 6,
          y: cy,
          vx: (Math.random() - 0.5) * 0.65,
          vy: -0.9 - Math.random() * 1.15,
          radius: 4 + Math.random() * 7,
          alpha: 0.48 + Math.random() * 0.25,
          wobble: Math.random() * Math.PI * 2,
          delay: i * 3,
        });
      }
    });
  }, [shouldReduceMotion]);

  // Smoke particle animation loop
  useEffect(() => {
    const canvas = smokeCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = null;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = smokeParticlesRef.current;

      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        if (p.delay > 0) {
          p.delay -= 1;
          continue;
        }
        p.wobble += 0.06;
        p.x += p.vx + Math.sin(p.wobble) * 0.42;
        p.y += p.vy;
        p.radius += 0.16;
        p.alpha -= 0.0055;

        if (p.alpha <= 0) {
          list.splice(i, 1);
          continue;
        }

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, `rgba(243, 229, 171, ${p.alpha * 0.55})`);
        grad.addColorStop(0.45, `rgba(210, 214, 230, ${p.alpha * 0.42})`);
        grad.addColorStop(1, 'rgba(210, 214, 230, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    render();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const triggerBlowOut = useCallback(() => {
    if (candlesBlown) return;
    stopMic();
    spawnSmoke();
    birthdayAudio.playExtinguishSound();
    window.setTimeout(() => {
      birthdayAudio.playCelebrationChime();
    }, 280);
    onBlowCandles();
    onCelebrationBurst?.(0.5, 0.45, 135);
  }, [candlesBlown, onBlowCandles, onCelebrationBurst, spawnSmoke, stopMic]);

  const toggleMicrophone = async () => {
    setMicError('');
    if (micActive) {
      stopMic();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone blowing is unavailable on this browser. Please tap the button above!');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      micStreamRef.current = stream;
      micAudioCtxRef.current = audioCtx;
      setMicActive(true);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let sustainedFrames = 0;

      const listen = () => {
        analyser.getByteFrequencyData(dataArray);
        // Focus on lower/mid frequencies characteristic of breath/air into a mic
        let sum = 0;
        const bins = Math.min(28, dataArray.length);
        for (let i = 0; i < bins; i += 1) {
          sum += dataArray[i];
        }
        const avg = sum / bins;
        const normalized = Math.min(1, avg / 135);
        setMicLevel(normalized);

        if (avg > 68) {
          sustainedFrames += 1;
        } else {
          sustainedFrames = Math.max(0, sustainedFrames - 1);
        }

        if (sustainedFrames >= 5) {
          triggerBlowOut();
          return;
        }

        micRafRef.current = requestAnimationFrame(listen);
      };

      listen();
    } catch {
      setMicError('Microphone permission was declined — you can use the button above anytime.');
      stopMic();
    }
  };

  return (
    <section
      id="scene-4"
      data-scene="4"
      className="scene-section"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(212, 175, 55, 0.1) 0%, rgba(91, 33, 182, 0.09) 38%, transparent 72%)',
      }}
    >
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          maxWidth: '720px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '0.85rem',
            fontSize: '0.74rem',
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            color: 'var(--gold-champagne)',
          }}
        >
          <Sparkles size={14} />
          <span>Make A Wish</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8 }}
          className="font-serif-luxury"
          style={{
            margin: '0 0 2.2rem 0',
            fontSize: 'clamp(1.75rem, 4.2vw, 2.75rem)',
            fontWeight: 500,
            color: 'var(--warm-white)',
            lineHeight: 1.25,
          }}
        >
          A little birthday wish before you go...
        </motion.h2>

        {/* 3D Layered Luxury Cake Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'relative',
            width: 'min(340px, 88vw)',
            height: '320px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            marginBottom: '2rem',
            userSelect: 'none',
          }}
        >
          {/* Ambient candle glow behind cake */}
          <motion.div
            aria-hidden="true"
            animate={{
              opacity: candlesBlown ? 0.14 : [0.55, 0.78, 0.55],
              scale: candlesBlown ? 0.85 : [1, 1.05, 1],
            }}
            transition={{ duration: 3, repeat: candlesBlown ? 0 : Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              top: '18px',
              width: '260px',
              height: '180px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255, 210, 120, 0.36) 0%, rgba(212, 175, 55, 0.12) 45%, transparent 72%)',
              filter: 'blur(22px)',
              pointerEvents: 'none',
            }}
          />

          {/* Floating decorative golden stars around the cake */}
          {[
            { top: '28px', left: '12px', size: 14, delay: 0 },
            { top: '52px', right: '14px', size: 16, delay: 0.7 },
            { top: '120px', left: '0px', size: 11, delay: 1.2 },
            { top: '115px', right: '2px', size: 12, delay: 0.4 },
          ].map((s, idx) => (
            <motion.div
              key={idx}
              aria-hidden="true"
              animate={
                shouldReduceMotion
                  ? {}
                  : { y: [-6, 7, -6], opacity: [0.45, 0.95, 0.45], rotate: [0, 15, 0] }
              }
              transition={{ duration: 3.8 + idx * 0.4, repeat: Infinity, delay: s.delay }}
              style={{
                position: 'absolute',
                top: s.top,
                left: s.left,
                right: s.right,
                color: 'var(--gold-champagne)',
                pointerEvents: 'none',
                filter: 'drop-shadow(0 0 8px rgba(243, 229, 171, 0.5))',
              }}
            >
              <Star size={s.size} fill="currentColor" strokeWidth={1} />
            </motion.div>
          ))}

          {/* Smoke Canvas positioned above candles */}
          <canvas
            ref={smokeCanvasRef}
            width={340}
            height={170}
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '-18px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '100%',
              height: '170px',
              pointerEvents: 'none',
              zIndex: 8,
            }}
          />

          {/* Candles Row */}
          <div
            style={{
              position: 'relative',
              width: '188px',
              height: '82px',
              marginBottom: '-12px',
              zIndex: 6,
            }}
          >
            {CANDLES.map((candle) => (
              <div
                key={candle.id}
                style={{
                  position: 'absolute',
                  left: candle.left,
                  bottom: 0,
                  transform: `translateX(-50%) translateY(${candle.topOffset}px)`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                {/* Animated Flame */}
                <AnimatePresence>
                  {!candlesBlown && (
                    <motion.div
                      key={`flame-${candle.id}`}
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.1, y: -10 }}
                      transition={{ duration: 0.35 }}
                      style={{
                        position: 'relative',
                        width: '18px',
                        height: '28px',
                        marginBottom: '-2px',
                      }}
                    >
                      {/* Warm halo */}
                      <div
                        style={{
                          position: 'absolute',
                          left: '50%',
                          bottom: '2px',
                          transform: 'translateX(-50%)',
                          width: '26px',
                          height: '26px',
                          borderRadius: '50%',
                          background: 'rgba(255, 196, 86, 0.48)',
                          filter: 'blur(6px)',
                        }}
                      />
                      {/* Outer teardrop flame */}
                      <div
                        className="candle-flame"
                        style={{
                          position: 'absolute',
                          left: '50%',
                          bottom: '2px',
                          width: '12px',
                          height: '22px',
                          borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%',
                          background:
                            'linear-gradient(to top, #f59e0b 0%, #fde047 58%, #ffffff 100%)',
                          boxShadow: '0 0 14px rgba(251, 191, 36, 0.85)',
                        }}
                      />
                      {/* Bright inner core */}
                      <div
                        style={{
                          position: 'absolute',
                          left: '50%',
                          bottom: '4px',
                          transform: 'translateX(-50%)',
                          width: '5px',
                          height: '10px',
                          borderRadius: '50%',
                          background: '#ffffff',
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Wick */}
                <div
                  style={{
                    width: '2px',
                    height: '6px',
                    background: candlesBlown ? '#4b5563' : '#2a1a0a',
                    borderRadius: '2px',
                  }}
                />

                {/* Candle Body */}
                <div
                  style={{
                    width: '11px',
                    height: `${candle.height}px`,
                    borderRadius: '4px 4px 2px 2px',
                    background:
                      candle.stripe === 'gold'
                        ? 'repeating-linear-gradient(135deg, #f3e5ab 0px, #f3e5ab 5px, #b68a22 5px, #b68a22 9px)'
                        : 'repeating-linear-gradient(135deg, #fdfbf7 0px, #fdfbf7 5px, #d4af37 5px, #d4af37 8px)',
                    boxShadow:
                      'inset -3px 0 5px rgba(0, 0, 0, 0.28), inset 2px 0 4px rgba(255, 255, 255, 0.45), 0 2px 6px rgba(0,0,0,0.45)',
                  }}
                />
              </div>
            ))}
          </div>

          {/* TOP TIER (3D Cylinder) */}
          <div
            style={{
              position: 'relative',
              width: '172px',
              height: '58px',
              borderRadius: '18px 18px 14px 14px',
              background:
                'linear-gradient(90deg, #1b1536 0%, #31255a 28%, #221b42 62%, #110c24 100%)',
              boxShadow:
                'inset 0 8px 14px rgba(243, 229, 171, 0.14), 0 12px 24px rgba(0, 0, 0, 0.5)',
              border: '1px solid rgba(243, 229, 171, 0.28)',
              zIndex: 5,
            }}
          >
            {/* Top elliptic icing surface */}
            <div
              style={{
                position: 'absolute',
                top: '-7px',
                left: '-1px',
                right: '-1px',
                height: '16px',
                borderRadius: '50%',
                background:
                  'linear-gradient(90deg, #c59b27 0%, #fff1c1 42%, #d4af37 78%, #8f6b14 100%)',
                boxShadow: 'inset 0 2px 4px rgba(255, 255, 255, 0.45)',
              }}
            />
            {/* Gold glaze drips */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '5px',
                left: '14px',
                right: '14px',
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              {[16, 24, 13, 22, 15, 20].map((h, i) => (
                <span
                  key={i}
                  style={{
                    width: '12px',
                    height: `${h}px`,
                    borderRadius: '0 0 8px 8px',
                    background: 'linear-gradient(180deg, #f3e5ab 0%, #b68a22 100%)',
                    opacity: 0.9,
                  }}
                />
              ))}
            </div>
          </div>

          {/* MIDDLE TIER (3D Cylinder) */}
          <div
            style={{
              position: 'relative',
              width: '234px',
              height: '66px',
              marginTop: '-10px',
              borderRadius: '20px 20px 16px 16px',
              background:
                'linear-gradient(90deg, #0b1028 0%, #1d2958 32%, #131b3d 65%, #070b1b 100%)',
              boxShadow:
                'inset 0 10px 16px rgba(243, 229, 171, 0.12), 0 14px 28px rgba(0, 0, 0, 0.58)',
              border: '1px solid rgba(243, 229, 171, 0.24)',
              zIndex: 4,
            }}
          >
            {/* Top ellipse rim */}
            <div
              style={{
                position: 'absolute',
                top: '-7px',
                left: 0,
                right: 0,
                height: '16px',
                borderRadius: '50%',
                background:
                  'linear-gradient(90deg, #182147 0%, #2c3a75 40%, #141c3d 100%)',
                borderTop: '1px solid rgba(243, 229, 171, 0.35)',
              }}
            />
            {/* Champagne pearl trim */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                bottom: '7px',
                left: '16px',
                right: '16px',
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              {Array.from({ length: 13 }).map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle at 30% 30%, #fff8dc, #c59b27)',
                    boxShadow: '0 0 6px rgba(243, 229, 171, 0.4)',
                  }}
                />
              ))}
            </div>
          </div>

          {/* BOTTOM TIER (3D Cylinder) */}
          <div
            style={{
              position: 'relative',
              width: '296px',
              height: '76px',
              marginTop: '-12px',
              borderRadius: '22px 22px 18px 18px',
              background:
                'linear-gradient(90deg, #070b1d 0%, #172044 30%, #0f1633 64%, #050814 100%)',
              boxShadow:
                'inset 0 10px 18px rgba(255, 241, 193, 0.1), 0 18px 36px rgba(0, 0, 0, 0.72)',
              border: '1px solid rgba(212, 175, 55, 0.32)',
              zIndex: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Top ellipse rim */}
            <div
              style={{
                position: 'absolute',
                top: '-8px',
                left: 0,
                right: 0,
                height: '18px',
                borderRadius: '50%',
                background:
                  'linear-gradient(90deg, #101733 0%, #243164 42%, #0d1329 100%)',
                borderTop: '1px solid rgba(243, 229, 171, 0.32)',
              }}
            />
            {/* Gold foil band */}
            <div
              style={{
                width: '86%',
                height: '1px',
                marginTop: '10px',
                background:
                  'linear-gradient(90deg, transparent, rgba(243, 229, 171, 0.75), transparent)',
              }}
            />
          </div>

          {/* Luxury Gold Pedestal Stand */}
          <div
            aria-hidden="true"
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginTop: '-8px',
              zIndex: 2,
            }}
          >
            {/* Plate */}
            <div
              style={{
                width: '322px',
                height: '18px',
                borderRadius: '50%',
                background:
                  'linear-gradient(90deg, #8b6914 0%, #f3e5ab 35%, #d4af37 65%, #73550d 100%)',
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.75)',
              }}
            />
            {/* Stem */}
            <div
              style={{
                width: '44px',
                height: '24px',
                marginTop: '-4px',
                background: 'linear-gradient(90deg, #73550d 0%, #f3e5ab 42%, #8b6914 100%)',
                clipPath: 'polygon(12% 0%, 88% 0%, 100% 100%, 0% 100%)',
              }}
            />
            {/* Base */}
            <div
              style={{
                width: '126px',
                height: '12px',
                marginTop: '-2px',
                borderRadius: '50%',
                background: 'linear-gradient(90deg, #73550d 0%, #f3e5ab 45%, #73550d 100%)',
                boxShadow: '0 10px 28px rgba(0, 0, 0, 0.85)',
              }}
            />
          </div>
        </motion.div>

        {/* Interactive Controls / Wish Reveal */}
        <AnimatePresence mode="wait">
          {!candlesBlown ? (
            <motion.div
              key="cake-controls"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.9rem',
              }}
            >
              <button
                type="button"
                className="luxury-btn"
                onClick={triggerBlowOut}
              >
                <span>BLOW THE CANDLES</span>
                <Cake size={18} />
              </button>

              <button
                type="button"
                onClick={toggleMicrophone}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  minHeight: '40px',
                  padding: '8px 16px',
                  borderRadius: '999px',
                  border: '1px solid rgba(243, 229, 171, 0.22)',
                  background: micActive
                    ? 'rgba(212, 175, 55, 0.16)'
                    : 'rgba(13, 20, 48, 0.45)',
                  color: micActive ? 'var(--gold-bright)' : 'var(--text-muted)',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                }}
              >
                {micActive ? <Mic size={15} /> : <MicOff size={15} />}
                <span>
                  {micActive
                    ? 'Listening... blow softly toward your mic'
                    : 'Or blow using your microphone'}
                </span>
              </button>

              {micActive && (
                <div
                  aria-hidden="true"
                  style={{
                    width: '180px',
                    height: '4px',
                    borderRadius: '999px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.round(micLevel * 100)}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #d4af37, #fff1c1)',
                      transition: 'width 0.08s linear',
                    }}
                  />
                </div>
              )}

              {micError && (
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.78rem',
                    color: 'rgba(253, 251, 247, 0.62)',
                    maxWidth: '340px',
                  }}
                >
                  {micError}
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="wish-granted"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1.4rem',
              }}
            >
              <p
                className="font-serif-luxury gold-shimmer-text"
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.65rem, 4vw, 2.55rem)',
                  fontWeight: 600,
                  lineHeight: 1.3,
                  filter: 'drop-shadow(0 0 22px rgba(212, 175, 55, 0.35))',
                }}
              >
                May all your wishes come true, Kafi Sir!
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                }}
              >
                <button
                  type="button"
                  onClick={onRelightCandles}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    minHeight: '44px',
                    padding: '10px 18px',
                    borderRadius: '999px',
                    border: '1px solid rgba(243, 229, 171, 0.25)',
                    background: 'rgba(13, 20, 48, 0.5)',
                    color: 'var(--text-muted)',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  <RotateCcw size={14} />
                  <span>Relight Candles</span>
                </button>

                <button
                  type="button"
                  className="luxury-btn"
                  onClick={onNext}
                  style={{ padding: '12px 26px', fontSize: '0.82rem' }}
                >
                  <span>Final Surprise</span>
                  <ChevronDown size={17} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
