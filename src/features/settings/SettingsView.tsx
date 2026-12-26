import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Plus,
  RotateCcw,
  User,
  X,
} from 'lucide-react';
import { AvatarBadge } from '@/src/components/AvatarBadge';
import { PaperSurface } from '@/src/components/PaperSurface';
import { useTheme } from '@/src/features/themes/ThemeContext';
import { DEFAULT_THEME_ID } from '@/src/features/themes/themes';
import { ThemeSelector } from '@/src/features/themes/ThemeSelector';
import type {
  AppSettings,
  BirthdayPeriodFilter,
  FriendSortOption,
  ReducedMotionPreference,
  UserProfile,
} from '@/src/types';
import {
  getBrowserNotificationStatus,
  requestBrowserNotificationPermission,
} from '@/src/utils/browserNotifications';
import {
  DEFAULT_REMINDER_OPTIONS,
  formatReminderIntervalLabel,
} from '@/src/utils/reminders';

interface SettingsViewProps {
  settings: AppSettings;
  profile: UserProfile;
  unreadCount: number;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetPreferences: () => void;
  onOpenProfile: () => void;
  onOpenNotifications: () => void;
  onBack: () => void;
}

export function SettingsView({
  settings,
  profile,
  unreadCount,
  onUpdateSettings,
  onResetPreferences,
  onOpenProfile,
  onOpenNotifications,
  onBack,
}: SettingsViewProps) {
  const { theme, setTheme } = useTheme();
  const [customDays, setCustomDays] = useState('');
  const [browserStatus, setBrowserStatus] = useState(() =>
    getBrowserNotificationStatus()
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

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

  const handleConfirmReset = () => {
    onResetPreferences();
    setTheme(DEFAULT_THEME_ID);
    setConfirmResetOpen(false);
  };

  const customIntervals = [...new Set(settings.defaultReminderDays)]
    .filter((d) => !DEFAULT_REMINDER_OPTIONS.some((opt) => opt.days === d))
    .sort((a, b) => b - a);

  const selectClass =
    'min-h-[42px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-sm text-[var(--bd-text-primary)] focus:border-[var(--bd-accent-strong)] focus:outline-none cursor-pointer';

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
        <p className="font-hand text-2xl leading-none text-[var(--bd-accent-strong)]">
          tailor your journal
        </p>
        <h1 className="font-display mt-1 text-3xl font-medium tracking-tight text-[var(--bd-text-primary)] sm:text-4xl">
          Settings
        </h1>
        <p className="mt-1.5 text-sm text-[var(--bd-text-secondary)]">
          Changes apply immediately and save on this device. Active theme:{' '}
          <span className="font-medium text-[var(--bd-text-primary)]">
            {theme.name}
          </span>
        </p>
      </header>

      <div className="space-y-6">
        {/* 1. APPEARANCE */}
        <PaperSurface variant="parchment" className="p-5 sm:p-7">
          <div className="mb-4">
            <h2 className="font-display text-xl font-medium uppercase tracking-[0.04em] text-[var(--bd-text-primary)]">
              Appearance
            </h2>
            <p className="mt-1 text-sm text-[var(--bd-text-secondary)]">
              Choose from three light stationery themes and two dark journal
              themes. Applies across every screen, drawer, modal, and scratchpad.
            </p>
          </div>
          <ThemeSelector />
        </PaperSurface>

        {/* 2. BIRTHDAY REMINDERS */}
        <PaperSurface variant="dotgrid" className="p-5 sm:p-7">
          <h2 className="font-display text-xl font-medium uppercase tracking-[0.04em] text-[var(--bd-text-primary)]">
            Birthday Reminders
          </h2>
          <p className="mt-1 text-sm text-[var(--bd-text-secondary)]">
            Global defaults apply to people without a custom schedule.
            Individual overrides set on a friend&apos;s profile are never overwritten.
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
                  key={`sc-${days}`}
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
              placeholder="Custom days before (0–365)"
              aria-label="Custom default reminder days"
              className="min-h-[42px] w-full max-w-[230px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-sm text-[var(--bd-text-primary)] placeholder:text-[var(--bd-text-muted)] focus:border-[var(--bd-accent-strong)] focus:outline-none tabular-nums"
            />
            <button
              type="submit"
              disabled={!customDays.trim()}
              className="press-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>

          <div className="mt-5 divide-y divide-[var(--bd-border-subtle)] border-t border-[var(--bd-border-subtle)] pt-1">
            <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <label
                htmlFor="bd-settings-reminder-time"
                className="text-sm font-medium text-[var(--bd-text-primary)]"
              >
                Preferred reminder time
              </label>
              <input
                id="bd-settings-reminder-time"
                type="time"
                value={settings.defaultReminderTime}
                onChange={(e) =>
                  onUpdateSettings({ defaultReminderTime: e.target.value })
                }
                className="min-h-[40px] rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-input)] px-3 text-sm text-[var(--bd-text-primary)] tabular-nums focus:border-[var(--bd-accent-strong)] focus:outline-none"
              />
            </div>

            <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-[var(--bd-text-primary)]">
                  In-app notifications
                </span>
                <span className="block text-xs text-[var(--bd-text-secondary)]">
                  Show upcoming birthdays inside the Notification Centre.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.inAppNotificationsEnabled}
                onChange={(e) =>
                  onUpdateSettings({
                    inAppNotificationsEnabled: e.target.checked,
                  })
                }
                className="h-5 w-5 shrink-0 accent-[var(--bd-accent-strong)]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-[var(--bd-text-primary)]">
                  Include approximate birthdays
                </span>
                <span className="block text-xs text-[var(--bd-text-secondary)]">
                  Always labeled as estimates and never shown as confirmed dates.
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
                className="h-5 w-5 shrink-0 accent-[var(--bd-accent-strong)]"
              />
            </label>

            {/* Browser notifications (explicit opt-in only) */}
            <div className="pt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--bd-text-primary)]">
                    Browser notifications
                  </p>
                  <p className="text-xs text-[var(--bd-text-secondary)]">
                    {browserStatus === 'unsupported'
                      ? 'Not supported in this browser.'
                      : browserStatus === 'denied'
                        ? 'Blocked in browser settings. Enable site notifications there to use alerts.'
                        : browserStatus === 'granted'
                          ? 'Permission granted — works while BUD-DAY is open in a tab.'
                          : 'Off until you choose to enable it.'}
                  </p>
                </div>

                {browserStatus === 'default' && (
                  <button
                    type="button"
                    onClick={handleEnableBrowser}
                    className="press-tactile inline-flex min-h-[40px] items-center rounded-[9px] bg-[var(--bd-btn-bg)] px-3.5 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
                  >
                    Enable
                  </button>
                )}

                {browserStatus === 'granted' && (
                  <input
                    type="checkbox"
                    aria-label="Allow active-tab browser notifications"
                    checked={settings.notificationsEnabled}
                    onChange={(e) =>
                      onUpdateSettings({
                        notificationsEnabled: e.target.checked,
                      })
                    }
                    className="h-5 w-5 shrink-0 accent-[var(--bd-accent-strong)] cursor-pointer"
                  />
                )}
              </div>
              <p className="mt-2 text-[11px] text-[var(--bd-text-muted)]">
                BUD-DAY runs locally without a server, so browser alerts only
                appear while the app is open in a tab.
              </p>
            </div>
          </div>
        </PaperSurface>

        {/* 3. PROFILE SHORTCUT */}
        <PaperSurface
          variant="dotgrid"
          className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {profile.photoDataUrl || profile.name.trim() ? (
              <AvatarBadge
                name={profile.name.trim() || 'Me'}
                photoDataUrl={profile.photoDataUrl}
                size="md"
              />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] text-[var(--bd-text-muted)]">
                <User className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-lg font-medium text-[var(--bd-text-primary)] truncate">
                {profile.name.trim() || 'My Profile'}
              </h2>
              <p className="text-xs text-[var(--bd-text-secondary)]">
                Edit your name, birthday, and profile picture.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            className="press-tactile inline-flex min-h-[42px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
          >
            <span>Open My Profile</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </PaperSurface>

        {/* 4. APPLICATION PREFERENCES (only real, implemented controls) */}
        <PaperSurface variant="dotgrid" className="p-5 sm:p-7">
          <h2 className="font-display text-xl font-medium uppercase tracking-[0.04em] text-[var(--bd-text-primary)]">
            Application Preferences
          </h2>

          <div className="mt-4 divide-y divide-[var(--bd-border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div>
                <label
                  htmlFor="bd-pref-sort"
                  className="block text-sm font-medium text-[var(--bd-text-primary)]"
                >
                  Default birthday sorting
                </label>
                <p className="text-xs text-[var(--bd-text-secondary)]">
                  Applied when opening the home dashboard.
                </p>
              </div>
              <select
                id="bd-pref-sort"
                value={settings.defaultSortBy ?? 'soonest'}
                onChange={(e) =>
                  onUpdateSettings({
                    defaultSortBy: e.target.value as FriendSortOption,
                  })
                }
                className={selectClass}
              >
                <option value="soonest">Soonest first</option>
                <option value="name_asc">Name (A–Z)</option>
                <option value="name_desc">Name (Z–A)</option>
                <option value="recent">Recently added</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div>
                <label
                  htmlFor="bd-pref-period"
                  className="block text-sm font-medium text-[var(--bd-text-primary)]"
                >
                  Default dashboard view
                </label>
                <p className="text-xs text-[var(--bd-text-secondary)]">
                  Which timeframe tab opens first on your home screen.
                </p>
              </div>
              <select
                id="bd-pref-period"
                value={settings.defaultDashboardPeriod ?? 'all'}
                onChange={(e) =>
                  onUpdateSettings({
                    defaultDashboardPeriod: e.target.value as BirthdayPeriodFilter,
                  })
                }
                className={selectClass}
              >
                <option value="all">All people</option>
                <option value="today">Today</option>
                <option value="next7">Next 7 days</option>
                <option value="next30">Next 30 days</option>
                <option value="this_month">This month</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5">
              <div>
                <label
                  htmlFor="bd-pref-motion"
                  className="block text-sm font-medium text-[var(--bd-text-primary)]"
                >
                  Motion &amp; animations
                </label>
                <p className="text-xs text-[var(--bd-text-secondary)]">
                  Follow your device setting or keep animations minimal.
                </p>
              </div>
              <select
                id="bd-pref-motion"
                value={settings.reducedMotionPreference ?? 'system'}
                onChange={(e) =>
                  onUpdateSettings({
                    reducedMotionPreference: e.target
                      .value as ReducedMotionPreference,
                  })
                }
                className={selectClass}
              >
                <option value="system">Follow device setting</option>
                <option value="reduce">Reduce motion</option>
              </select>
            </div>
          </div>
        </PaperSurface>

        {/* 5. RESET PREFERENCES */}
        <PaperSurface
          variant="scrap"
          className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6"
        >
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-[var(--bd-text-primary)]">
              Reset Preferences
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--bd-text-secondary)]">
              Restores default theme, reminder schedule, and display preferences
              without deleting any friends, profile info, gifts, notes,
              achievements, or BUD-STASH entries.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="press-tactile inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-xs font-semibold uppercase tracking-[0.04em] text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Reset Preferences</span>
          </button>
        </PaperSurface>
      </div>

      {/* Reset Preferences Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="bd-reset-prefs-title"
        >
          <div
            className="animate-backdrop-in fixed inset-0 bg-[var(--bd-backdrop)] backdrop-blur-[2px]"
            onClick={() => setConfirmResetOpen(false)}
            aria-hidden="true"
          />
          <PaperSurface
            variant="parchment"
            className="animate-unveil relative z-10 w-full max-w-md p-6 shadow-[var(--bd-shadow-lg)]"
          >
            <h2
              id="bd-reset-prefs-title"
              className="font-display text-xl font-medium text-[var(--bd-text-primary)]"
            >
              Reset application preferences?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--bd-text-secondary)]">
              This will reset your theme (to The Keepsake), default reminder
              timings, notification toggles, and display preferences.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--bd-text-muted)]">
              Your friends, birthdays, My Profile, gift ideas, scratchpad notes,
              achievements, and BUD-STASH archive will NOT be deleted.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="press-tactile inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-sm font-medium text-[var(--bd-text-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="press-tactile inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[var(--bd-btn-bg)] px-4 text-sm font-semibold text-[var(--bd-btn-text)] cursor-pointer"
              >
                Reset Preferences
              </button>
            </div>
          </PaperSurface>
        </div>
      )}
    </section>
  );
}
