import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTH_NAMES, getDaysInMonth, startOfLocalDay } from '@/src/utils/birthday';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface CustomDatePickerProps {
  month: number; // 1..12
  day: number; // 1..31
  year: number; // 1900..maxYear
  includeYear: boolean;
  minYear?: number;
  maxYear?: number;
  onSelectDate: (next: { month: number; day: number; year: number }) => void;
  onViewChange?: (next: { month: number; year: number }) => void;
}

/**
 * Shared custom calendar date picker matching the Birthday Calendar visual design.
 * Supports full month/year navigation, leap years, and touch-friendly selection.
 */
export function CustomDatePicker({
  month,
  day,
  year,
  includeYear,
  minYear = 1900,
  maxYear = new Date().getFullYear(),
  onSelectDate,
  onViewChange,
}: CustomDatePickerProps) {
  const today = useMemo(() => startOfLocalDay(new Date()), []);
  const leapSafeYear = includeYear && year >= minYear && year <= maxYear ? year : 2024;

  const [viewMonth, setViewMonth] = useState(month);
  const [viewYear, setViewYear] = useState(
    includeYear && year >= minYear && year <= maxYear ? year : maxYear
  );

  const effectiveViewYear = includeYear ? viewYear : 2024;
  const daysInViewMonth = getDaysInMonth(viewMonth, effectiveViewYear);
  const leadingEmptyCells = new Date(effectiveViewYear, viewMonth - 1, 1).getDay();

  const yearOptions = useMemo(
    () => Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i),
    [minYear, maxYear]
  );

  const syncView = (nextMonth: number, nextYear: number) => {
    const clampedYear = Math.max(minYear, Math.min(maxYear, nextYear));
    setViewMonth(nextMonth);
    setViewYear(clampedYear);
    onViewChange?.({ month: nextMonth, year: clampedYear });
    const clampedDay = Math.min(
      day,
      getDaysInMonth(nextMonth, includeYear ? clampedYear : 2024)
    );
    if (clampedDay !== day || nextMonth !== month || (includeYear && clampedYear !== year)) {
      onSelectDate({ month: nextMonth, day: clampedDay, year: clampedYear });
    }
  };

  const goToPrevMonth = () => {
    if (viewMonth === 1) {
      if (includeYear && viewYear <= minYear) return;
      syncView(12, includeYear ? viewYear - 1 : viewYear);
    } else {
      syncView(viewMonth - 1, viewYear);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 12) {
      if (includeYear && viewYear >= maxYear) return;
      syncView(1, includeYear ? viewYear + 1 : viewYear);
    } else {
      syncView(viewMonth + 1, viewYear);
    }
  };

  const handleDayClick = (selectedDay: number) => {
    onSelectDate({
      month: viewMonth,
      day: selectedDay,
      year: includeYear ? viewYear : year,
    });
  };

  const selectedClampedDay = Math.min(day, getDaysInMonth(month, leapSafeYear));
  const atMinBound = includeYear && viewYear <= minYear && viewMonth === 1;
  const atMaxBound = includeYear && viewYear >= maxYear && viewMonth === 12;

  return (
    <div
      className="paper-parchment rounded-[12px] p-3.5 sm:p-5"
      aria-label="Choose birthday on calendar"
    >
      {/* Header matching Birthday Calendar navigation */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={goToPrevMonth}
          disabled={atMinBound}
          aria-label="Previous month"
          className="press-tactile flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <label className="sr-only" htmlFor="bd-picker-month">
            Month
          </label>
          <select
            id="bd-picker-month"
            value={viewMonth}
            onChange={(e) => syncView(Number.parseInt(e.target.value, 10), viewYear)}
            className="min-h-[40px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-2.5 text-xs font-semibold text-[var(--bd-text-primary)] focus:border-[var(--bd-accent-strong)] focus:outline-none cursor-pointer sm:px-3"
          >
            {MONTH_NAMES.map((m, idx) => (
              <option
                key={m}
                value={idx + 1}
                className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
              >
                {m}
              </option>
            ))}
          </select>

          {includeYear && (
            <>
              <label className="sr-only" htmlFor="bd-picker-year">
                Year
              </label>
              <select
                id="bd-picker-year"
                value={viewYear}
                onChange={(e) =>
                  syncView(viewMonth, Number.parseInt(e.target.value, 10))
                }
                className="min-h-[40px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-2.5 text-xs font-semibold text-[var(--bd-text-primary)] tabular-nums focus:border-[var(--bd-accent-strong)] focus:outline-none cursor-pointer sm:px-3"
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
            </>
          )}
        </div>

        <button
          type="button"
          onClick={goToNextMonth}
          disabled={atMaxBound}
          aria-label="Next month"
          className="press-tactile flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      </div>

      {/* Selected date summary */}
      <p className="mb-3 text-center font-display text-base font-medium text-[var(--bd-text-primary)] tabular-nums">
        {MONTH_NAMES[month - 1]} {selectedClampedDay}
        {includeYear ? `, ${year}` : ''}
      </p>

      {/* Weekday headers */}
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

      {/* Day cells matching Birthday Calendar style */}
      <div
        className="grid grid-cols-7 gap-1 sm:gap-1.5"
        role="grid"
        aria-label={`${MONTH_NAMES[viewMonth - 1]}${includeYear ? ` ${viewYear}` : ''} date picker`}
      >
        {Array.from({ length: leadingEmptyCells }).map((_, idx) => (
          <div key={`p-empty-${idx}`} aria-hidden="true" className="min-h-[42px]" />
        ))}

        {Array.from({ length: daysInViewMonth }, (_, idx) => idx + 1).map((cellDay) => {
          const isSelected =
            viewMonth === month &&
            cellDay === selectedClampedDay &&
            (!includeYear || viewYear === year);
          const isToday =
            includeYear &&
            viewYear === today.getFullYear() &&
            viewMonth === today.getMonth() + 1 &&
            cellDay === today.getDate();

          return (
            <button
              key={cellDay}
              type="button"
              onClick={() => handleDayClick(cellDay)}
              aria-pressed={isSelected}
              aria-label={`${MONTH_NAMES[viewMonth - 1]} ${cellDay}${
                includeYear ? `, ${viewYear}` : ''
              }${isToday ? ', today' : ''}`}
              className={`press-tactile flex min-h-[42px] items-center justify-center rounded-[9px] border text-xs font-semibold tabular-nums cursor-pointer sm:min-h-[44px] sm:text-sm ${
                isSelected
                  ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-btn-bg)] text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)]'
                  : isToday
                    ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-elevated)] text-[var(--bd-accent-strong)]'
                    : 'border-[var(--bd-border-subtle)] bg-[var(--bd-surface-elevated)]/65 text-[var(--bd-text-primary)] hover:border-[var(--bd-border-strong)] hover:bg-[var(--bd-surface-elevated)]'
              }`}
            >
              {cellDay}
            </button>
          );
        })}
      </div>
    </div>
  );
}
