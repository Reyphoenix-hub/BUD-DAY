import {
  ArrowLeft,
  Bell,
  Cake,
  Check,
  CheckCheck,
  Clock,
  ListChecks,
  Trash2,
} from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';
import type { AppNotification, NotificationCategory } from '@/src/types';

interface NotificationsViewProps {
  notifications: AppNotification[];
  onBack: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  onOpenFriend: (friendId: string) => void;
  onOpenChecklist: (friendId: string) => void;
  onOpenSettings: () => void;
}

const CATEGORY_META: Record<
  NotificationCategory,
  { label: string; icon: typeof Bell }
> = {
  upcoming: { label: 'Upcoming birthday', icon: Bell },
  today: { label: 'Birthday today', icon: Cake },
  custom: { label: 'Custom reminder', icon: Clock },
  preparation: { label: 'Preparation reminder', icon: ListChecks },
};

function formatRelativeCreated(iso: string): string {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return '';
  const diffMin = Math.max(0, Math.floor((Date.now() - time) / 60_000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function NotificationsView({
  notifications,
  onBack,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
  onClearAll,
  onOpenFriend,
  onOpenChecklist,
  onOpenSettings,
}: NotificationsViewProps) {
  const visible = notifications.filter((n) => !n.dismissed);
  const unreadCount = visible.filter((n) => !n.read).length;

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
          onClick={onOpenSettings}
          className="press-tactile inline-flex min-h-[40px] items-center rounded-[9px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3.5 text-xs font-semibold text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
        >
          Reminder settings
        </button>
      </div>

      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-[var(--bd-text-primary)] sm:text-4xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-[var(--bd-text-secondary)] tabular-nums">
            {unreadCount > 0
              ? `${unreadCount} unread ${unreadCount === 1 ? 'reminder' : 'reminders'}`
              : 'All caught up'}
          </p>
        </div>

        {visible.length > 0 && (
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border)] bg-[var(--bd-surface-elevated)] px-3 text-xs font-medium text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClearAll}
              className="press-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[var(--bd-border)] px-3 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear all</span>
            </button>
          </div>
        )}
      </header>

      {visible.length === 0 ? (
        <PaperSurface variant="parchment" className="p-8 text-center">
          <p className="font-display text-xl font-medium text-[var(--bd-text-primary)]">
            Quiet for now
          </p>
          <p className="mx-auto mt-1.5 max-w-[40ch] text-sm text-[var(--bd-text-secondary)]">
            Thoughtful nudges will appear here when a saved birthday enters your
            reminder window.
          </p>
        </PaperSurface>
      ) : (
        <ul className="space-y-3">
          {visible.map((item) => {
            const cat = CATEGORY_META[item.category];
            const Icon = cat.icon;
            return (
              <li key={item.id}>
                <PaperSurface
                  variant={item.read ? 'dotgrid' : 'parchment'}
                  className={`p-4 sm:p-5 ${
                    !item.read
                      ? 'border-[var(--bd-accent-strong)]'
                      : 'opacity-90'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--bd-border)] ${
                        item.category === 'today'
                          ? 'bg-[var(--bd-btn-bg)] text-[var(--bd-btn-text)]'
                          : 'bg-[var(--bd-surface-elevated)] text-[var(--bd-accent-strong)]'
                      }`}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[11px] font-semibold tracking-[0.04em] text-[var(--bd-text-muted)]">
                          {cat.label}
                          {item.isApproximate ? ' · Approximate' : ''}
                          {!item.read ? ' · New' : ''}
                        </span>
                        <span className="text-[11px] text-[var(--bd-text-muted)] tabular-nums">
                          {formatRelativeCreated(item.createdAt)}
                        </span>
                      </div>

                      <h2 className="font-display mt-1 text-lg font-medium leading-snug text-[var(--bd-text-primary)]">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--bd-text-secondary)]">
                        {item.description}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!item.read) onMarkRead(item.id);
                            onOpenFriend(item.friendId);
                          }}
                          className="press-tactile inline-flex min-h-[36px] items-center rounded-[8px] bg-[var(--bd-btn-bg)] px-3 text-xs font-semibold text-[var(--bd-btn-text)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer"
                        >
                          Open {item.friendName}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (!item.read) onMarkRead(item.id);
                            onOpenChecklist(item.friendId);
                          }}
                          className="press-tactile inline-flex min-h-[36px] items-center rounded-[8px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-3 text-xs font-medium text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
                        >
                          Checklist
                        </button>

                        {!item.read && (
                          <button
                            type="button"
                            onClick={() => onMarkRead(item.id)}
                            className="press-tactile inline-flex min-h-[36px] items-center gap-1 rounded-[8px] px-2.5 text-xs font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Mark read</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onDismiss(item.id)}
                          aria-label={`Dismiss notification for ${item.friendName}`}
                          className="press-tactile ml-auto inline-flex min-h-[36px] items-center rounded-[8px] px-2.5 text-xs font-medium text-[var(--bd-text-muted)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                </PaperSurface>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
