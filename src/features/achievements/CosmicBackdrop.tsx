import type { CSSProperties } from 'react';

interface StarPoint {
  x: number;
  y: number;
  size: number;
  opacity: number;
  delay: string;
  dur: string;
  tint: string;
}

// Deterministic multi-depth starfield (zero Math.random() flicker on re-renders)
const STARS: StarPoint[] = [
  { x: 6, y: 8, size: 1.5, opacity: 0.7, delay: '0s', dur: '4.6s', tint: '#f3f5fc' },
  { x: 14, y: 18, size: 2.2, opacity: 0.9, delay: '1.2s', dur: '5.4s', tint: '#d4e8ff' },
  { x: 22, y: 6, size: 1.2, opacity: 0.5, delay: '2.1s', dur: '3.9s', tint: '#f3f5fc' },
  { x: 29, y: 24, size: 1.6, opacity: 0.75, delay: '0.6s', dur: '4.8s', tint: '#ffd6cf' },
  { x: 37, y: 12, size: 1.3, opacity: 0.6, delay: '1.8s', dur: '5.1s', tint: '#f3f5fc' },
  { x: 46, y: 7, size: 2.6, opacity: 0.95, delay: '0.3s', dur: '6.2s', tint: '#bfeaff' },
  { x: 54, y: 19, size: 1.2, opacity: 0.45, delay: '2.8s', dur: '4.2s', tint: '#f3f5fc' },
  { x: 63, y: 10, size: 1.8, opacity: 0.8, delay: '1.1s', dur: '5.0s', tint: '#ffe3de' },
  { x: 72, y: 22, size: 1.4, opacity: 0.6, delay: '0.9s', dur: '4.4s', tint: '#f3f5fc' },
  { x: 81, y: 9, size: 2.4, opacity: 0.9, delay: '2.4s', dur: '5.9s', tint: '#cde4ff' },
  { x: 89, y: 16, size: 1.3, opacity: 0.55, delay: '1.5s', dur: '4.7s', tint: '#f3f5fc' },
  { x: 94, y: 28, size: 1.6, opacity: 0.7, delay: '0.2s', dur: '5.3s', tint: '#ffd2cb' },
  { x: 9, y: 36, size: 1.8, opacity: 0.75, delay: '1.9s', dur: '5.6s', tint: '#cde4ff' },
  { x: 19, y: 44, size: 1.2, opacity: 0.48, delay: '0.8s', dur: '4.1s', tint: '#f3f5fc' },
  { x: 33, y: 39, size: 2.0, opacity: 0.85, delay: '2.5s', dur: '6.0s', tint: '#f3f5fc' },
  { x: 48, y: 35, size: 1.3, opacity: 0.5, delay: '1.4s', dur: '4.5s', tint: '#ffe3de' },
  { x: 67, y: 41, size: 1.5, opacity: 0.65, delay: '0.4s', dur: '5.2s', tint: '#f3f5fc' },
  { x: 85, y: 38, size: 2.2, opacity: 0.88, delay: '2.2s', dur: '5.7s', tint: '#bfeaff' },
  { x: 5, y: 58, size: 1.4, opacity: 0.6, delay: '1.3s', dur: '4.9s', tint: '#f3f5fc' },
  { x: 17, y: 66, size: 2.1, opacity: 0.82, delay: '0.5s', dur: '5.8s', tint: '#ffd2cb' },
  { x: 28, y: 59, size: 1.2, opacity: 0.42, delay: '2.7s', dur: '4.3s', tint: '#f3f5fc' },
  { x: 44, y: 63, size: 1.6, opacity: 0.68, delay: '1.6s', dur: '5.0s', tint: '#cde4ff' },
  { x: 58, y: 54, size: 1.3, opacity: 0.52, delay: '0.7s', dur: '4.6s', tint: '#f3f5fc' },
  { x: 74, y: 61, size: 2.3, opacity: 0.9, delay: '2.0s', dur: '6.1s', tint: '#f3f5fc' },
  { x: 91, y: 57, size: 1.4, opacity: 0.58, delay: '1.0s', dur: '4.8s', tint: '#ffe3de' },
  { x: 12, y: 82, size: 1.6, opacity: 0.72, delay: '2.3s', dur: '5.5s', tint: '#bfeaff' },
  { x: 27, y: 89, size: 1.3, opacity: 0.5, delay: '0.1s', dur: '4.4s', tint: '#f3f5fc' },
  { x: 41, y: 79, size: 2.2, opacity: 0.86, delay: '1.7s', dur: '5.9s', tint: '#ffd2cb' },
  { x: 61, y: 86, size: 1.4, opacity: 0.62, delay: '2.6s', dur: '4.7s', tint: '#f3f5fc' },
  { x: 77, y: 81, size: 1.8, opacity: 0.78, delay: '0.9s', dur: '5.2s', tint: '#cde4ff' },
  { x: 88, y: 90, size: 1.5, opacity: 0.66, delay: '1.4s', dur: '4.9s', tint: '#f3f5fc' },
  { x: 95, y: 74, size: 1.2, opacity: 0.45, delay: '2.9s', dur: '4.2s', tint: '#f3f5fc' },
];

