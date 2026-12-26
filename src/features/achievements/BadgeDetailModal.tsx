import { useEffect, useRef } from 'react';
import { Lock, X } from 'lucide-react';
import type { UnlockedFriendBadge } from '@/src/types';
import type { FriendBadgeDefinition } from '@/src/utils/achievements';
import { CoralBadgeArt } from './CoralBadgeArt';

interface BadgeDetailModalProps {
  badge: FriendBadgeDefinition | null;
  unlockedRecord: UnlockedFriendBadge | null;
  activeCount: number;
  onClose: () => void;
}

function formatEarnedDate(iso: string): string | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function BadgeDetailModal({
  badge,
  unlockedRecord,
  activeCount,
  onClose,
}: BadgeDetailModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!badge) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [badge, onClose]);

  if (!badge) return null;

  const isEarned = Boolean(unlockedRecord);
  const earnedDate = unlockedRecord?.unlockedAt
    ? formatEarnedDate(unlockedRecord.unlockedAt)
    : null;
  const remaining = Math.max(0, badge.threshold - activeCount);
  const pct = Math.min(100, Math.round((activeCount / badge.threshold) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bd-badge-detail-title"
    >
      <div
        className="animate-backdrop-in fixed inset-0 bg-[#040612]/72 backdrop-blur-[4px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="animate-coral-reveal relative z-10 w-full max-w-sm rounded-[20px] border p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl"
        style={{
          background:
            'linear-gradient(160deg, rgba(22, 29, 60, 0.94) 0%, rgba(11, 15, 34, 0.96) 100%)',
          borderColor: isEarned
            ? 'rgba(255, 127, 112, 0.48)'
            : 'rgba(164, 192, 245, 0.2)',
        }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close badge details"
          className="press-tactile absolute right-3.5 top-3.5 flex h-10 w-10 items-center justify-center rounded-full text-[var(--cs-text-muted)] hover:bg-white/10 hover:text-[var(--cs-text)] cursor-pointer"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        <div className="mx-auto mt-1 flex h-36 w-36 items-center justify-center rounded-full"
          style={
            isEarned
              ? {
                  background:
                    'radial-gradient(circle, rgba(255, 127, 112, 0.22) 0%, transparent 68%)',
                }
              : undefined
          }
        >
          <CoralBadgeArt
            threshold={badge.threshold}
            earned={isEarned}
            size="lg"
          />
        </div>

        <p className="mt-2 text-[11px] font-semibold tracking-[0.14em] uppercase"
          style={{
            color: isEarned ? 'var(--cs-coral-soft)' : 'var(--cs-text-subtle)',
          }}
        >
          {isEarned ? 'Unlocked Milestone' : 'Locked Milestone'}
        </p>

        <h2
          id="bd-badge-detail-title"
          className="font-display mt-1.5 text-2xl font-medium text-[var(--cs-text)]"
        >
          {badge.name}
        </h2>

        <p className="mt-1 text-sm font-medium tabular-nums text-[var(--cs-text-muted)]">
          {badge.threshold}{' '}
          {badge.threshold === 1 ? 'person remembered' : 'people remembered'}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-[var(--cs-text-muted)]">
          {badge.description}
        </p>

        {isEarned ? (
          <div className="mt-5 rounded-[12px] border border-[rgba(255,127,112,0.28)] bg-[rgba(255,127,112,0.08)] px-4 py-3 text-xs text-[var(--cs-coral-soft)]">
            {earnedDate
              ? `First earned on ${earnedDate}`
              : 'Kept permanently in your collection'}
            {activeCount < badge.threshold && (
              <p className="mt-1 text-[11px] text-[var(--cs-text-muted)]">
                Currently {activeCount} active — earned badges always remain yours.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-2 rounded-[12px] border border-white/10 bg-white/[0.04] px-4 py-3.5 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-[var(--cs-text-muted)]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Progress
              </span>
              <span className="font-semibold tabular-nums text-[var(--cs-text)]">
                {activeCount} / {badge.threshold}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: 'linear-gradient(90deg, #ff7f70 0%, #ffb1a6 100%)',
                }}
              />
            </div>
            <p className="text-[11px] text-[var(--cs-text-subtle)] tabular-nums">
              {remaining} more {remaining === 1 ? 'person' : 'people'} to unlock.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="press-tactile mt-5 min-h-[44px] w-full rounded-[11px] border border-white/15 bg-white/10 text-sm font-medium text-[var(--cs-text)] hover:bg-white/15 cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
}
