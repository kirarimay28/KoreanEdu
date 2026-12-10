import { useMemo } from 'react';

// SVG 눈 결정체 경로 (3종류)
const FLAKE_PATHS = [
  // 6갈래 눈 결정
  `M0,-9 L0,9 M-7.8,-4.5 L7.8,4.5 M-7.8,4.5 L7.8,-4.5
   M0,-9 L-2,-6 M0,-9 L2,-6
   M0,9 L-2,6 M0,9 L2,6
   M-7.8,-4.5 L-5.5,-6.3 M-7.8,-4.5 L-5.5,-2.5
   M7.8,4.5 L5.5,6.3 M7.8,4.5 L5.5,2.5
   M-7.8,4.5 L-5.5,6.3 M-7.8,4.5 L-5.5,2.5
   M7.8,-4.5 L5.5,-6.3 M7.8,-4.5 L5.5,-2.5`,
  // 단순 6갈래
  `M0,-8 L0,8 M-6.9,-4 L6.9,4 M-6.9,4 L6.9,-4
   M0,-8 L-1.8,-4.5 M0,-8 L1.8,-4.5
   M0,8 L-1.8,4.5 M0,8 L1.8,4.5
   M-6.9,-4 L-4.5,-6 M-6.9,-4 L-4.5,-2
   M6.9,4 L4.5,6 M6.9,4 L4.5,2
   M-6.9,4 L-4.5,6 M-6.9,4 L-4.5,2
   M6.9,-4 L4.5,-6 M6.9,-4 L4.5,-2`,
  // 작고 단순한 별형
  `M0,-7 L0,7 M-6,-3.5 L6,3.5 M-6,3.5 L6,-3.5
   M-3,-5.2 L3,5.2 M3,-5.2 L-3,5.2`,
];

// 배경 고정 아이콘 (위치, 크기, 애니 종류)
const BG_ICONS = [
  { icon: '🎄', x: 3,  y: 72, size: 36, anim: 'float-slow' },
  { icon: '🎅', x: 88, y: 15, size: 32, anim: 'bounce-soft' },
  { icon: '🍭', x: 92, y: 60, size: 28, anim: 'float-fast' },
  { icon: '⭐', x: 6,  y: 20, size: 26, anim: 'spin-wobble' },
  { icon: '🎁', x: 50, y: 88, size: 30, anim: 'bounce-soft' },
  { icon: '🔔', x: 78, y: 82, size: 26, anim: 'swing' },
  { icon: '🦌', x: 20, y: 90, size: 28, anim: 'float-slow' },
  { icon: '🕯️', x: 94, y: 38, size: 24, anim: 'float-fast' },
];

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export default function SnowEffect() {
  const flakes = useMemo(() => Array.from({ length: 32 }, (_, i) => ({
    id: i,
    path: FLAKE_PATHS[i % FLAKE_PATHS.length],
    left: rand(0, 100),
    size: rand(14, 32),
    duration: rand(7, 18),
    delay: rand(-18, 0),
    drift: rand(-50, 50),
    opacity: rand(0.25, 0.65),
    rotate: rand(0, 360),
    rotateSpeed: rand(4, 14),
  })), []);

  return (
    <>
      <style>{`
        /* ── 낙하 ── */
        @keyframes snowfall {
          0%   { transform: translateY(-50px) translateX(0) rotate(var(--rot0)); opacity: 0; }
          6%   { opacity: var(--op); }
          94%  { opacity: var(--op); }
          100% { transform: translateY(110vh) translateX(var(--drift)) rotate(var(--rot1)); opacity: 0; }
        }
        .snow-flake {
          position: fixed;
          top: 0;
          pointer-events: none;
          user-select: none;
          z-index: 9999;
          animation: snowfall linear infinite;
          will-change: transform, opacity;
        }

        /* ── 배경 아이콘 애니메이션 ── */
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%       { transform: translateY(-12px) scale(1.05); }
        }
        @keyframes float-fast {
          0%, 100% { transform: translateY(0px) rotate(-5deg); }
          50%       { transform: translateY(-8px) rotate(5deg); }
        }
        @keyframes bounce-soft {
          0%, 100% { transform: translateY(0px) scale(1); }
          40%       { transform: translateY(-16px) scale(1.1); }
          60%       { transform: translateY(-14px) scale(1.1); }
        }
        @keyframes swing {
          0%, 100% { transform: rotate(-10deg); }
          50%       { transform: rotate(10deg); }
        }
        @keyframes spin-wobble {
          0%   { transform: rotate(0deg) scale(1); }
          25%  { transform: rotate(15deg) scale(1.08); }
          75%  { transform: rotate(-15deg) scale(0.95); }
          100% { transform: rotate(0deg) scale(1); }
        }
        .bg-xmas-icon {
          position: fixed;
          pointer-events: none;
          user-select: none;
          z-index: 0;
          opacity: 0.18;
          line-height: 1;
          filter: drop-shadow(0 2px 6px rgba(0,0,0,0.12));
        }
        .bg-xmas-icon.float-slow  { animation: float-slow  4.2s ease-in-out infinite; }
        .bg-xmas-icon.float-fast  { animation: float-fast  2.8s ease-in-out infinite; }
        .bg-xmas-icon.bounce-soft { animation: bounce-soft 3.5s ease-in-out infinite; }
        .bg-xmas-icon.swing       { animation: swing       2.5s ease-in-out infinite; transform-origin: top center; }
        .bg-xmas-icon.spin-wobble { animation: spin-wobble 3.0s ease-in-out infinite; }
      `}</style>

      {/* 배경 크리스마스 아이콘 */}
      {BG_ICONS.map((item, i) => (
        <span
          key={`bg-${i}`}
          className={`bg-xmas-icon ${item.anim}`}
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            fontSize: `${item.size}px`,
          }}
        >
          {item.icon}
        </span>
      ))}

      {/* 낙하 눈 결정체 */}
      {flakes.map(f => (
        <svg
          key={f.id}
          className="snow-flake"
          width={f.size}
          height={f.size}
          viewBox="-12 -12 24 24"
          style={{
            left: `${f.left}%`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            '--drift': `${f.drift}px`,
            '--op': f.opacity,
            '--rot0': `${f.rotate}deg`,
            '--rot1': `${f.rotate + (f.rotateSpeed > 9 ? 360 : -360)}deg`,
          } as React.CSSProperties}
        >
          <g stroke="white" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity={f.opacity}>
            {f.path.split('M').filter(Boolean).map((seg, si) => (
              <path key={si} d={`M${seg}`} />
            ))}
          </g>
        </svg>
      ))}
    </>
  );
}