const PARTICLES = [
  { x: 18, y: 26, size: 5, dur: '10s', delay: '0s', bg: 'rgba(255, 134, 118, 0.28)' },
  { x: 78, y: 24, size: 6, dur: '12s', delay: '2s', bg: 'rgba(114, 213, 245, 0.22)' },
  { x: 64, y: 68, size: 5, dur: '11s', delay: '1s', bg: 'rgba(156, 118, 240, 0.24)' },
  { x: 32, y: 76, size: 4, dur: '9.5s', delay: '3s', bg: 'rgba(255, 134, 118, 0.22)' },
  { x: 86, y: 52, size: 4, dur: '13s', delay: '0.5s', bg: 'rgba(114, 213, 245, 0.2)' },
];

/**
 * Four-layer deep cosmic universe backdrop:
 * 1. Deep indigo/midnight/near-black base atmosphere
 * 2. Diffused violet, blue, and restrained coral nebula clouds
 * 3. Multi-depth twinkling starfield + subtle constellation geometry
 * 4. Gentle foreground ambient particles
 */
export function CosmicBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Layer 1: Base deep-space atmosphere */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 120% 75% at 50% 0%, var(--cs-base-mid) 0%, var(--cs-base-top) 54%, var(--cs-base-bot) 100%)',
        }}
      />

      {/* Layer 2: Soft diffused nebula clouds */}
      <div
        className="cs-nebula-drift absolute -top-[18%] -left-[12%] h-[62vh] w-[72vw] rounded-full blur-[80px]"
        style={{
          background:
            'radial-gradient(circle, var(--cs-nebula-violet) 0%, transparent 68%)',
        }}
      />
      <div
        className="cs-nebula-drift-alt absolute top-[18%] -right-[16%] h-[58vh] w-[66vw] rounded-full blur-[88px]"
        style={{
          background:
            'radial-gradient(circle, var(--cs-nebula-blue) 0%, transparent 70%)',
        }}
      />
      <div
        className="cs-nebula-drift absolute bottom-[4%] left-[12%] h-[48vh] w-[58vw] rounded-full blur-[90px]"
        style={{
          background:
            'radial-gradient(circle, var(--cs-nebula-coral) 0%, transparent 72%)',
        }}
      />

      {/* Layer 3: Subtle constellation lines + glowing star nodes */}
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-[0.22]"
      >
        <g stroke="rgba(164, 198, 255, 0.42)" strokeWidth="0.8" fill="none">
          <polyline points="110,140 190,115 265,165 320,120" />
          <polyline points="860,110 930,155 1010,130 1065,195" />
          <line x1="930" y1="155" x2="960" y2="235" />
          <polyline points="170,510 245,465 315,505 370,455" />
        </g>
        <g fill="rgba(220, 236, 255, 0.85)">
          <circle cx="110" cy="140" r="2.2" />
          <circle cx="190" cy="115" r="2.8" />
          <circle cx="265" cy="165" r="2" />
          <circle cx="320" cy="120" r="2.4" />
          <circle cx="860" cy="110" r="2.2" />
          <circle cx="930" cy="155" r="3" fill="rgba(255, 165, 152, 0.9)" />
          <circle cx="1010" cy="130" r="2.2" />
          <circle cx="1065" cy="195" r="2.5" />
          <circle cx="960" cy="235" r="1.8" />
          <circle cx="170" cy="510" r="2" />
          <circle cx="245" cy="465" r="2.6" />
          <circle cx="315" cy="505" r="2.1" />
          <circle cx="370" cy="455" r="2.5" />
        </g>
      </svg>

      {/* Distant twinkling star points */}
      {STARS.map((star, index) => (
        <span
          key={index}
          className="cs-twinkle absolute rounded-full"
          style={
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              backgroundColor: star.tint,
              boxShadow:
                star.size >= 2.2
                  ? `0 0 ${star.size * 3.5}px ${star.tint}`
                  : undefined,
              '--cs-delay': star.delay,
              '--cs-dur': star.dur,
            } as CSSProperties
          }
        />
      ))}

      {/* Layer 4: Subtle floating foreground particles */}
      {PARTICLES.map((p, index) => (
        <span
          key={index}
          className="cs-particle-float absolute rounded-full blur-[1.5px]"
          style={
            {
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.bg,
              '--cs-delay': p.delay,
              '--cs-dur': p.dur,
            } as CSSProperties
          }
        />
      ))}

      {/* Subtle atmospheric vignette for comfortable foreground legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 80% at 50% 45%, transparent 45%, rgba(4, 6, 16, 0.56) 100%)',
        }}
      />
    </div>
  );
}
