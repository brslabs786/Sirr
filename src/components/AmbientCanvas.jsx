import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Lightweight unified HTML5 Canvas engine for:
 * - Floating champagne-gold dust particles
 * - Twinkling luxury starfield (intensified in Scene 5)
 * - Golden confetti explosions (triggered programmatically on Scene 2 / Cake Blow)
 */
const AmbientCanvas = forwardRef(function AmbientCanvas({ activeScene }, ref) {
  const canvasRef = useRef(null);
  const confettiRef = useRef([]);
  const shouldReduceMotion = useReducedMotion();

  useImperativeHandle(ref, () => ({
    launchConfetti(originXRatio = 0.5, originYRatio = 0.45, count = 110) {
      if (shouldReduceMotion) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const ox = w * originXRatio;
      const oy = h * originYRatio;

      const palette = [
        '#fff1c1',
        '#f3e5ab',
        '#d4af37',
        '#e6c86e',
        '#fdfbf7',
        '#c4b5fd',
      ];

      const actualCount = window.innerWidth < 640 ? Math.round(count * 0.65) : count;

      for (let i = 0; i < actualCount; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45;
        const speed = 3.5 + Math.random() * 8.5;
        confettiRef.current.push({
          x: ox + (Math.random() - 0.5) * 40,
          y: oy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          size: 4 + Math.random() * 6,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 1,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.18,
          isCircle: Math.random() > 0.72,
          gravity: 0.14 + Math.random() * 0.08,
          drag: 0.985,
        });
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const isMobile = width < 640;
    const dustCount = isMobile ? 28 : 54;
    const starCount = isMobile ? 45 : 95;

    const dustParticles = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.15 - Math.random() * 0.38,
      alpha: 0.18 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.4,
      baseAlpha: 0.18 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      speed: 0.012 + Math.random() * 0.025,
    }));

    let rafId = null;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const starBoost = activeScene === 5 ? 1.45 : activeScene === 2 ? 1.15 : 0.85;

      // 1. Twinkling stars
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        if (!shouldReduceMotion) s.phase += s.speed;
        const twinkle = 0.55 + 0.45 * Math.sin(s.phase);
        const alpha = Math.min(1, s.baseAlpha * twinkle * starBoost);
        ctx.fillStyle = `rgba(253, 251, 247, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Floating champagne golden dust
      for (let i = 0; i < dustParticles.length; i += 1) {
        const p = dustParticles[i];
        if (!shouldReduceMotion) {
          p.phase += 0.02;
          p.x += p.vx + Math.sin(p.phase) * 0.14;
          p.y += p.vy;

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const glow = p.alpha * (0.7 + 0.3 * Math.sin(p.phase));
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.5);
        grad.addColorStop(0, `rgba(255, 241, 193, ${glow})`);
        grad.addColorStop(0.5, `rgba(212, 175, 55, ${glow * 0.45})`);
        grad.addColorStop(1, 'rgba(212, 175, 55, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Confetti bursts
      const confetti = confettiRef.current;
      for (let i = confetti.length - 1; i >= 0; i -= 1) {
        const c = confetti[i];
        c.vx *= c.drag;
        c.vy = c.vy * c.drag + c.gravity;
        c.x += c.vx;
        c.y += c.vy;
        c.rotation += c.rotationSpeed;
        c.alpha -= 0.0068;

        if (c.alpha <= 0 || c.y > height + 40) {
          confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.color;
        if (c.isCircle) {
          ctx.beginPath();
          ctx.arc(0, 0, c.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-c.size / 2, -c.size * 0.28, c.size, c.size * 0.56);
        }
        ctx.restore();
      }

      if (!shouldReduceMotion || confetti.length > 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeScene, shouldReduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 2,
      }}
    />
  );
});

export default AmbientCanvas;
