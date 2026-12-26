import { useEffect, useRef } from 'react';
import type { UnlockedFriendBadge } from '@/src/types';
import { buildFriendBadgeDefinition } from '@/src/utils/achievements';
import { CoralBadgeArt } from './CoralBadgeArt';

interface BadgeCelebrationOverlayProps {
  badges: UnlockedFriendBadge[];
  onAcknowledge: (badgeIds: string[]) => void;
}

const BURST_DOTS = [
  { top: '12%', left: '22%', size: 5 },
  { top: '16%', left: '78%', size: 4 },
  { top: '42%', left: '10%', size: 4 },
  { top: '40%', left: '88%', size: 5 },
  { top: '76%', left: '20%', size: 4 },
  { top: '74%', left: '80%', size: 5 },
];

/**
 * Restrained coral unlock celebration shown strictly once per newly reached badge.
 */
export function BadgeCelebrationOverlay({
  badges,
  onAcknowledge,
}: BadgeCelebrationOverlayProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (badges.length === 0) return;
    buttonRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onAcknowledge(badges.map((b) => b.id));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [badges, onAcknowledge]);

  if (badges.length === 0) return null;

  const primary = badges[badges.length - 1];
  const def = buildFriendBadgeDefinition(primary.threshold);
  const allIds = badges.map((b) => b.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bd-celebration-title"
    >
      <div
        className="animate-backdrop-in fixed inset-0 bg-[#040614]/80 backdrop-blur-[5px]"
        onClick={() => onAcknowledge(allIds)}
        aria-hidden="true"
      />

      <div
        className="animate-coral-reveal relative z-10 w-full max-w-sm overflow-hidden rounded-[24px] border p-7 text-center shadow-[0_28px_70px_rgba(0,0,0,0.7)]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 24%, rgba(255, 127, 112, 0.22) 0%, rgba(16, 22, 48, 0.96) 62%, rgba(8, 12, 28, 0.98) 100%)',
          borderColor: 'rgba(255, 138, 124, 0.5)',
        }}
      >
        {/* Subtle restrained coral particles */}
        {BURST_DOTS.map((dot, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="cs-particle-float pointer-events-none absolute rounded-full"
            style={{
              top: dot.top,
              left: dot.left,
              width: dot.size,
              height: dot.size,
              background: '#ffb1a6',
              boxShadow: '0 0 10px rgba(255, 127, 112, 0.7)',
            }}
          />
        ))}

        <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
          <span
            aria-hidden="true"
            className="animate-burst-ring pointer-events-none absolute inset-3 rounded-full border border-[#ff9a8d]/70"
          />
          <CoralBadgeArt threshold={primary.threshold} earned size="lg" />
        </div>

        <p className="mt-1 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#ffb1a6]">
          {badges.length > 1
            ? `${badges.length} Milestones Unlocked`
            : 'Milestone Unlocked'}
        </p>

        <h2
          id="bd-celebration-title"
          className="font-display mt-1.5 text-3xl font-medium text-[#f5f6fc]"
        >
          {def.name}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[rgba(218,226,246,0.8)]">
          {def.description}
        </p>

        {badges.length > 1 && (
          <p className="mt-3 text-xs text-[#ffb1a6]/90">
            Also unlocked:{' '}
            {badges
              .slice(0, -1)
              .map((b) => b.name)
              .join(', ')}
          </p>
        )}

        <button
          ref={buttonRef}
          type="button"
          onClick={() => onAcknowledge(allIds)}
          className="press-tactile mt-6 min-h-[46px] w-full rounded-[12px] text-sm font-semibold text-[#180c10] shadow-[0_6px_22px_rgba(255,127,112,0.34)] cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, #ffb4a8 0%, #ff7f70 100%)',
          }}
        >
          Keep going
        </button>
      </div>
    </div>
  );
}
