import type { BirthdayPeriodFilter } from '@/src/types';

interface BirthdayStatusTabsProps {
  value: BirthdayPeriodFilter;
  counts: {
    all: number;
    today: number;
    next7: number;
    next30: number;
    this_month: number;
  };
  onChange: (next: BirthdayPeriodFilter) => void;
}

const OPTIONS: { id: BirthdayPeriodFilter; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'All', shortLabel: 'All' },
  { id: 'today', label: 'Today', shortLabel: 'Today' },
  { id: 'next7', label: '7 days', shortLabel: '7d' },
  { id: 'next30', label: '30 days', shortLabel: '30d' },
  { id: 'this_month', label: 'This month', shortLabel: 'Month' },
];

export function BirthdayStatusTabs({
  value,
  counts,
  onChange,
}: BirthdayStatusTabsProps) {
  return (
    <div
      className="grid grid-cols-5 gap-1 rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-secondary)] p-1"
      role="tablist"
      aria-label="Filter birthdays by timeframe"
    >
      {OPTIONS.map((opt) => {
        const isActive = value === opt.id;
        const count = counts[opt.id];
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.id)}
            className={`press-tactile flex min-h-[42px] items-center justify-center gap-1 rounded-[7px] px-1.5 text-[11px] font-medium whitespace-nowrap cursor-pointer sm:px-2 sm:text-xs ${
              isActive
                ? 'bg-[var(--bd-surface-elevated)] text-[var(--bd-text-primary)] shadow-[var(--bd-shadow-sm)]'
                : 'text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)]'
            }`}
          >
            <span className="sm:hidden">{opt.shortLabel}</span>
            <span className="hidden sm:inline">{opt.label}</span>
            {count > 0 && (
              <span className="tabular-nums text-[10px] opacity-70 sm:text-[11px]">
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
