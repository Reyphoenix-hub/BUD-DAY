import { UserPlus } from 'lucide-react';
import type { BirthdayPeriodFilter } from '@/src/types';
import type { EnrichedFriend } from '@/src/utils/search';
import { FriendCard } from './FriendCard';

interface FriendListProps {
  entries: EnrichedFriend[];
  totalCount: number;
  period: BirthdayPeriodFilter;
  query: string;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onSelectFriend: (friendId: string) => void;
  onAddFriend?: () => void;
}

export function FriendList({
  entries,
  totalCount,
  period,
  query,
  hasActiveFilters,
  onResetFilters,
  onSelectFriend,
  onAddFriend,
}: FriendListProps) {
  if (totalCount === 0) {
    return (
      <div className="paper-dotgrid rounded-[12px] px-5 py-8 text-center">
        <p className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
          No people saved yet
        </p>
        <p className="mx-auto mt-1.5 max-w-[38ch] text-sm leading-relaxed text-[var(--bd-text-secondary)]">
          People you add will be listed here sorted by their upcoming birthday.
        </p>
      </div>
    );
  }

  if (entries.length === 0) {
    const isUpcomingWindow =
      !query.trim() &&
      (period === 'next7' ||
        period === 'next30' ||
        period === 'this_month' ||
        period === 'today');

    const heading = query.trim()
      ? 'No one found. Try another name or tag.'
      : isUpcomingWindow
        ? 'No upcoming birthdays yet.'
        : 'No people match your current filters.';

    return (
      <div className="paper-dotgrid rounded-[12px] px-5 py-8 text-center">
        <p className="font-display text-lg font-medium text-[var(--bd-text-primary)]">
          {heading}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="press-tactile inline-flex min-h-[42px] items-center justify-center rounded-[8px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
            >
              Clear filters
            </button>
          )}
          {isUpcomingWindow && onAddFriend && (
            <button
              type="button"
              onClick={onAddFriend}
              className="press-tactile inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[8px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Add someone</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {entries.map((entry) => (
        <FriendCard
          key={entry.friend.id}
          entry={entry}
          onSelect={onSelectFriend}
        />
      ))}
    </div>
  );
}
