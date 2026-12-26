interface CoralBadgeArtProps {
  threshold: number;
  earned: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_PX = {
  sm: 64,
  md: 86,
  lg: 128,
};

/**
 * Bespoke collectible coral SVG badge artwork.
 * Every milestone threshold has a distinct celestial motif while sharing one unified
 * coral-to-rose palette and glowing collectible identity.
 */
export function CoralBadgeArt({
  threshold,
  earned,
  size = 'md',
  className = '',
}: CoralBadgeArtProps) {
  const px = SIZE_PX[size];
  const uid = `cb_${threshold}_${earned ? 'e' : 'l'}_${size}`;

  const renderMotif = () => {
    const strokeMain = earned ? `url(#${uid}_grad)` : 'rgba(176, 186, 212, 0.42)';
    const fillSoft = earned ? `url(#${uid}_fill)` : 'rgba(148, 160, 192, 0.1)';
    const highlight = earned ? '#ffe4df' : 'rgba(196, 206, 232, 0.32)';
    const accent = earned ? '#ff7f70' : 'rgba(162, 174, 204, 0.35)';

    if (threshold === 1) {
      // First Memory: single radiant spark prism
      return (
        <>
          <circle cx="50" cy="50" r="24" fill={fillSoft} stroke={strokeMain} strokeWidth="1.2" opacity="0.7" />
          <path
            d="M50 18 L56 44 L82 50 L56 56 L50 82 L44 56 L18 50 L44 44 Z"
            fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.18)'}
            stroke={strokeMain}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="50" r="4.5" fill={highlight} />
        </>
      );
    }

    if (threshold === 3) {
      // Growing Circle: trio star cluster linked in a delicate triangle
      return (
        <>
          <polygon
            points="50,24 74,66 26,66"
            fill={fillSoft}
            stroke={strokeMain}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="50" r="28" fill="none" stroke={strokeMain} strokeWidth="0.9" strokeDasharray="3 4" />
          {[
            [50, 24, 6.2],
            [74, 66, 5.2],
            [26, 66, 5.2],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={earned ? `url(#${uid}_core)` : 'rgba(162,174,204,0.28)'} stroke={highlight} strokeWidth="1" />
          ))}
          <circle cx="50" cy="50" r="3" fill={highlight} opacity="0.85" />
        </>
      );
    }

    if (threshold === 5) {
      // Familiar Faces: five-point star bloom inside soft halo
      return (
        <>
          <circle cx="50" cy="50" r="31" fill={fillSoft} stroke={strokeMain} strokeWidth="1.2" />
          <path
            d="M50 18 L58 39 L80 39 L62 53 L69 75 L50 62 L31 75 L38 53 L20 39 L42 39 Z"
            fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.2)'}
            stroke={strokeMain}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="49" r="5" fill={highlight} />
        </>
      );
    }

    if (threshold === 10) {
      // Circle of Ten: ringed orbital diamond with 10 micro star points
      const dots = Array.from({ length: 10 }, (_, i) => {
        const angle = (i * Math.PI * 2) / 10 - Math.PI / 2;
        return { x: 50 + Math.cos(angle) * 32, y: 50 + Math.sin(angle) * 32 };
      });
      return (
        <>
          <circle cx="50" cy="50" r="32" fill="none" stroke={strokeMain} strokeWidth="1.2" opacity="0.7" />
          <polygon
            points="50,24 72,50 50,76 28,50"
            fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.18)'}
            stroke={strokeMain}
            strokeWidth="1.6"
          />
          <circle cx="50" cy="50" r="8" fill={highlight} opacity={earned ? 0.92 : 0.4} />
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r="2.1" fill={accent} />
          ))}
        </>
      );
    }

    if (threshold === 20) {
      // Twenty Connections: tilted celestial orbit ring over hexagonal core
      return (
        <>
          <ellipse cx="50" cy="50" rx="38" ry="15" transform="rotate(-24 50 50)" fill="none" stroke={strokeMain} strokeWidth="1.6" />
          <ellipse cx="50" cy="50" rx="36" ry="13" transform="rotate(24 50 50)" fill="none" stroke={strokeMain} strokeWidth="1" opacity="0.65" />
          <polygon
            points="50,24 72,37 72,63 50,76 28,63 28,37"
            fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.18)'}
            stroke={strokeMain}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M50 36 L54 46 L64 50 L54 54 L50 64 L46 54 L36 50 L46 46 Z" fill={highlight} />
          <circle cx="82" cy="36" r="3" fill={highlight} />
          <circle cx="19" cy="64" r="2.5" fill={accent} />
        </>
      );
    }

    if (threshold === 50) {
      // Fifty Memories: twin-orbit solar crest with radiant rays
      const rays = Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI * 2) / 12;
        return {
          x1: 50 + Math.cos(a) * 26,
          y1: 50 + Math.sin(a) * 26,
          x2: 50 + Math.cos(a) * (i % 2 === 0 ? 38 : 33),
          y2: 50 + Math.sin(a) * (i % 2 === 0 ? 38 : 33),
        };
      });
      return (
        <>
          {rays.map((r, i) => (
            <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke={strokeMain} strokeWidth={i % 2 === 0 ? '1.8' : '1.1'} strokeLinecap="round" />
          ))}
          <circle cx="50" cy="50" r="24" fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.2)'} stroke={strokeMain} strokeWidth="1.8" />
          <circle cx="50" cy="50" r="15" fill="none" stroke={highlight} strokeWidth="1.1" opacity="0.8" />
          <path d="M50 36 L54 46 L64 50 L54 54 L50 64 L46 54 L36 50 L46 46 Z" fill={highlight} />
        </>
      );
    }

    if (threshold === 100) {
      // Century of Connections: ornate celestial compass rose
      return (
        <>
          <circle cx="50" cy="50" r="37" fill="none" stroke={strokeMain} strokeWidth="1.5" />
          <circle cx="50" cy="50" r="31" fill={fillSoft} stroke={strokeMain} strokeWidth="1" strokeDasharray="2 3" />
          <path d="M50 11 L58 42 L89 50 L58 58 L50 89 L42 58 L11 50 L42 42 Z" fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.22)'} stroke={highlight} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M50 24 L56 44 L76 50 L56 56 L50 76 L44 56 L24 50 L44 44 Z" fill="none" stroke={highlight} strokeWidth="0.9" transform="rotate(45 50 50)" opacity="0.7" />
          <circle cx="50" cy="50" r="6" fill={highlight} />
        </>
      );
    }

    if (threshold === 200) {
      // Two Hundred Memories: double-nova astrolabe rings
      return (
        <>
          <circle cx="50" cy="50" r="39" fill="none" stroke={strokeMain} strokeWidth="1.4" />
          <ellipse cx="50" cy="50" rx="39" ry="16" transform="rotate(35 50 50)" fill="none" stroke={strokeMain} strokeWidth="1.2" />
          <ellipse cx="50" cy="50" rx="39" ry="16" transform="rotate(-35 50 50)" fill="none" stroke={strokeMain} strokeWidth="1.2" />
          <circle cx="50" cy="50" r="18" fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.22)'} stroke={highlight} strokeWidth="1.3" />
          <path d="M50 30 L55 45 L70 50 L55 55 L50 70 L45 55 L30 50 L45 45 Z" fill={highlight} />
        </>
      );
    }

    if (threshold === 300) {
      // Three Hundred Connections: tri-petal sacred cosmic ring
      return (
        <>
          {[0, 60, 120].map((deg) => (
            <ellipse key={deg} cx="50" cy="50" rx="38" ry="14" transform={`rotate(${deg} 50 50)`} fill={fillSoft} stroke={strokeMain} strokeWidth="1.2" />
          ))}
          <circle cx="50" cy="50" r="16" fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.24)'} stroke={highlight} strokeWidth="1.4" />
          <circle cx="50" cy="50" r="6" fill={highlight} />
        </>
      );
    }

    if (threshold === 400) {
      // Four Hundred Connections: layered octagonal nebula emblem
      const octagon = Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI * 2) / 8 - Math.PI / 8;
        return `${(50 + Math.cos(a) * 35).toFixed(1)},${(50 + Math.sin(a) * 35).toFixed(1)}`;
      }).join(' ');
      return (
        <>
          <polygon points={octagon} fill={fillSoft} stroke={strokeMain} strokeWidth="1.5" />
          <polygon points={octagon} transform="rotate(22.5 50 50) scale(0.76) translate(15.8 15.8)" fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.22)'} stroke={highlight} strokeWidth="1.2" />
          <path d="M50 28 L55 45 L72 50 L55 55 L50 72 L45 55 L28 50 L45 45 Z" fill={highlight} />
        </>
      );
    }

    // 500+ ascending cosmic medallions (deterministic visual variation by threshold)
    const petalCount = 8 + (Math.floor((threshold - 500) / 100) % 5) * 2;
    const crownDots = Array.from({ length: Math.min(petalCount, 14) }, (_, i) => {
      const a = (i * Math.PI * 2) / Math.min(petalCount, 14) - Math.PI / 2;
      return { x: 50 + Math.cos(a) * 40, y: 50 + Math.sin(a) * 40 };
    });
    return (
      <>
        <circle cx="50" cy="50" r="40" fill="none" stroke={strokeMain} strokeWidth="1.1" strokeDasharray="3 3" />
        <circle cx="50" cy="50" r="33" fill={fillSoft} stroke={strokeMain} strokeWidth="1.6" />
        <ellipse cx="50" cy="50" rx="35" ry="13" transform="rotate(-18 50 50)" fill="none" stroke={highlight} strokeWidth="1" opacity="0.7" />
        <polygon
          points="50,20 58,36 76,34 65,49 76,64 58,62 50,80 42,62 24,64 35,49 24,34 42,36"
          fill={earned ? `url(#${uid}_core)` : 'rgba(148, 160, 192, 0.22)'}
          stroke={highlight}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="50" r="6.5" fill={highlight} />
        {crownDots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r="1.9" fill={accent} />
        ))}
      </>
    );
  };

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 100 100"
      className={`shrink-0 ${className}`}
      style={
        earned
          ? {
              filter:
                'drop-shadow(0 0 10px rgba(255, 127, 112, 0.42)) drop-shadow(0 4px 12px rgba(255, 88, 78, 0.24))',
            }
          : undefined
      }
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}_grad`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffc0b5" />
          <stop offset="50%" stopColor="#ff7f70" />
          <stop offset="100%" stopColor="#e85864" />
        </linearGradient>
        <radialGradient id={`${uid}_core`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffd1c8" />
          <stop offset="45%" stopColor="#ff8573" />
          <stop offset="100%" stopColor="#c9475b" />
        </radialGradient>
        <radialGradient id={`${uid}_fill`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="rgba(255, 146, 130, 0.34)" />
          <stop offset="100%" stopColor="rgba(220, 74, 92, 0.08)" />
        </radialGradient>
      </defs>
      {renderMotif()}
    </svg>
  );
}
