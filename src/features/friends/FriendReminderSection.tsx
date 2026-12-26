import React, { useState } from 'react';
import { Bell, BellOff, Plus, RotateCcw, X } from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';
import type { AppSettings, FriendRecord, PerPersonReminder } from '@/src/types';
import {
  DEFAULT_REMINDER_OPTIONS,
  formatReminderIntervalLabel,
} from '@/src/utils/reminders';

interface FriendReminderSectionProps {
  friend: FriendRecord;
  globalSettings: AppSettings;
  onChangeReminder: (next: PerPersonReminder) => void;
}

export function FriendReminderSection({
  friend,
  globalSettings,
  onChangeReminder,
}: FriendReminderSectionProps) {
  const [customDays, setCustomDays] = useState('');

  const isEnabled = friend.reminder?.enabled !== false;
  const isCustomOverride = Boolean(friend.reminder?.hasCustomOverride);
  const activeDays = isCustomOverride
    ? friend.reminder.daysBefore
    : globalSettings.defaultReminderDays;

  const isApproximate = friend.birthday.type === 'approximate';

  const toggleDay = (days: number) => {
    const base = [...new Set(activeDays)];
    const exists = base.includes(days);
    const updated = exists
      ? base.filter((d) => d !== days)
      : [...base, days].sort((a, b) => b - a);

    onChangeReminder({
      ...friend.reminder,
      enabled: true,
      hasCustomOverride: true,
      daysBefore: updated,
    });
  };

  const handleAddCustom = (event: React.FormEvent) => {
    event.preventDefault();
    const num = Number.parseInt(customDays, 10);
    if (Number.isNaN(num) || num < 0 || num > 365) return;
    const updated = [...new Set([...activeDays, num])].sort((a, b) => b - a);
    onChangeReminder({
      ...friend.reminder,
      enabled: true,
      hasCustomOverride: true,
      daysBefore: updated,
    });
    setCustomDays('');
  };

  const handleResetToGlobal = () => {
    onChangeReminder({
      enabled: true,
      hasCustomOverride: false,
      daysBefore: [...globalSettings.defaultReminderDays],
    });
  };

  const customIntervals = [...new Set(activeDays)]
    .filter((d) => !DEFAULT_REMINDER_OPTIONS.some((opt) => opt.days === d))
    .sort((a, b) => b - a);

  return (
    <PaperSurface variant="dotgrid" className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
            Reminders
          </h2>
          <p className="mt-0.5 text-xs text-[var(--bd-text-muted)]">
            {!isEnabled
              ? 'Paused for this person only'
              : isCustomOverride
                ? 'Using personalised settings'
                : 'Following your global defaults'}
          </p>
        </div>

        <button
          type="button"
          aria-pressed={isEnabled}
          onClick={() =>
            onChangeReminder({
              ...friend.reminder,
              enabled: !isEnabled,
              daysBefore: activeDays,
            })
          }
          className={`press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${
            isEnabled
              ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
              : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-secondary)]'
          }`}
        >
          {isEnabled ? (
            <>
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              <span>On</span>
            </>
          ) : (
            <>
              <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Off</span>
            </>
          )}
        </button>
      </div>

      {isApproximate && (
        <p className="mt-3 rounded-[8px] border border-dashed border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)]/70 px-3 py-2 text-xs leading-relaxed text-[var(--bd-text-secondary)]">
          This birthday is approximate. Reminders are based on the estimated
          window and are never marked as a confirmed birthday.
        </p>
      )}

      {isEnabled && (
        <div className="mt-4 space-y-3.5">
          <div className="flex flex-wrap gap-2">
            {DEFAULT_REMINDER_OPTIONS.map((opt) => {
              // Skip "On the birthday" for approximate entries
              if (isApproximate && opt.days === 0) return null;
              const selected = activeDays.includes(opt.days);
              return (
                <button
                  key={opt.days}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleDay(opt.days)}
                  className={`press-tactile min-h-[38px] rounded-[8px] border px-3 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
                      : 'border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {customIntervals.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customIntervals.map((days) => (
                <button
                  key={`c-${days}`}
                  type="button"
                  onClick={() => toggleDay(days)}
                  className="press-tactile inline-flex min-h-[34px] items-center gap-1 rounded-[7px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] px-2.5 text-xs font-medium text-[var(--bd-text-primary)] cursor-pointer"
                  aria-label={`Remove ${formatReminderIntervalLabel(days)} reminder`}
                >
                  <span>{formatReminderIntervalLabel(days)}</span>
                  <X className="h-3 w-3 opacity-75" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleAddCustom} className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              min="0"
              max="365"
              inputMode="numeric"
              value={customDays}
              onChange={(e) => setCustomDays(e.target.value)}
              placeholder="Custom days before (e.g., 14)"
              aria-label="Custom reminder interval in days"
              className="min-h-[42px] w-full max-w-[230px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-xs text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none tabular-nums"
            />
            <button
              type="submit"
              disabled={!customDays.trim()}
              className="press-tactile inline-flex min-h-[42px] items-center gap-1 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>

            {isCustomOverride && (
              <button
                type="button"
                onClick={handleResetToGlobal}
                className="press-tactile ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] px-2.5 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Use global defaults</span>
              </button>
            )}
          </form>
        </div>
      )}
    </PaperSurface>
  );
}
