import { useEffect } from 'react';
import { Check, Undo2 } from 'lucide-react';

interface ToastBannerProps {
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
  onDismiss: () => void;
}

/**
 * Small, tactile confirmation banner for save and archive actions.
 * Supports an optional inline Undo action without obstructing primary controls.
 */
export function ToastBanner({
  message,
  actionLabel,
  onAction,
  durationMs,
  onDismiss,
}: ToastBannerProps) {
  const effectiveDuration = durationMs ?? (actionLabel && onAction ? 6000 : 3200);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, effectiveDuration);
    return () => window.clearTimeout(timer);
  }, [message, effectiveDuration, onDismiss]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-unveil pointer-events-none fixed inset-x-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 flex justify-center sm:inset-x-auto sm:left-6 sm:justify-start"
    >
      <div className="pointer-events-auto inline-flex items-center gap-3 rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-btn-bg)] px-4 py-2.5 text-sm font-medium text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-lg)]">
        <span className="inline-flex items-center gap-2">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </span>

        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="press-tactile inline-flex min-h-[30px] items-center gap-1 rounded-[6px] border border-current/25 bg-white/10 px-2.5 text-xs font-semibold tracking-[0.04em] uppercase hover:bg-white/20 cursor-pointer whitespace-nowrap"
          >
            <Undo2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{actionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
