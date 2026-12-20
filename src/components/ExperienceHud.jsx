import { Volume2, VolumeX } from 'lucide-react';

const SCENES = [
  { id: 1, label: 'Prelude' },
  { id: 2, label: 'Reveal' },
  { id: 3, label: 'Message' },
  { id: 4, label: 'Wish' },
  { id: 5, label: 'Tribute' },
];

export default function ExperienceHud({
  started,
  activeScene,
  isMuted,
  isMusicStarted,
  onToggleMute,
  onNavigateScene,
}) {
  const currentMeta = SCENES.find((s) => s.id === activeScene) || SCENES[0];

  return (
    <>
      {/* Top Bar: Scene Progress Pill (left) & Audio Toggle (right) */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding:
            'max(1rem, env(safe-area-inset-top)) clamp(1rem, 3.5vw, 2.2rem) 0.5rem',
          pointerEvents: 'none',
        }}
      >
        {/* Current Scene Indicator Pill */}
        <div
          aria-label={`Scene ${activeScene} of ${SCENES.length}: ${currentMeta.label}`}
          style={{
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 14px',
            borderRadius: '999px',
            border: '1px solid rgba(243, 229, 171, 0.2)',
            background: 'rgba(6, 10, 26, 0.65)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            fontSize: '0.74rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--gold-champagne)',
          }}
        >
          <span style={{ fontWeight: 600 }}>0{activeScene}</span>
          <span style={{ opacity: 0.4 }}>/</span>
          <span style={{ opacity: 0.55 }}>05</span>
          <span
            style={{
              width: '1px',
              height: '12px',
              background: 'rgba(243, 229, 171, 0.25)',
            }}
          />
          <span style={{ color: 'var(--warm-white)', opacity: 0.88 }}>
            {currentMeta.label}
          </span>
        </div>

        {/* Visible Mute / Unmute Button */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted || !isMusicStarted ? 'Unmute background music' : 'Mute background music'}
          title={isMuted || !isMusicStarted ? 'Play / Unmute Music' : 'Mute Music'}
          style={{
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '9px',
            minHeight: '42px',
            padding: '8px 16px',
            borderRadius: '999px',
            border: '1px solid rgba(243, 229, 171, 0.28)',
            background: 'rgba(6, 10, 26, 0.68)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            color: 'var(--gold-bright)',
            fontSize: '0.75rem',
            fontWeight: 500,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
            transition: 'border-color 0.25s ease, transform 0.25s ease',
          }}
        >
          {isMuted || !isMusicStarted ? (
            <>
              <VolumeX size={16} />
              <span>{isMusicStarted ? 'Muted' : 'Sound Off'}</span>
            </>
          ) : (
            <>
              <Volume2 size={16} />
              <span>Playing</span>
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-flex',
                  alignItems: 'flex-end',
                  gap: '2px',
                  height: '12px',
                }}
              >
                {[0, 0.2, 0.4].map((delay, i) => (
                  <span
                    key={i}
                    className="eq-bar"
                    style={{
                      width: '2px',
                      height: '100%',
                      borderRadius: '2px',
                      background: 'var(--gold-champagne)',
                      animationDelay: `${delay}s`,
                    }}
                  />
                ))}
              </span>
            </>
          )}
        </button>
      </header>

      {/* Interactive Scene Progress Dots (visible after Begin Surprise) */}
      {started && (
        <nav
          aria-label="Scene navigation"
          style={{
            position: 'fixed',
            right: 'clamp(0.75rem, 2.2vw, 1.75rem)',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 35,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 7px',
            borderRadius: '999px',
            border: '1px solid rgba(243, 229, 171, 0.14)',
            background: 'rgba(6, 10, 26, 0.48)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          {SCENES.map((scene) => {
            const isActive = scene.id === activeScene;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onNavigateScene(scene.id)}
                aria-label={`Go to scene ${scene.id}: ${scene.label}`}
                aria-current={isActive ? 'step' : undefined}
                title={`${scene.id}. ${scene.label}`}
                style={{
                  width: isActive ? '10px' : '7px',
                  height: isActive ? '24px' : '7px',
                  padding: 0,
                  border: 'none',
                  borderRadius: '999px',
                  background: isActive
                    ? 'linear-gradient(180deg, #fff1c1, #d4af37)'
                    : 'rgba(253, 251, 247, 0.28)',
                  boxShadow: isActive ? '0 0 12px rgba(243, 229, 171, 0.65)' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            );
          })}
        </nav>
      )}
    </>
  );
}
