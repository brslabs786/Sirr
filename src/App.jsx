import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import AmbientCanvas from './components/AmbientCanvas';
import CursorGlow from './components/CursorGlow';
import ExperienceHud from './components/ExperienceHud';
import SceneIntro from './components/SceneIntro';
import SceneReveal from './components/SceneReveal';
import SceneMessage from './components/SceneMessage';
import SceneCake from './components/SceneCake';
import SceneFinal from './components/SceneFinal';
import { birthdayAudio } from './utils/birthdayAudio';

export default function App() {
  const [started, setStarted] = useState(false);
  const [activeScene, setActiveScene] = useState(1);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isMusicStarted, setIsMusicStarted] = useState(false);
  const [experienceKey, setExperienceKey] = useState(0);

  const canvasRef = useRef(null);

  const launchConfetti = useCallback((ox = 0.5, oy = 0.45, count = 110) => {
    canvasRef.current?.launchConfetti(ox, oy, count);
  }, []);

  const handleBeginSurprise = useCallback(async () => {
    if (!isMuted) {
      const ok = await birthdayAudio.start();
      if (ok) {
        setIsMusicStarted(true);
        birthdayAudio.playCelebrationChime();
      }
    }
    setStarted(true);
    setActiveScene(2);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [isMuted]);

  const handleToggleMute = useCallback(async () => {
    if (!isMusicStarted) {
      birthdayAudio.setMuted(false);
      const ok = await birthdayAudio.start();
      if (ok) {
        setIsMusicStarted(true);
        setIsMuted(false);
      }
      return;
    }
    const nextMuted = await birthdayAudio.toggleMute();
    setIsMuted(nextMuted);
  }, [isMusicStarted]);

  const scrollToScene = useCallback((sceneNumber) => {
    if (sceneNumber === 1) {
      setCandlesBlown(false);
      setStarted(false);
      setActiveScene(1);
      setExperienceKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    setActiveScene(sceneNumber);
    const el = document.getElementById(`scene-${sceneNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleReplay = useCallback(() => {
    setCandlesBlown(false);
    setStarted(false);
    setActiveScene(1);
    setExperienceKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Deterministic scroll-position tracker for Scenes 2-5
  useEffect(() => {
    if (!started) {
      setActiveScene(1);
      return undefined;
    }

    const sectionIds = ['scene-2', 'scene-3', 'scene-4', 'scene-5'];
    let rafId = null;

    const updateActiveScene = () => {
      rafId = null;
      const focusY = window.innerHeight * 0.45;
      let bestScene = 2;
      let bestDistance = Infinity;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const sceneNum = Number(el.getAttribute('data-scene'));

        if (rect.top <= focusY && rect.bottom >= focusY) {
          bestScene = sceneNum;
          bestDistance = 0;
          break;
        }

        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - focusY);
        if (dist < bestDistance) {
          bestDistance = dist;
          bestScene = sceneNum;
        }
      }

      setActiveScene(bestScene);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateActiveScene);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateActiveScene();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [started, experienceKey]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={{
          position: 'relative',
          minHeight: '100dvh',
          width: '100%',
          overflowX: 'clip',
        }}
      >
        <CursorGlow />
        <AmbientCanvas ref={canvasRef} activeScene={activeScene} />

        <ExperienceHud
          started={started}
          activeScene={activeScene}
          isMuted={isMuted}
          isMusicStarted={isMusicStarted}
          onToggleMute={handleToggleMute}
          onNavigateScene={scrollToScene}
        />

        <AnimatePresence mode="wait">
          {!started ? (
            <SceneIntro
              key={`intro-${experienceKey}`}
              onBegin={handleBeginSurprise}
            />
          ) : (
            <motion.main
              key={`experience-${experienceKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              style={{ position: 'relative', zIndex: 3 }}
            >
              <SceneReveal
                onCelebrationBurst={launchConfetti}
                onNext={() => scrollToScene(3)}
              />
              <SceneMessage onNext={() => scrollToScene(4)} />
              <SceneCake
                candlesBlown={candlesBlown}
                onBlowCandles={() => setCandlesBlown(true)}
                onRelightCandles={() => setCandlesBlown(false)}
                onCelebrationBurst={launchConfetti}
                onNext={() => scrollToScene(5)}
              />
              <SceneFinal onReplay={handleReplay} />
            </motion.main>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
