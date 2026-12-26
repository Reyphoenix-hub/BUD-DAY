import React, { useState } from 'react';
import { ArrowLeft, Bell, Plus, X } from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';
import type { AppSettings } from '@/src/types';
import {
  getBrowserNotificationStatus,
  requestBrowserNotificationPermission,
} from '@/src/utils/browserNotifications';
import {
  DEFAULT_REMINDER_OPTIONS,
  formatReminderIntervalLabel,
} from '@/src/utils/reminders';

interface RemindersViewProps {
  settings: AppSettings;
  unreadCount: number;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenNotifications: () => void;
  onBack: () => void;
}

export function RemindersView({
  settings,
  unreadCount,
  onUpdateSettings,
  onOpenNotifications,
  onBack,
}: RemindersViewProps) {
  const [customDays, setCustomDays] = useState('');
  const [browserStatus, setBrowserStatus] = useState(() =>
    getBrowserNotificationStatus()
  );

  const toggleGlobalDay = (days: number) => {
    const base = [...new Set(settings.defaultReminderDays)];
    const updated = base.includes(days)
      ? base.filter((d) => d !== days)
      : [...base, days].sort((a, b) => b - a);
    onUpdateSettings({ defaultReminderDays: updated });
  };

  const handleAddCustom = (event: React.FormEvent) => {
    event.preventDefault();
    const num = Number.parseInt(customDays, 10);
    if (Number.isNaN(num) || num < 0 || num > 365) return;
    const updated = [...new Set([...settings.defaultReminderDays, num])].sort(
      (a, b) => b - a
    );
    onUpdateSettings({ defaultReminderDays: updated });
    setCustomDays('');
  };

  const handleEnableBrowser = async () => {
    const result = await requestBrowserNotificationPermission();
    setBrowserStatus(result);
    if (result === 'granted') {
      onUpdateSettings({
        notificationsEnabled: true,
        browserPromptDismissed: false,
      });
    } else {
      onUpdateSettings({ notificationsEnabled: false });
    }
  };

  const customIntervals = [...new Set(settings.defaultReminderDays)]
    .filter((d) => !DEFAULT_REMINDER_OPTIONS.some((opt) => opt.days === d))
    .sort((a, b) => b - a);

  const localTz = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return 'Local time';
    }
  })();

  return (
    <section className="animate-unveil mx-auto w-full max-w-3xl px-4 pb-28 pt-3 sm:px-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
        >
          <Bell className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Notifications{unreadCount > 0 ? ` (${unreadCount})` : ''}
          </span>
        </button>
      </div>

      <header className="mb-6">
        <h1 className="font-display text-3xl font-medium tracking-tight text-[var(--bd-text-primary)] sm:text-4xl">
          Reminders
        </h1>
        <p className="mt-1.5 text-sm text-[var(--bd-text-secondary)]">
          Set gentle defaults for new people. Individual profiles can always
          override these settings without being overwritten.
        </p>
      </header>

      <div className="space-y-5">
        {/* Global Default Reminder Timings */}
        <PaperSurface variant="parchment" className="p-5 sm:p-6">
          <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
            Default reminder timings
          </h2>
          <p className="mt-1 text-xs text-[var(--bd-text-muted)]">
            Choose one or more moments to be nudged before a birthday.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {DEFAULT_REMINDER_OPTIONS.map((opt) => {
              const selected = settings.defaultReminderDays.includes(opt.days);
              return (
                <button
                  key={opt.days}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleGlobalDay(opt.days)}
                  className={`press-tactile min-h-[40px] rounded-[9px] border px-3.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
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
            <div className="mt-3 flex flex-wrap gap-2">
              {customIntervals.map((days) => (
                <button
                  key={`gc-${days}`}
                  type="button"
                  onClick={() => toggleGlobalDay(days)}
                  className="press-tactile inline-flex min-h-[34px] items-center gap-1 rounded-[7px] border border-[var(--bd-accent-strong)] bg-[var(--bd-surface-selected)] px-2.5 text-xs font-medium text-[var(--bd-text-primary)] cursor-pointer"
                  aria-label={`Remove ${formatReminderIntervalLabel(days)}`}
                >
                  <span>{formatReminderIntervalLabel(days)}</span>
                  <X className="h-3 w-3 opacity-75" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleAddCustom} className="mt-4 flex flex-wrap gap-2">
            <input
              type="number"
              min="0"
              max="365"
              inputMode="numeric"
              value={customDays}
              onChange={(e) => setCustomDays(e.target.value)}
              placeholder="Custom days before (e.g., 14)"
              aria-label="Custom default reminder days"
              className="min-h-[44px] w-full max-w-[240px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-sm text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none tabular-nums"
            />
            <button
              type="submit"
              disabled={!customDays.trim()}
              className="press-tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add interval</span>
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--bd-border-subtle)] pt-4">
            <div>
              <label
                htmlFor="bd-global-reminder-time"
                className="text-sm font-medium text-[var(--bd-text-primary)]"
              >
                Preferred time
              </label>
              <p className="text-xs text-[var(--bd-text-muted)]">{localTz}</p>
            </div>
            <input
              id="bd-global-reminder-time"
              type="time"
              value={settings.defaultReminderTime}
              onChange={(e) =>
                onUpdateSettings({ defaultReminderTime: e.target.value })
              }
              className="min-h-[42px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-sm text-[var(--bd-text-primary)] tabular-nums focus:border-[var(--bd-accent-strong)] focus:outline-none"
            />
          </div>
        </PaperSurface>

        {/* In-app & Approximate toggles */}
        <PaperSurface variant="dotgrid" className="divide-y divide-[var(--bd-border-subtle)] p-5 sm:p-6">
          <label className="flex items-center justify-between gap-4 pb-4 cursor-pointer">
            <div>
              <span className="block text-sm font-semibold text-[var(--bd-text-primary)]">
                In-app notifications
              </span>
              <span className="block text-xs text-[var(--bd-text-secondary)]">
                Show approaching birthdays in your Notification Centre.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.inAppNotificationsEnabled}
              onChange={(e) =>
                onUpdateSettings({ inAppNotificationsEnabled: e.target.checked })
              }
              className="h-5 w-5 shrink-0 rounded accent-[var(--bd-accent-strong)]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 pt-4 cursor-pointer">
            <div>
              <span className="block text-sm font-semibold text-[var(--bd-text-primary)]">
                Include approximate birthdays
              </span>
              <span className="block text-xs text-[var(--bd-text-secondary)]">
                Clearly marked as estimates and never sent as confirmed birthday alerts.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.includeApproximateReminders}
              onChange={(e) =>
                onUpdateSettings({
                  includeApproximateReminders: e.target.checked,
                })
              }
              className="h-5 w-5 shrink-0 rounded accent-[var(--bd-accent-strong)]"
            />
          </label>
        </PaperSurface>

        {/* Browser Notifications explicit opt-in & honest limitation disclosure */}
        <PaperSurface variant="scrap" className="p-5 sm:p-6">
          <h2 className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
            Browser notifications
          </h2>

          {browserStatus === 'unsupported' && (
            <p className="mt-2 text-sm text-[var(--bd-text-secondary)]">
              Browser notifications aren’t supported in this browser. Your in-app
              Notification Centre will continue to keep track of reminders.
            </p>
          )}

          {browserStatus === 'denied' && (
            <p className="mt-2 text-sm leading-relaxed text-[var(--bd-text-secondary)]">
              Browser notifications are currently blocked. If you change your
              mind later, you can enable notifications for this site in your
              browser settings.
            </p>
          )}

          {browserStatus === 'default' && !settings.browserPromptDismissed && (
            <div className="mt-2 space-y-4">
              <p className="text-sm leading-relaxed text-[var(--bd-text-secondary)]">
                Would you like BUD-DAY to remind you about upcoming birthdays,
                even when you’re not looking at the app?
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleEnableBrowser}
                  className="press-tactile inline-flex min-h-[44px] items-center rounded-[10px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
                >
                  Enable browser notifications
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ browserPromptDismissed: true })
                  }
                  className="press-tactile inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-medium text-[var(--bd-text-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
                >
                  Not now
                </button>
              </div>
            </div>
          )}

          {browserStatus === 'default' && settings.browserPromptDismissed && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[var(--bd-text-secondary)]">
                Browser notifications are off for now.
              </p>
              <button
                type="button"
                onClick={handleEnableBrowser}
                className="press-tactile inline-flex min-h-[40px] items-center rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
              >
                Enable browser notifications
              </button>
            </div>
          )}

          {browserStatus === 'granted' && (
            <label className="mt-3 flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-sm text-[var(--bd-text-primary)]">
                Allow active-tab browser alerts
              </span>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) =>
                  onUpdateSettings({ notificationsEnabled: e.target.checked })
                }
                className="h-5 w-5 shrink-0 rounded accent-[var(--bd-accent-strong)]"
              />
            </label>
          )}

          <p className="mt-4 border-t border-[var(--bd-border-subtle)] pt-3 text-xs leading-relaxed text-[var(--bd-text-muted)]">
            Note: Because BUD-DAY currently stores everything locally without a
            server, browser alerts work while the app is open in a tab.
            Closed-app background push reminders would require future server
            infrastructure.
          </p>
        </PaperSurface>
      </div>
    </section>
  );
}
