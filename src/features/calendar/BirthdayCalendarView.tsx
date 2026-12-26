import { useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { AvatarBadge } from '@/src/components/AvatarBadge';
import { PaperSurface } from '@/src/components/PaperSurface';
import type { FriendRecord } from '@/src/types';
import {
  MONTH_NAMES,
  MONTH_SHORT_NAMES,
  formatDaysRemainingLabel,
  startOfLocalDay,
} from '@/src/utils/birthday';
import { buildCalendarMonthData } from '@/src/utils/calendar';
import {
  CalendarDayBottomSheet,
  CalendarDaySidePanel,
} from './CalendarDayDetail';

interface BirthdayCalendarViewProps {
  friends: FriendRecord[];
  onBack: () => void;
  onOpenFriend: (friendId: string) => void;
  onAddFriend: () => void;
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function BirthdayCalendarView({
  friends,
  onBack,
  onOpenFriend,
  onAddFriend,
}: BirthdayCalendarViewProps) {
  const today = useMemo(() => startOfLocalDay(new Date()), []);
  const currentYear = today.getFullYear();

  const [viewYear, setViewYear] = useState(currentYear);
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1); // 1..12
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const monthData = useMemo(
    () => buildCalendarMonthData(friends, viewYear, viewMonth, today),
    [friends, viewYear, viewMonth, today]
  );

  const selectedCell = useMemo(() => {
    return (
      monthData.cells.find((c) => c.day === selectedDay) ??
      monthData.cells[0] ??
      null
    );
  }, [monthData.cells, selectedDay]);

  const yearOptions = useMemo(() => {
    const start = currentYear - 2;
    return Array.from({ length: 8 }, (_, i) => start + i);
  }, [currentYear]);

  const isViewingCurrentMonth =
    viewYear === currentYear && viewMonth === today.getMonth() + 1;

  const goToPrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
    setSelectedDay(1);
    setMobileSheetOpen(false);
  };

  const goToNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
    setSelectedDay(1);
    setMobileSheetOpen(false);
  };

  const jumpToToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth() + 1);
    setSelectedDay(today.getDate());
  };

  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    setMobileSheetOpen(true);
  };

  return (
    <section className="animate-unveil mx-auto w-full max-w-6xl px-4 pb-28 pt-3 sm:px-6 lg:px-10">
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </button>

        {!isViewingCurrentMonth && (
          <button
            type="button"
            onClick={jumpToToday}
            className="press-tactile inline-flex min-h-[40px] items-center rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
          >
            Jump to Today
          </button>
        )}
      </div>

      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-[var(--bd-text-primary)] sm:text-4xl">
            Birthday Calendar
          </h1>
          <p className="mt-1 text-sm text-[var(--bd-text-secondary)] tabular-nums">
            {MONTH_NAMES[viewMonth - 1]} {viewYear}
            {monthData.exactCount > 0 &&
              ` · ${monthData.exactCount} exact`}
            {monthData.approxCount > 0 &&
              ` · ${monthData.approxCount} approximate`}
          </p>
        </div>

        {/* Clean Month / Year quick selector */}
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="bd-cal-month-select">
            Select month
          </label>
          <select
            id="bd-cal-month-select"
            value={viewMonth}
            onChange={(e) => {
              setViewMonth(Number.parseInt(e.target.value, 10));
              setSelectedDay(1);
            }}
            className="min-h-[42px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-xs font-semibold text-[var(--bd-text-primary)] focus:border-[var(--bd-accent-strong)] focus:outline-none cursor-pointer"
          >
            {MONTH_SHORT_NAMES.map((name, idx) => (
              <option
                key={name}
                value={idx + 1}
                className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
              >
                {MONTH_NAMES[idx]}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="bd-cal-year-select">
            Select year
          </label>
          <select
            id="bd-cal-year-select"
            value={viewYear}
            onChange={(e) => {
              setViewYear(Number.parseInt(e.target.value, 10));
              setSelectedDay(1);
            }}
            className="min-h-[42px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-xs font-semibold text-[var(--bd-text-primary)] tabular-nums focus:border-[var(--bd-accent-strong)] focus:outline-none cursor-pointer"
          >
            {yearOptions.map((y) => (
              <option
                key={y}
                value={y}
                className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
              >
                {y}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Calendar Main Sheet */}
        <div className="space-y-5 lg:col-span-8">
          <PaperSurface variant="parchment" className="p-3.5 sm:p-6">
            {/* Month Prev/Next Navigation */}
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={goToPrevMonth}
                aria-label="Previous month"
                className="press-tactile flex h-11 w-11 items-center justify-center rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <span className="font-display text-xl font-medium text-[var(--bd-text-primary)] sm:text-2xl">
                {MONTH_NAMES[viewMonth - 1]} {viewYear}
              </span>

              <button
                type="button"
                onClick={goToNextMonth}
                aria-label="Next month"
                className="press-tactile flex h-11 w-11 items-center justify-center rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Weekday labels */}
            <div
              className="mb-1.5 grid grid-cols-7 gap-1 text-center"
              aria-hidden="true"
            >
              {WEEKDAY_LABELS.map((wd) => (
                <div
                  key={wd}
                  className="py-1 text-[11px] font-semibold tracking-wide text-[var(--bd-text-muted)]"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Date Cells */}
            <div
              className="grid grid-cols-7 gap-1 sm:gap-1.5"
              role="grid"
              aria-label={`${MONTH_NAMES[viewMonth - 1]} ${viewYear} calendar`}
            >
              {Array.from({ length: monthData.leadingEmptyCells }).map((_, idx) => (
                <div key={`empty-${idx}`} aria-hidden="true" className="min-h-[48px] sm:min-h-[58px]" />
              ))}

              {monthData.cells.map((cell) => {
                const isSelected = cell.day === selectedDay;
                const exactCount = cell.exactBirthdays.length;
                const hasApprox = cell.approxBirthdays.length > 0;

                return (
                  <button
                    key={cell.day}
                    type="button"
                    onClick={() => handleSelectDay(cell.day)}
                    aria-pressed={isSelected}
                    aria-label={`${MONTH_NAMES[viewMonth - 1]} ${cell.day}${
                      cell.isToday ? ', today' : ''
                    }${
                      exactCount > 0
                        ? `, ${exactCount} exact ${
                            exactCount === 1 ? 'birthday' : 'birthdays'
                          }`
                        : ''
                    }${hasApprox ? ', approximate birthday range overlaps' : ''}`}
                    className={`press-tactile relative flex min-h-[48px] flex-col items-center justify-between rounded-[9px] border py-1.5 text-center cursor-pointer sm:min-h-[58px] sm:py-2 ${
                      isSelected
                        ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] ring-1 ring-[var(--bd-accent-strong)]'
                        : cell.isToday
                          ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-elevated)]'
                          : exactCount > 0
                            ? 'border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)]'
                            : 'border-[var(--bd-border-subtle)] bg-[var(--bd-surface-elevated)]/55 hover:bg-[var(--bd-surface-elevated)]'
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold tabular-nums sm:text-sm ${
                        cell.isToday
                          ? 'text-[var(--bd-accent-strong)]'
                          : 'text-[var(--bd-text-primary)]'
                      }`}
                    >
                      {cell.day}
                    </span>

                    {/* Distinct markers: solid bright saffron orange for exact, bright cyan ring for approximate */}
                    <span
                      className="flex min-h-[14px] items-center justify-center gap-1"
                      aria-hidden="true"
                    >
                      {exactCount > 0 && (
                        <span className="inline-flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-[#FF9500] px-1 text-[9px] font-bold leading-none text-[#1A1200] tabular-nums shadow-[0_0_0_1px_rgba(0,0,0,0.08)]">
                          {exactCount > 1 ? exactCount : ''}
                        </span>
                      )}
                      {hasApprox && (
                        <span className="inline-block h-2.5 w-2.5 rounded-full border-[2px] border-dashed border-[#00D9FF]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Restrained legend (Today preserved unchanged) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--bd-border-subtle)] pt-3 text-[11px] text-[var(--bd-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF9500]" aria-hidden="true" />
                <span>Exact birthday</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border-[2px] border-dashed border-[#00D9FF]" aria-hidden="true" />
                <span>Approximate date or range</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-elevated)]" aria-hidden="true" />
                <span>Today</span>
              </span>
            </div>
          </PaperSurface>

          {/* Distinct section for ALL approximate birthdays overlapping this month */}
          {monthData.approxInMonth.length > 0 && (
            <PaperSurface variant="scrap" className="p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
                  Approximate in {MONTH_NAMES[viewMonth - 1]}
                </h2>
                <span className="font-hand text-lg leading-none text-[var(--bd-text-muted)]">
                  not exact dates
                </span>
              </div>

              <ul className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {monthData.approxInMonth.map(({ friend, meta }) => (
                  <li key={friend.id}>
                    <button
                      type="button"
                      onClick={() => onOpenFriend(friend.id)}
                      className="press-tactile flex min-h-[64px] w-full items-center gap-3 rounded-[10px] border border-dashed border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] p-3 text-left hover:border-[var(--bd-accent-strong)] cursor-pointer"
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
                          {meta.formattedDate} ·{' '}
                          {formatDaysRemainingLabel(meta.daysRemaining, true)}
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </PaperSurface>
          )}
        </div>

        {/* Desktop Side Panel */}
        <div className="lg:col-span-4">
          <CalendarDaySidePanel
            month={viewMonth}
            year={viewYear}
            cell={selectedCell}
            onSelectFriend={onOpenFriend}
            onAddFriend={onAddFriend}
          />
        </div>
      </div>

      {/* Mobile Bottom Sheet */}
      <CalendarDayBottomSheet
        isOpen={mobileSheetOpen}
        month={viewMonth}
        year={viewYear}
        cell={selectedCell}
        onSelectFriend={(id) => {
          setMobileSheetOpen(false);
          onOpenFriend(id);
        }}
        onAddFriend={() => {
          setMobileSheetOpen(false);
          onAddFriend();
        }}
        onCloseMobileSheet={() => setMobileSheetOpen(false)}
      />
    </section>
  );
}
