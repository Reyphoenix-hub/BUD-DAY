import { useEffect, useRef } from 'react';
import { Home, X } from 'lucide-react';
import type { NavigationRoute } from '@/src/types';
import { DRAWER_NAV_ITEMS } from './navConfig';

interface NavigationDrawerProps {
  isOpen: boolean;
  activeRoute: NavigationRoute;
  unreadCount?: number;
  onSelectRoute: (route: NavigationRoute) => void;
  onClose: () => void;
}

/**
 * Sliding left navigation drawer themed via CSS variables.
 * Strictly displays only section names and consistent icons — no descriptions, stats, or widgets.
 */
export function NavigationDrawer({
  isOpen,
  activeRoute,
  unreadCount = 0,
  onSelectRoute,
  onClose,
}: NavigationDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
      id="budday-navigation-drawer"
    >
      {/* Dimmed backdrop */}
      <div
        className="animate-backdrop-in fixed inset-0 bg-[var(--bd-backdrop)] backdrop-blur-[1.5px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer paper panel */}
      <aside className="animate-drawer-in relative z-10 flex h-full w-[min(82vw,310px)] flex-col border-r border-[var(--bd-border-strong)] bg-[var(--bd-surface-drawer)] shadow-[var(--bd-shadow-lg)]">
        {/* Top bar with clear close control */}
        <div className="pt-safe flex items-center justify-between border-b border-[var(--bd-border-subtle)] px-4 pb-3">
          <button
            type="button"
            onClick={() => {
              onSelectRoute('dashboard');
              onClose();
            }}
            className="press-tactile inline-flex min-h-[44px] items-center gap-2.5 rounded-[8px] px-2 text-sm font-medium text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] whitespace-nowrap cursor-pointer"
          >
            <Home className="h-[18px] w-[18px] shrink-0 text-[var(--bd-text-secondary)]" aria-hidden="true" />
            <span>Home</span>
          </button>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="press-tactile flex h-11 w-11 items-center justify-center rounded-[8px] text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation links: names + icons ONLY (with subtle numeric badge on Notifications) */}
        <nav
          className="pb-safe flex-1 overflow-y-auto px-3 py-3"
          aria-label="Sections"
        >
          <ul className="space-y-1">
            {DRAWER_NAV_ITEMS.map(({ route, label, icon: Icon }) => {
              const isActive = activeRoute === route;
              const showBadge = route === 'notifications' && unreadCount > 0;
              return (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRoute(route);
                      onClose();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`press-tactile flex min-h-[48px] w-full items-center gap-3.5 rounded-[10px] px-3.5 text-left text-[15px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--bd-surface-selected)] text-[var(--bd-text-primary)]'
                        : 'text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)]'
                    }`}
                  >
                    <Icon
                      className={`h-[19px] w-[19px] shrink-0 ${
                        isActive
                          ? 'text-[var(--bd-accent-strong)]'
                          : 'text-[var(--bd-text-muted)]'
                      }`}
                      strokeWidth={isActive ? 2.1 : 1.75}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                    {showBadge && (
                      <span
                        className="inline-flex min-w-[20px] h-[20px] items-center justify-center rounded-full bg-[var(--bd-btn-bg)] px-1.5 text-[11px] font-semibold leading-none text-[var(--bd-btn-text)] tabular-nums shrink-0"
                        aria-label={`${unreadCount} unread`}
                      >
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </div>
  );
}
