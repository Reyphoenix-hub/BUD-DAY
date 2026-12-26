interface DrawerHandleProps {
  isOpen: boolean;
  unreadCount?: number;
  variant?: 'paper' | 'cosmic';
  onClick: () => void;
}

/**
 * Tactile scrapbook-tab drawer handle anchored top-left.
 * Designed with >= 44px touch target and crisp keyboard focus state.
 */
export function DrawerHandle({
  isOpen,
  unreadCount = 0,
  variant = 'paper',
  onClick,
}: DrawerHandleProps) {
  const label = isOpen
    ? 'Close navigation menu'
    : unreadCount > 0
      ? `Open navigation menu (${unreadCount} unread ${unreadCount === 1 ? 'notification' : 'notifications'})`
      : 'Open navigation menu';

  const surfaceClass =
    variant === 'cosmic'
      ? 'border border-white/20 bg-[rgba(14,20,44,0.72)] text-[#f2f5fc] backdrop-blur-md hover:bg-[rgba(28,36,72,0.82)] shadow-[0_8px_24px_rgba(0,0,0,0.38)]'
      : 'paper-parchment border border-[var(--bd-border-strong)] text-[var(--bd-text-primary)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-surface-selected)]';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-expanded={isOpen}
      aria-controls="budday-navigation-drawer"
      className={`press-tactile group relative inline-flex h-11 min-w-[44px] items-center gap-2.5 rounded-r-[12px] rounded-l-[4px] px-3.5 cursor-pointer shrink-0 ${surfaceClass}`}
    >
      {/* Physical-feeling linen pull-tab lines */}
      <span className="flex flex-col items-start gap-[4px]" aria-hidden="true">
        <span className="block h-[1.75px] w-4 rounded-full bg-current transition-transform duration-150 group-hover:translate-x-[1px]" />
        <span className="block h-[1.75px] w-3 rounded-full bg-current opacity-80 transition-transform duration-150 group-hover:translate-x-[2px]" />
        <span className="block h-[1.75px] w-4 rounded-full bg-current transition-transform duration-150 group-hover:translate-x-[1px]" />
      </span>
      <span className="text-xs font-semibold tracking-wide whitespace-nowrap">
        Menu
      </span>
      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          className={`inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-none tabular-nums ${
            variant === 'cosmic'
              ? 'bg-[#ff7f70] text-[#180c10]'
              : 'bg-[var(--bd-btn-bg)] text-[var(--bd-btn-text)]'
          }`}
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </button>
  );
}
