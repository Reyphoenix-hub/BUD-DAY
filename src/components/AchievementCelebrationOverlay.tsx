import React, { useEffect, useMemo } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

export interface AchievementToastItem {
  id: string;
  name: string;
  subtitle?: string;
}

interface AchievementCelebrationOverlayProps {
  item: AchievementToastItem | null;
  reduceMotionSetting: boolean;
  onViewAchievements: () => void;
  onDismiss: () => void;
}

const FLAKE_COLORS = ['#E9857C', '#E6B95C', '#F2B5BE', '#7BC4E8', '#89C598'];

interface FlakeSpec {
  id: number;
  leftPct: number;
  delayMs: number;
  durationMs: number;
  sizePx: number;
  driftPx: number;
  rotationDeg: number;
  color: string;
  isRound: boolean;
}

function buildFlakes(seedKey: string): FlakeSpec[] {
  let seed = 0;
  for (let i = 0; i < seedKey.length; i += 1) {
    seed = (seed * 31 + seedKey.charCodeAt(i)) >>> 0;
  }
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  return Array.from({ length: 26 }, (_, idx) => ({
    id: idx,
    leftPct: 6 + nextRand() * 88,
    delayMs: Math.round(nextRand() * 420),
    durationMs: 1750 + Math.round(nextRand() * 950),
    sizePx: 6 + Math.round(nextRand() * 5),
    driftPx: Math.round((nextRand() - 0.5) * 90),
    rotationDeg: Math.round((nextRand() - 0.5) * 540),
    color: FLAKE_COLORS[idx % FLAKE_COLORS.length],
    isRound: idx % 3 === 0,
  }));
}

/**
 * Lightweight, non-blocking celebratory flakes + achievement unlock banner.
 * Triggered strictly when a genuinely new achievement is unlocked.
 * Respects reduced-motion settings and never intercepts clicks or scrolling.
 */
export function AchievementCelebrationOverlay({
  item,
  reduceMotionSetting,
  onViewAchievements,
  onDismiss,
}: AchievementCelebrationOverlayProps) {
  const osReducedMotion = useReducedMotion();
  const reducedMotion = osReducedMotion || reduceMotionSetting;

  const flakes = useMemo(() => (item ? buildFlakes(item.id) : []), [item]);

  useEffect(() => {
    if (!item) return;
    const timer = window.setTimeout(onDismiss, 5200);
    return () => window.clearTimeout(timer);
  }, [item, onDismiss]);

  if (!item) return null;

  return (
    <>
      {/* Pointer-events-none celebratory flakes layer */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
        >
          {flakes.map((f) => (
            <span
              key={`${item.id}-${f.id}`}
              className="bd-confetti-flake"
              style={
                {
                  left: `${f.leftPct}%`,
                  width: `${f.sizePx}px`,
                  height: f.isRound ? `${f.sizePx}px` : `${Math.round(f.sizePx * 0.55)}px`,
                  borderRadius: f.isRound ? '9999px' : '2px',
                  backgroundColor: f.color,
                  animationDelay: `${f.delayMs}ms`,
                  animationDuration: `${f.durationMs}ms`,
                  '--bd-flake-drift': `${f.driftPx}px`,
                  '--bd-flake-rot': `${f.rotationDeg}deg`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Clear, dismissible unlock notification banner */}
      <div
        role="status"
        aria-live="polite"
        className="animate-unveil pointer-events-none fixed inset-x-4 top-[max(1rem,env(safe-area-inset-top))] z-[75] flex justify-center sm:left-auto sm:right-6 sm:justify-end"
      >
        <div className="pointer-events-auto flex w-full max-w-[360px] items-start gap-3 rounded-[12px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-modal)] p-3.5 text-[var(--bd-text-primary)] shadow-[var(--bd-shadow-lg)]">
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-[var(--bd-surface-selected)] text-[var(--bd-accent-strong)]"
          >
            <Sparkles className="h-4.5 w-4.5" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold tracking-[0.06em] text-[var(--bd-accent-strong)]">
              ACHIEVEMENT UNLOCKED!
            </p>
            <p className="font-display mt-0.5 text-base font-medium leading-snug text-[var(--bd-text-primary)]">
              {item.name}
            </p>
            <p className="mt-0.5 text-xs text-[var(--bd-text-secondary)]">
              {item.subtitle ?? "You've reached a new milestone!"}
            </p>
            <button
              type="button"
              onClick={onViewAchievements}
              className="press-tactile mt-2 inline-flex min-h-[30px] items-center rounded-[7px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-2.5 text-[11px] font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer whitespace-nowrap"
            >
              View Achievements
            </button>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss achievement notification"
            className="press-tactile flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
