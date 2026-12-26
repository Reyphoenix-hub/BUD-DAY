import React, { useMemo } from 'react';
import { Calendar, HelpCircle } from 'lucide-react';
import { CustomDatePicker } from '@/src/components/CustomDatePicker';
import { PaperSurface } from '@/src/components/PaperSurface';
import type { ApproximateKind, BirthdayInfo } from '@/src/types';
import {
  MONTH_NAMES,
  getDaysInMonth,
  getZodiacForApproximate,
  getZodiacSign,
  isValidExactDate,
} from '@/src/utils/birthday';

export type BirthdayMode = 'exact' | 'approximate' | null;

export interface BirthdayDraft {
  mode: BirthdayMode;
  // Exact date fields
  exactMonth: number;
  exactDay: number;
  exactYear: string; // defaults to current year string; can be cleared if year unknown
  includeYear: boolean;
  // Approximate date fields (strictly 3 choices)
  approxKind: ApproximateKind;
  approxMonth: number;
  approxDay: number;
  rangeStartMonth: number;
  rangeStartDay: number;
  rangeEndMonth: number;
  rangeEndDay: number;
}

interface FriendFormBirthdayStepProps {
  name: string;
  onNameChange: (next: string) => void;
  draft: BirthdayDraft;
  onDraftChange: (patch: Partial<BirthdayDraft>) => void;
  errorMessage: string | null;
  onContinue: () => void;
  onCancel: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export function buildBirthdayFromDraft(draft: BirthdayDraft): BirthdayInfo | null {
  if (draft.mode === 'exact') {
    const parsedYear = draft.includeYear ? Number.parseInt(draft.exactYear, 10) : null;
    const validYear =
      parsedYear !== null &&
      !Number.isNaN(parsedYear) &&
      parsedYear >= 1900 &&
      parsedYear <= CURRENT_YEAR
        ? parsedYear
        : null;

    if (!isValidExactDate(draft.exactMonth, draft.exactDay, validYear)) {
      return null;
    }

    return {
      type: 'exact',
      month: draft.exactMonth,
      day: draft.exactDay,
      year: validYear,
    };
  }

  if (draft.mode === 'approximate') {
    if (draft.approxKind === 'around_month') {
      return {
        type: 'approximate',
        kind: 'around_month',
        month: draft.approxMonth,
        label: `Around ${MONTH_NAMES[draft.approxMonth - 1]}`,
      };
    }

    if (draft.approxKind === 'around_date') {
      const safeDay = Math.min(
        draft.approxDay,
        getDaysInMonth(draft.approxMonth, 2024)
      );
      return {
        type: 'approximate',
        kind: 'around_date',
        month: draft.approxMonth,
        day: safeDay,
      };
    }

    const startDay = Math.min(
      draft.rangeStartDay,
      getDaysInMonth(draft.rangeStartMonth, 2024)
    );
    const endDay = Math.min(
      draft.rangeEndDay,
      getDaysInMonth(draft.rangeEndMonth, 2024)
    );

    return {
      type: 'approximate',
      kind: 'custom_range',
      month: draft.rangeStartMonth,
      startMonth: draft.rangeStartMonth,
      startDay,
      endMonth: draft.rangeEndMonth,
      endDay,
    };
  }

  return null;
}

export function FriendFormBirthdayStep({
  name,
  onNameChange,
  draft,
  onDraftChange,
  errorMessage,
  onContinue,
  onCancel,
}: FriendFormBirthdayStepProps) {
  const exactYearNumber = draft.includeYear
    ? Number.parseInt(draft.exactYear, 10)
    : 2024;
  const maxExactDay = useMemo(() => {
    const y =
      !Number.isNaN(exactYearNumber) && exactYearNumber >= 1900
        ? exactYearNumber
        : 2024;
    return getDaysInMonth(draft.exactMonth, y);
  }, [draft.exactMonth, exactYearNumber]);

  const liveZodiac = useMemo(() => {
    if (draft.mode !== 'exact') return null;
    if (!isValidExactDate(draft.exactMonth, draft.exactDay, draft.includeYear ? exactYearNumber : null)) {
      return null;
    }
    return getZodiacSign(draft.exactMonth, draft.exactDay);
  }, [draft.mode, draft.exactMonth, draft.exactDay, draft.includeYear, exactYearNumber]);

  const approxZodiac = useMemo(() => {
    if (draft.mode !== 'approximate') return null;
    const built = buildBirthdayFromDraft(draft);
    if (!built || built.type !== 'approximate') return null;
    return getZodiacForApproximate(built);
  }, [draft]);

  const exactYearValue =
    !Number.isNaN(exactYearNumber) && exactYearNumber >= 1900 && exactYearNumber <= CURRENT_YEAR
      ? exactYearNumber
      : CURRENT_YEAR;

  const handleExactMonthOrYearChange = (month: number, yearStr: string, includeYear: boolean) => {
    const parsedYear = includeYear ? Number.parseInt(yearStr, 10) : 2024;
    const safeYear =
      !Number.isNaN(parsedYear) && parsedYear >= 1900 ? parsedYear : 2024;
    const maxDay = getDaysInMonth(month, safeYear);
    onDraftChange({
      exactMonth: month,
      exactYear: yearStr,
      includeYear,
      exactDay: Math.min(draft.exactDay, maxDay),
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onContinue();
  };

  const selectClass =
    'min-h-[46px] w-full rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-[15px] text-[var(--bd-text-primary)] focus:border-[var(--bd-accent-strong)] focus:outline-none sm:text-sm';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* A. Name */}
      <PaperSurface variant="parchment" silhouette="primary" className="p-5 sm:p-7">
        <label
          htmlFor="budday-friend-name"
          className="font-display block text-2xl font-medium leading-snug text-[var(--bd-text-primary)] sm:text-[28px]"
        >
          Who are we remembering?
        </label>
        <input
          id="budday-friend-name"
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Enter their name"
          autoComplete="name"
          autoCapitalize="words"
          className="mt-4 min-h-[48px] w-full rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-input)] px-4 text-base text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none"
        />
      </PaperSurface>

      {/* B. Birthday Knowledge Selection */}
      <PaperSurface variant="dotgrid" className="p-5 sm:p-7">
        <h2 className="font-display text-xl font-medium leading-snug text-[var(--bd-text-primary)] sm:text-2xl">
          How well do you know their BUD-DAY?
        </h2>

        <div
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
          role="radiogroup"
          aria-label="Birthday knowledge"
        >
          <button
            type="button"
            role="radio"
            aria-checked={draft.mode === 'exact'}
            onClick={() => onDraftChange({ mode: 'exact' })}
            className={`press-tactile flex min-h-[76px] w-full items-center gap-3.5 rounded-[11px] border p-4 text-left cursor-pointer ${
              draft.mode === 'exact'
                ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] ring-1 ring-[var(--bd-accent-strong)]'
                : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] hover:border-[var(--bd-border-strong)]'
            }`}
          >
            <Calendar
              className="h-5 w-5 shrink-0 text-[var(--bd-accent-strong)]"
              aria-hidden="true"
            />
            <span className="text-xs font-bold leading-snug tracking-[0.04em] text-[var(--bd-text-primary)]">
              I KNOW EXACT DATE OF BUD-DAY
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={draft.mode === 'approximate'}
            onClick={() => onDraftChange({ mode: 'approximate' })}
            className={`press-tactile flex min-h-[76px] w-full items-center gap-3.5 rounded-[11px] border p-4 text-left cursor-pointer ${
              draft.mode === 'approximate'
                ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] ring-1 ring-[var(--bd-accent-strong)]'
                : 'border-[var(--bd-accent-strong)]/60 bg-[var(--bd-surface-parchment)] hover:border-[var(--bd-accent-strong)] hover:bg-[var(--bd-surface-selected)]/70'
            }`}
          >
            <HelpCircle
              className="h-5 w-5 shrink-0 text-[var(--bd-accent-strong)]"
              aria-hidden="true"
            />
            <span className="text-xs font-bold leading-snug tracking-[0.04em] text-[var(--bd-text-primary)]">
              I KNOW ROUGH DATE OF BUD-DAY
            </span>
          </button>
        </div>

        {/* C. Exact Date Path — Custom Calendar Picker matching Birthday Calendar */}
        {draft.mode === 'exact' && (
          <div className="animate-unveil mt-6 space-y-4 border-t border-[var(--bd-border-subtle)] pt-5">
            <CustomDatePicker
              month={draft.exactMonth}
              day={Math.min(draft.exactDay, maxExactDay)}
              year={exactYearValue}
              includeYear={draft.includeYear}
              minYear={1900}
              maxYear={CURRENT_YEAR}
              onSelectDate={({ month, day, year }) =>
                onDraftChange({
                  exactMonth: month,
                  exactDay: day,
                  exactYear: String(year),
                })
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex min-h-[42px] items-center gap-2.5 rounded-[9px] border border-[var(--bd-accent-strong)]/50 bg-[var(--bd-surface-parchment)] px-3.5 text-xs font-medium text-[var(--bd-text-primary)] hover:border-[var(--bd-accent-strong)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={!draft.includeYear}
                  onChange={(e) =>
                    handleExactMonthOrYearChange(
                      draft.exactMonth,
                      draft.exactYear || String(CURRENT_YEAR),
                      !e.target.checked
                    )
                  }
                  className="h-4 w-4 rounded accent-[var(--bd-accent-strong)]"
                />
                <span>I don’t know the birth year</span>
              </label>
            </div>

            {/* Live automatically calculated zodiac display */}
            {liveZodiac && (
              <div
                aria-live="polite"
                className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[var(--bd-border-subtle)] pt-3.5 text-sm"
              >
                <span className="text-[var(--bd-text-secondary)]">
                  Zodiac sign
                </span>
                <span className="font-display text-lg font-medium text-[var(--bd-text-primary)]">
                  {liveZodiac.symbol} {liveZodiac.name}
                  <span className="ml-2 font-body text-xs font-normal text-[var(--bd-text-muted)]">
                    {liveZodiac.element}
                  </span>
                </span>
              </div>
            )}
          </div>
        )}

        {/* D. Rough Date Path — STRICTLY 3 simple choices */}
        {draft.mode === 'approximate' && (
          <div className="animate-unveil mt-6 space-y-4 border-t border-[var(--bd-border-subtle)] pt-5">
            <div
              className="grid grid-cols-1 gap-2 sm:grid-cols-3"
              role="radiogroup"
              aria-label="Approximate birthday type"
            >
              {(
                [
                  { id: 'around_month', label: 'Around Month' },
                  { id: 'around_date', label: 'Around Date' },
                  { id: 'custom_range', label: 'Custom Date Range' },
                ] as { id: ApproximateKind; label: string }[]
              ).map((item) => {
                const active = draft.approxKind === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onDraftChange({ approxKind: item.id })}
                    className={`press-tactile min-h-[44px] rounded-[9px] border px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
                        : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {draft.approxKind === 'around_month' && (
              <div>
                <label
                  htmlFor="bd-approx-month"
                  className="mb-1.5 block text-xs font-medium text-[var(--bd-text-secondary)]"
                >
                  Around Month
                </label>
                <select
                  id="bd-approx-month"
                  value={draft.approxMonth}
                  onChange={(e) =>
                    onDraftChange({
                      approxMonth: Number.parseInt(e.target.value, 10),
                    })
                  }
                  className={selectClass}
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
              </div>
            )}

            {draft.approxKind === 'around_date' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="bd-approx-date-month"
                    className="mb-1.5 block text-xs font-medium text-[var(--bd-text-secondary)]"
                  >
                    Month
                  </label>
                  <select
                    id="bd-approx-date-month"
                    value={draft.approxMonth}
                    onChange={(e) => {
                      const m = Number.parseInt(e.target.value, 10);
                      onDraftChange({
                        approxMonth: m,
                        approxDay: Math.min(
                          draft.approxDay,
                          getDaysInMonth(m, 2024)
                        ),
                      });
                    }}
                    className={selectClass}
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
                </div>

                <div>
                  <label
                    htmlFor="bd-approx-date-day"
                    className="mb-1.5 block text-xs font-medium text-[var(--bd-text-secondary)]"
                  >
                    Around Day
                  </label>
                  <select
                    id="bd-approx-date-day"
                    value={Math.min(
                      draft.approxDay,
                      getDaysInMonth(draft.approxMonth, 2024)
                    )}
                    onChange={(e) =>
                      onDraftChange({
                        approxDay: Number.parseInt(e.target.value, 10),
                      })
                    }
                    className={`${selectClass} tabular-nums`}
                  >
                    {Array.from(
                      { length: getDaysInMonth(draft.approxMonth, 2024) },
                      (_, i) => i + 1
                    ).map((d) => (
                      <option
                        key={d}
                        value={d}
                        className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
                      >
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {draft.approxKind === 'custom_range' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="bd-range-start-month"
                      className="mb-1.5 block text-xs font-medium text-[var(--bd-text-secondary)]"
                    >
                      From month
                    </label>
                    <select
                      id="bd-range-start-month"
                      value={draft.rangeStartMonth}
                      onChange={(e) => {
                        const m = Number.parseInt(e.target.value, 10);
                        onDraftChange({
                          rangeStartMonth: m,
                          rangeStartDay: Math.min(
                            draft.rangeStartDay,
                            getDaysInMonth(m, 2024)
                          ),
                        });
                      }}
                      className={selectClass}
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
                  </div>

                  <div>
                    <label
                      htmlFor="bd-range-start-day"
                      className="mb-1.5 block text-xs font-medium text-[var(--bd-text-secondary)]"
                    >
                      From day
                    </label>
                    <select
                      id="bd-range-start-day"
                      value={Math.min(
                        draft.rangeStartDay,
                        getDaysInMonth(draft.rangeStartMonth, 2024)
                      )}
                      onChange={(e) =>
                        onDraftChange({
                          rangeStartDay: Number.parseInt(e.target.value, 10),
                        })
                      }
                      className={`${selectClass} tabular-nums`}
                    >
                      {Array.from(
                        { length: getDaysInMonth(draft.rangeStartMonth, 2024) },
                        (_, i) => i + 1
                      ).map((d) => (
                        <option
                          key={d}
                          value={d}
                          className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
                        >
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="bd-range-end-month"
                      className="mb-1.5 block text-xs font-medium text-[var(--bd-text-secondary)]"
                    >
                      To month
                    </label>
                    <select
                      id="bd-range-end-month"
                      value={draft.rangeEndMonth}
                      onChange={(e) => {
                        const m = Number.parseInt(e.target.value, 10);
                        onDraftChange({
                          rangeEndMonth: m,
                          rangeEndDay: Math.min(
                            draft.rangeEndDay,
                            getDaysInMonth(m, 2024)
                          ),
                        });
                      }}
                      className={selectClass}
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
                  </div>

                  <div>
                    <label
                      htmlFor="bd-range-end-day"
                      className="mb-1.5 block text-xs font-medium text-[var(--bd-text-secondary)]"
                    >
                      To day
                    </label>
                    <select
                      id="bd-range-end-day"
                      value={Math.min(
                        draft.rangeEndDay,
                        getDaysInMonth(draft.rangeEndMonth, 2024)
                      )}
                      onChange={(e) =>
                        onDraftChange({
                          rangeEndDay: Number.parseInt(e.target.value, 10),
                        })
                      }
                      className={`${selectClass} tabular-nums`}
                    >
                      {Array.from(
                        { length: getDaysInMonth(draft.rangeEndMonth, 2024) },
                        (_, i) => i + 1
                      ).map((d) => (
                        <option
                          key={d}
                          value={d}
                          className="bg-[var(--bd-surface-modal)] text-[var(--bd-text-primary)]"
                        >
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Clear approximate status + zodiac certainty feedback */}
            {approxZodiac && (
              <div className="border-t border-[var(--bd-border-subtle)] pt-3 text-xs leading-relaxed text-[var(--bd-text-secondary)]">
                <p>Saved as an approximate date — never shown as confirmed.</p>
                <p className="mt-1 font-medium text-[var(--bd-text-primary)]">
                  {approxZodiac.message}
                </p>
              </div>
            )}
          </div>
        )}
      </PaperSurface>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-primary)] px-4 py-3 text-sm text-[var(--bd-text-primary)]"
        >
          {errorMessage}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="press-tactile inline-flex min-h-[46px] items-center justify-center rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-5 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="press-tactile inline-flex min-h-[48px] items-center justify-center rounded-[10px] bg-[var(--bd-btn-bg)] px-7 text-sm font-semibold text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
        >
          Continue
        </button>
      </div>
    </form>
  );
}
