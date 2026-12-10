import { useMemo } from 'react';

// SVG 눈 결정체 경로 — 단일 path로 (subpath M 명령어 연결)
const FLAKE_SHAPES = [
  // 6갈래 + 짧은 가지
  'M0,-11 L0,11 M-9.5,-5.5 L9.5,5.5 M-9.5,5.5 L9.5,-5.5 M0,-11 L-2.8,-6.5 M0,-11 L2.8,-6.5 M0,11 L-2.8,6.5 M0,11 L2.8,6.5 M-9.5,-5.5 L-6.5,-8.5 M-9.5,-5.5 L-6.5,-2.5 M9.5,5.5 L6.5,8.5 M9.5,5.5 L6.5,2.5 M-9.5,5.5 L-6.5,8.5 M-9.5,5.5 L-6.5,2.5 M9.5,-5.5 L6.5,-8.5 M9.5,-5.5 L6.5,-2.5',
  // 6갈래 + 대각선
  'M0,-10 L0,10 M-8.7,-5 L8.7,5 M-8.7,5 L8.7,-5 M-4,-7.5 L4,7.5 M4,-7.5 L-4,7.5',
  // 단순 6갈래
  'M0,-10 L0,10 M-8.7,-5 L8.7,5 M-8.7,5 L8.7,-5 M0,-10 L-2.5,-5.5 M0,-10 L2.5,-5.5 M0,10 L-2.5,5.5 M0,10 L2.5,5.5',
];

const BG_ICONS = [
  { icon: '🎄', x: 2,  y: 68, size: 42, anim: 'float-slow', delay: 0 },
  { icon: '🎅', x: 87, y: 12, size: 36, anim: 'bounce-soft', delay: 0.6 },
  { icon: '🍭', x: 91, y: 58, size: 30, anim: 'float-fast', delay: 1.1 },
  { icon: '⭐', x: 5,  y: 18, size: 28, anim: 'spin-wobble', delay: 0.3 },
  { icon: '🎁', x: 48, y: 90, size: 34, anim: 'bounce-soft', delay: 1.5 },
  { icon: '🔔', x: 76, y: 80, size: 28, anim: 'swing', delay: 0 },
  { icon: '🦌', x: 18, y: 88, size: 32, anim: 'float-slow', delay: 0.9 },
  { icon: '🕯️', x: 94, y: 36, size: 26, anim: 'float-fast', delay: 0.5 },
];

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export default function SnowEffect() {
  const flakes = useMemo(() => Array.from({ length: 35 }, (_, i) => ({
    id: i,
    shape: FLAKE_SHAPES[i % FLAKE_SHAPES.length],
    left: rand(0, 100),
    size: rand(18, 40),
    duration: rand(7, 17),
    delay: rand(-17, 0),
    drift: rand(-55, 55),
    opacity: rand(0.55, 0.90),
    rotate: rand(0, 360),
    rotateDelta: rand(180, 360) * (Math.random() > 0.5 ? 1 : -1),
  })), []);

  return (
    <>
      <style>{`
        @keyframes snowfall {
          0%   { transform: translateY(-50px) translateX(0) rotate(var(--rot0)); opacity: 0; }
          6%   { opacity: var(--op); }
          94%  { opacity: var(--op); }
          100% { transform: translateY(110vh) translateX(var(--drift)) rotate(var(--rot1)); opacity: 0; }
        }
        .snow-crystal {
          position: fixed; top: 0;
          pointer-events: none; user-select: none;
          z-index: 9999;
          animation: snowfall linear infinite;
          will-change: transform, opacity;
          overflow: visible;
        }
        @keyframes float-slow  { 0%,100%{transform:translateY(0) scale(1)}    50%{transform:translateY(-14px) scale(1.07)} }
        @keyframes float-fast  { 0%,100%{transform:translateY(0) rotate(-6deg)} 50%{transform:translateY(-9px) rotate(6deg)} }
        @keyframes bounce-soft { 0%,100%{transform:translateY(0) scale(1)}    40%{transform:translateY(-18px) scale(1.12)} 60%{transform:translateY(-16px) scale(1.1)} }
        @keyframes swing       { 0%,100%{transform:rotate(-12deg)} 50%{transform:rotate(12deg)} }
        @keyframes spin-wobble { 0%{transform:rotate(0) scale(1)} 25%{transform:rotate(18deg) scale(1.1)} 75%{transform:rotate(-18deg) scale(0.93)} 100%{transform:rotate(0) scale(1)} }
        .bg-xmas { position:fixed; pointer-events:none; user-select:none; z-index:0; opacity:0.18; line-height:1; filter:drop-shadow(0 2px 8px rgba(0,0,0,0.10)); }
        .bg-xmas.float-slow  { animation: float-slow  4.4s ease-in-out infinite; }
        .bg-xmas.float-fast  { animation: float-fast  2.9s ease-in-out infinite; }
        .bg-xmas.bounce-soft { animation: bounce-soft 3.4s ease-in-out infinite; }
        .bg-xmas.swing       { animation: swing 2.6s ease-in-out infinite; transform-origin: top center; }
        .bg-xmas.spin-wobble { animation: spin-wobble 3.2s ease-in-out infinite; }
      `}</style>

      {BG_ICONS.map((item, i) => (
        <span key={`bg-${i}`} className={`bg-xmas ${item.anim}`}
          style={{ left: `${item.x}%`, top: `${item.y}%`, fontSize: `${item.size}px`, animationDelay: `${item.delay}s` }}>
          {item.icon}
        </span>
      ))}

      {flakes.map(f => (
        <svg key={f.id} className="snow-crystal"
          width={f.size} height={f.size} viewBox="-14 -14 28 28"
          style={{
            left: `${f.left}%`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            '--drift': `${f.drift}px`,
            '--op': f.opacity,
            '--rot0': `${f.rotate}deg`,
            '--rot1': `${f.rotate + f.rotateDelta}deg`,
          } as React.CSSProperties}
        >
          <path d={f.shape} stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" opacity={f.opacity} />
        </svg>
      ))}
    </>
  );
}
