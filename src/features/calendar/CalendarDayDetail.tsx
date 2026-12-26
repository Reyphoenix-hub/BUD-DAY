import { useEffect } from 'react';
import { Cake, X } from 'lucide-react';
import { AvatarBadge } from '@/src/components/AvatarBadge';
import { PaperSurface } from '@/src/components/PaperSurface';
import { formatDaysRemainingLabel, MONTH_NAMES } from '@/src/utils/birthday';
import type { CalendarGridCell } from '@/src/utils/calendar';

interface CalendarDayDetailProps {
  month: number;
  year: number;
  cell: CalendarGridCell | null;
  onSelectFriend: (friendId: string) => void;
  onAddFriend: () => void;
  onCloseMobileSheet?: () => void;
}

function DayDetailContent({
  month,
  year,
  cell,
  onSelectFriend,
  onAddFriend,
}: Omit<CalendarDayDetailProps, 'onCloseMobileSheet'>) {
  if (!cell) {
    return (
      <div className="py-6 text-center">
        <p className="font-display text-lg font-medium text-[var(--bd-text-primary)]">
          Select a date
        </p>
        <p className="mt-1 text-sm text-[var(--bd-text-secondary)]">
          Tap any day on the calendar to see who is celebrating.
        </p>
      </div>
    );
  }

  const label = `${MONTH_NAMES[month - 1]} ${cell.day}, ${year}`;
  const hasAny =
    cell.exactBirthdays.length > 0 || cell.approxBirthdays.length > 0;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
          {label}
        </h2>
        {cell.isToday && (
          <span className="font-hand text-lg leading-none text-[var(--bd-accent-strong)]">
            today
          </span>
        )}
      </div>

      {!hasAny ? (
        <div className="mt-5 border-t border-[var(--bd-border-subtle)] pt-5">
          <p className="text-sm text-[var(--bd-text-secondary)]">
            No confirmed birthdays marked on this day.
          </p>
          <button
            type="button"
            onClick={onAddFriend}
            className="press-tactile mt-4 inline-flex min-h-[42px] items-center justify-center rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
          >
            Add someone
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-5">
          {cell.exactBirthdays.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.04em] text-[var(--bd-text-muted)]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF9500]" aria-hidden="true" />
                <Cake className="h-3.5 w-3.5 text-[#FF9500]" aria-hidden="true" />
                <span>
                  Exact {cell.exactBirthdays.length === 1 ? 'birthday' : 'birthdays'}
                </span>
              </h3>
              <ul className="mt-2.5 space-y-2">
                {cell.exactBirthdays.map(({ friend, meta }) => (
                  <li key={friend.id}>
                    <button
                      type="button"
                      onClick={() => onSelectFriend(friend.id)}
                      className="press-tactile flex min-h-[62px] w-full items-center gap-3 rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] p-2.5 text-left hover:border-[var(--bd-border-strong)] cursor-pointer"
                    >
                      <AvatarBadge
                        name={friend.name}
                        photoDataUrl={friend.photoDataUrl}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-[var(--bd-text-primary)]">
                          {friend.name}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--bd-text-secondary)] tabular-nums">
                          {formatDaysRemainingLabel(meta.daysRemaining, false)}
                          {meta.ageTurning !== null && ` · Turning ${meta.ageTurning}`}
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {cell.approxBirthdays.length > 0 && (
            <div
              className={
                cell.exactBirthdays.length > 0
                  ? 'border-t border-[var(--bd-border-subtle)] pt-4'
                  : ''
              }
            >
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.04em] text-[var(--bd-text-muted)]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full border-[2px] border-dashed border-[#00D9FF]" aria-hidden="true" />
                <span>Approximate overlap</span>
              </h3>
              <p className="mt-0.5 text-[11px] text-[var(--bd-text-muted)]">
                Estimated date or range — not confirmed for this exact day.
              </p>
              <ul className="mt-2.5 space-y-2">
                {cell.approxBirthdays.map(({ friend, meta }) => (
                  <li key={`approx-${friend.id}`}>
                    <button
                      type="button"
                      onClick={() => onSelectFriend(friend.id)}
                      className="press-tactile flex min-h-[62px] w-full items-center gap-3 rounded-[10px] border border-dashed border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)]/75 p-2.5 text-left hover:bg-[var(--bd-surface-elevated)] cursor-pointer"
                    >
                      <AvatarBadge
                        name={friend.name}
                        photoDataUrl={friend.photoDataUrl}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-[var(--bd-text-primary)]">
                          {friend.name}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--bd-text-secondary)] tabular-nums">
                          Approx. · {meta.formattedDate}
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Desktop side panel for selected calendar date.
 */
export function CalendarDaySidePanel(props: Omit<CalendarDayDetailProps, 'onCloseMobileSheet'>) {
  return (
    <PaperSurface variant="dotgrid" className="hidden p-5 lg:block lg:sticky lg:top-6">
      <DayDetailContent {...props} />
    </PaperSurface>
  );
}

/**
 * Mobile bottom sheet for selected calendar date.
 */
export function CalendarDayBottomSheet({
  isOpen,
  onCloseMobileSheet,
  ...rest
}: CalendarDayDetailProps & { isOpen: boolean }) {
  useEffect(() => {
    if (!isOpen || !onCloseMobileSheet) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobileSheet();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCloseMobileSheet]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Selected day birthdays"
    >
      <div
        className="animate-backdrop-in fixed inset-0 bg-[var(--bd-backdrop)] backdrop-blur-[1px]"
        onClick={onCloseMobileSheet}
        aria-hidden="true"
      />
      <div className="animate-unveil relative z-10 max-h-[78svh] w-full overflow-y-auto rounded-t-[20px] border-t border-[var(--bd-border-strong)] bg-[var(--bd-surface-modal)] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-[var(--bd-shadow-lg)]">
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--bd-border-strong)]"
        />
        <div className="flex justify-end -mt-2 mb-1">
          <button
            type="button"
            onClick={onCloseMobileSheet}
            aria-label="Close day details"
            className="press-tactile flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <DayDetailContent {...rest} />
      </div>
    </div>
  );
}
