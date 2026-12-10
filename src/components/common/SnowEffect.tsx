import { useMemo } from 'react';

const ICONS = ['❄', '❄', '❄', '❄', '❄', '❅', '❅', '❆', '🎄', '⭐', '🎅', '✨'];

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export default function SnowEffect() {
  const flakes = useMemo(() => {
    return Array.from({ length: 38 }, (_, i) => ({
      id: i,
      icon: ICONS[Math.floor(Math.random() * ICONS.length)],
      left: rand(0, 100),       // %
      size: rand(10, 22),       // px
      duration: rand(6, 16),   // s
      delay: rand(-15, 0),     // s (negative = already mid-fall)
      drift: rand(-40, 40),    // px horizontal drift over fall
      opacity: rand(0.55, 0.95),
    }));
  }, []);

  return (
    <>
      <style>{`
        @keyframes snowfall {
          0%   { transform: translateY(-60px) translateX(0); opacity: 0; }
          5%   { opacity: 1; }
          95%  { opacity: 1; }
          100% { transform: translateY(110vh) translateX(var(--drift)); opacity: 0; }
        }
        .snow-flake {
          position: fixed;
          top: 0;
          pointer-events: none;
          user-select: none;
          z-index: 9999;
          animation: snowfall linear infinite;
          will-change: transform;
        }
      `}</style>
      {flakes.map(f => (
        <span
          key={f.id}
          className="snow-flake"
          style={{
            left: `${f.left}%`,
            fontSize: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            opacity: f.opacity,
            '--drift': `${f.drift}px`,
          } as React.CSSProperties}
        >
          {f.icon}
        </span>
      ))}
    </>
  );
}
