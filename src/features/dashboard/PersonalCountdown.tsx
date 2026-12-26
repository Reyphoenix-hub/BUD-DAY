import type { ExactBirthday } from '@/src/types';
import { computeBirthdayMeta } from '@/src/utils/birthday';

interface PersonalCountdownProps {
  birthday: ExactBirthday | null;
  onOpenProfile: () => void;
}

/**
 * Compact parchment countdown card anchored top-right of the dashboard.
 * Uses real saved personal birthday data — never hardcoded.
 */
export function PersonalCountdown({
  birthday,
  onOpenProfile,
}: PersonalCountdownProps) {
  if (!birthday) {
    return (
      <button
        type="button"
        onClick={onOpenProfile}
        className="press-tactile paper-parchment paper-silhouette-alt flex min-h-[58px] max-w-[220px] flex-col items-end justify-center px-3.5 py-2.5 text-right cursor-pointer shrink-0 sm:px-4 sm:py-3"
        aria-label="Your BUD-DAY is missing. Open My Profile to add it"
      >
        <span className="text-[11px] font-semibold tracking-[0.04em] text-[var(--bd-text-primary)] whitespace-nowrap">
          Your BUD-DAY is missing!
        </span>
        <span className="mt-1 text-xs font-medium text-[var(--bd-text-secondary)] underline decoration-[var(--bd-accent-strong)] decoration-1 underline-offset-4 whitespace-nowrap">
          Add your birthday
        </span>
      </button>
    );
  }

  const meta = computeBirthdayMeta(birthday);

  if (meta.isToday) {
    return (
      <button
        type="button"
        onClick={onOpenProfile}
        className="press-tactile paper-parchment paper-silhouette-alt flex min-h-[60px] flex-col items-end justify-center px-3.5 py-2.5 text-right cursor-pointer shrink-0 sm:px-4 sm:py-3"
        aria-label="Today is your birthday! Open My Profile"
      >
        <span className="text-[11px] font-semibold tracking-[0.06em] text-[var(--bd-text-muted)]">
          My BUD-DAY
        </span>
        <span className="font-display mt-0.5 text-lg font-semibold leading-tight text-[var(--bd-text-primary)] whitespace-nowrap">
          Happy Day
        </span>
        <span className="font-hand text-base leading-none text-[var(--bd-accent-strong)]">
          today is yours
        </span>
      </button>
    );
  }

  const dayWord = meta.daysRemaining === 1 ? 'day' : 'days';

  return (
    <button
      type="button"
      onClick={onOpenProfile}
      className="press-tactile paper-parchment paper-silhouette-alt flex min-h-[60px] flex-col items-end justify-center px-3.5 py-2 text-right cursor-pointer shrink-0 sm:px-4 sm:py-2.5"
      aria-label={`${meta.daysRemaining} ${dayWord} until your birthday. Open My Profile`}
    >
      <span className="text-[10px] font-semibold tracking-[0.07em] text-[var(--bd-text-muted)]">
        MY BUD-DAY
      </span>
      <span className="font-display mt-0.5 text-xl font-medium leading-none text-[var(--bd-text-primary)] tabular-nums sm:text-2xl">
        {meta.daysRemaining}{' '}
        <span className="text-xs font-body font-semibold tracking-[0.05em] uppercase text-[var(--bd-text-secondary)]">
          {dayWord}
        </span>
      </span>
      <span className="mt-1 text-[11px] leading-none text-[var(--bd-text-secondary)] whitespace-nowrap">
        Until my special day
      </span>
    </button>
  );
}
