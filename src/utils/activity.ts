import type { ActivityEvent, ActivityEventType } from '@/src/types';
import { createId } from './format';

export const MAX_ACTIVITY_EVENTS = 50;

/**
 * Appends a genuine user-triggered activity event with a stable ID and real timestamp.
 * Never invents or backfills historical activity.
 */
export function appendActivityEvent(
  current: ActivityEvent[],
  type: ActivityEventType,
  label: string,
  relatedId?: string,
  nowIso: string = new Date().toISOString()
): ActivityEvent[] {
  const cleanedLabel = label.trim();
  if (!cleanedLabel) return current;

  const entry: ActivityEvent = {
    id: createId('act'),
    type,
    label: cleanedLabel,
    timestamp: nowIso,
    relatedId,
  };

  return [entry, ...current].slice(0, MAX_ACTIVITY_EVENTS);
}

/**
 * Formats a real ISO timestamp into a concise human-readable relative label.
 */
export function formatActivityTimestamp(
  iso: string,
  referenceDate: Date = new Date()
): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return '';
  const diffMs = Math.max(0, referenceDate.getTime() - parsed);
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(parsed).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}
