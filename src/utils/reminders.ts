import type {
  AppNotification,
  AppSettings,
  FriendRecord,
  NotificationCategory,
} from '@/src/types';
import { computeBirthdayMeta, startOfLocalDay } from './birthday';

export const DEFAULT_REMINDER_OPTIONS = [
  { days: 7, label: '7 days before', shortLabel: '7 days' },
  { days: 3, label: '3 days before', shortLabel: '3 days' },
  { days: 1, label: '1 day before', shortLabel: '1 day' },
  { days: 0, label: 'On the birthday', shortLabel: 'Same day' },
] as const;

const STANDARD_INTERVAL_SET = new Set<number>([7, 3, 1, 0]);

/**
 * Resolves the effective reminder timings for a friend:
 * - If reminders are disabled individually, returns empty list.
 * - If `hasCustomOverride` is true, strictly respects the person's own `daysBefore`.
 * - Otherwise inherits global `defaultReminderDays`.
 */
export function getEffectiveReminderDays(
  friend: FriendRecord,
  settings: AppSettings
): number[] {
  if (friend.reminder && friend.reminder.enabled === false) {
    return [];
  }
  if (friend.reminder?.hasCustomOverride) {
    return [...new Set(friend.reminder.daysBefore)]
      .filter((d) => Number.isFinite(d) && d >= 0 && d <= 365)
      .sort((a, b) => b - a);
  }
  return [...new Set(settings.defaultReminderDays)]
    .filter((d) => Number.isFinite(d) && d >= 0 && d <= 365)
    .sort((a, b) => b - a);
}

/**
 * Builds a deterministic notification ID keyed by friend, target occurrence date,
 * and reminder interval. Editing a birthday changes the key so updated dates produce
 * fresh reminders without duplicating unchanged ones.
 */
function buildStableNotificationId(
  friendId: string,
  occurrenceDate: Date,
  tag: string
): string {
  const y = occurrenceDate.getFullYear();
  const m = String(occurrenceDate.getMonth() + 1).padStart(2, '0');
  const d = String(occurrenceDate.getDate()).padStart(2, '0');
  return `notif_${friendId}_${y}${m}${d}_${tag}`;
}

export function formatReminderIntervalLabel(days: number): string {
  if (days === 0) return 'On the birthday';
  if (days === 1) return '1 day before';
  return `${days} days before`;
}

/**
 * Synchronizes due reminder notifications without duplicating existing records
 * or overwriting read/dismissed states.
 */
export function reconcileNotifications(
  friends: FriendRecord[],
  existing: AppNotification[],
  settings: AppSettings,
  referenceDate: Date = new Date()
): { notifications: AppNotification[]; newlyCreated: AppNotification[] } {
  if (!settings.inAppNotificationsEnabled) {
    return { notifications: existing, newlyCreated: [] };
  }

  const today = startOfLocalDay(referenceDate);
  const existingIds = new Set(existing.map((n) => n.id));
  const newlyCreated: AppNotification[] = [];
  const nowIso = new Date().toISOString();

  for (const friend of friends) {
    if (friend.archivedAt || friend.deletedAt) continue;

    const meta = computeBirthdayMeta(friend.birthday, today);

    // Skip approximate reminders when globally disabled
    if (meta.isApproximate && !settings.includeApproximateReminders) {
      continue;
    }

    const effectiveDays = getEffectiveReminderDays(friend, settings);
    if (effectiveDays.length === 0) continue;

    // 1. Standard & custom date reminders
    for (const daysBefore of effectiveDays) {
      // Never send a confirmed "today" notification for an approximate birthday
      if (meta.isApproximate && daysBefore === 0) continue;

      if (meta.daysRemaining !== daysBefore) continue;

      const id = buildStableNotificationId(
        friend.id,
        meta.nextOccurrenceDate,
        `d${daysBefore}`
      );
      if (existingIds.has(id)) continue;

      let category: NotificationCategory = 'upcoming';
      let title = 'A BUD-DAY is approaching!';
      let description = '';

      if (meta.isApproximate) {
        category = STANDARD_INTERVAL_SET.has(daysBefore) ? 'upcoming' : 'custom';
        title = 'An approximate BUD-DAY is near';
        description = `${friend.name}'s estimated birthday window (${meta.formattedDate}) starts in about ${daysBefore} ${
          daysBefore === 1 ? 'day' : 'days'
        }. Exact date is not confirmed.`;
      } else if (daysBefore === 0) {
        category = 'today';
        title = "It's someone's special day!";
        description = `Today is ${friend.name}'s birthday. Make sure they know you remembered.`;
      } else if (STANDARD_INTERVAL_SET.has(daysBefore)) {
        category = 'upcoming';
        title = 'A BUD-DAY is approaching!';
        description =
          daysBefore === 1
            ? `${friend.name}'s birthday is tomorrow. A good time to prepare your message.`
            : `${friend.name}'s birthday is coming up in ${daysBefore} days. Maybe it's time to think about something special.`;
      } else {
        category = 'custom';
        title = 'Personal birthday reminder';
        description = `${friend.name}'s birthday is in ${daysBefore} days (${meta.formattedDate}).`;
      }

      const notif: AppNotification = {
        id,
        friendId: friend.id,
        friendName: friend.name,
        category,
        title,
        description,
        birthdayLabel: meta.formattedDate,
        isApproximate: meta.isApproximate,
        daysBefore,
        createdAt: nowIso,
        read: false,
        dismissed: false,
        browserSentAt: null,
      };
      newlyCreated.push(notif);
      existingIds.add(id);
    }

    // 2. Gentle preparation checklist reminder for exact birthdays within 3 days
    if (!meta.isApproximate && meta.daysRemaining >= 0 && meta.daysRemaining <= 3) {
      const checklist = friend.preparationChecklist ?? [];
      const remainingTasks = checklist.filter((t) => !t.completed).length;
      if (remainingTasks > 0) {
        const prepId = buildStableNotificationId(
          friend.id,
          meta.nextOccurrenceDate,
          'prep'
        );
        if (!existingIds.has(prepId)) {
          const notif: AppNotification = {
            id: prepId,
            friendId: friend.id,
            friendName: friend.name,
            category: 'preparation',
            title: 'Preparation check-in',
            description: `${remainingTasks} ${
              remainingTasks === 1 ? 'thing is' : 'things are'
            } still left on ${friend.name}'s checklist.`,
            birthdayLabel: meta.formattedDate,
            isApproximate: false,
            daysBefore: meta.daysRemaining,
            createdAt: nowIso,
            read: false,
            dismissed: false,
            browserSentAt: null,
          };
          newlyCreated.push(notif);
          existingIds.add(prepId);
        }
      }
    }
  }

  if (newlyCreated.length === 0) {
    return { notifications: existing, newlyCreated: [] };
  }

  const merged = [...newlyCreated, ...existing].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
  return { notifications: merged, newlyCreated };
}

export function getUnreadNotificationCount(
  notifications: AppNotification[]
): number {
  return notifications.filter((n) => !n.dismissed && !n.read).length;
}
