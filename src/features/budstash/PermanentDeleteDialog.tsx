import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';
import { PaperSurface } from '@/src/components/PaperSurface';

interface PermanentDeleteDialogProps {
  friendName: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Confirmation modal guarding permanent deletion of an archived BUD-STASH person.
 * Prevents accidental one-click removal and clearly explains the data impact.
 */
export function PermanentDeleteDialog({
  friendName,
  onCancel,
  onConfirm,
}: PermanentDeleteDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!friendName) return;
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [friendName, onCancel]);

  if (!friendName) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="bd-perm-delete-title"
      aria-describedby="bd-perm-delete-desc"
    >
      <div
        className="animate-backdrop-in fixed inset-0 bg-[var(--bd-backdrop)] backdrop-blur-[2px]"
        onClick={onCancel}
        aria-hidden="true"
      />

      <PaperSurface
        variant="parchment"
        className="animate-unveil relative z-10 w-full max-w-md p-6 shadow-[var(--bd-shadow-lg)]"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400">
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="bd-perm-delete-title"
              className="font-display text-xl font-medium text-[var(--bd-text-primary)]"
            >
              Permanently delete {friendName}?
            </h2>
            <p
              id="bd-perm-delete-desc"
              className="mt-2 text-sm leading-relaxed text-[var(--bd-text-secondary)]"
            >
              Are you sure you want to permanently delete this person? Their
              archived information and associated records will be removed. This
              action cannot be undone through BUD-STASH.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="press-tactile inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] px-4 text-sm font-medium text-[var(--bd-text-primary)] hover:bg-[var(--bd-surface-secondary)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="press-tactile inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-500 cursor-pointer"
          >
            Permanently Delete
          </button>
        </div>
      </PaperSurface>
    </div>
  );
}
