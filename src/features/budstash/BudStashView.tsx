import { useMemo, useState } from 'react';
import { Archive, ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import { AvatarBadge } from '@/src/components/AvatarBadge';
import { PaperSurface } from '@/src/components/PaperSurface';
import { WashiTape } from '@/src/components/ScrapbookDecor';
import type { FriendRecord } from '@/src/types';
import { computeBirthdayMeta } from '@/src/utils/birthday';
import { formatArchivedDate, getArchivedFriends } from '@/src/utils/budStash';
import { PermanentDeleteDialog } from './PermanentDeleteDialog';

interface BudStashViewProps {
  friends: FriendRecord[];
  onBack: () => void;
  onOpenArchivedFriend: (friendId: string) => void;
  onRestoreFriend: (friendId: string) => void;
  onPermanentlyDeleteFriend: (friendId: string) => void;
}

/**
 * BUD-STASH: Warm personal archive for people removed from the active friend list.
 * Preserves full original records and supports safe restoration or confirmed permanent deletion.
 */
export function BudStashView({
  friends,
  onBack,
  onOpenArchivedFriend,
  onRestoreFriend,
  onPermanentlyDeleteFriend,
}: BudStashViewProps) {
  const [pendingDelete, setPendingDelete] = useState<FriendRecord | null>(null);

  const archivedFriends = useMemo(() => getArchivedFriends(friends), [friends]);

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    onPermanentlyDeleteFriend(pendingDelete.id);
    setPendingDelete(null);
  };

  return (
    <section className="animate-unveil mx-auto w-full max-w-4xl px-4 pb-28 pt-3 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="press-tactile inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 -ml-2 text-sm font-medium text-[var(--bd-text-secondary)] hover:bg-[var(--bd-surface-secondary)] hover:text-[var(--bd-text-primary)] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </button>

        {archivedFriends.length > 0 && (
          <span className="text-xs font-medium text-[var(--bd-text-muted)] tabular-nums">
            {archivedFriends.length}{' '}
            {archivedFriends.length === 1 ? 'kept safely' : 'kept safely'}
          </span>
        )}
      </div>

      <header className="mb-6 max-w-2xl">
        <p className="font-hand text-2xl leading-none text-[var(--bd-accent-strong)]">
          keepsake archive
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-medium tracking-[0.04em] uppercase text-[var(--bd-text-primary)] sm:text-4xl">
          BUD-STASH
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--bd-text-secondary)] sm:text-[15px]">
          Some connections are kept safely, even when they&apos;re no longer on
          the active list.
        </p>
      </header>

      {archivedFriends.length === 0 ? (
        <PaperSurface
          variant="parchment"
          silhouette="primary"
          className="relative flex flex-col items-center px-6 py-14 text-center sm:px-10"
        >
          <WashiTape className="absolute -top-2 left-1/2 -translate-x-1/2 -rotate-[1.2deg]" />
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--bd-border-strong)] bg-[var(--bd-surface-elevated)] text-[var(--bd-accent-strong)] shadow-[var(--bd-shadow-sm)]">
            <Archive className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[var(--bd-text-secondary)]">
            Your BUD-STASH is empty. People you move here will be safely kept.
          </p>
        </PaperSurface>
      ) : (
        <ul className="space-y-3.5">
          {archivedFriends.map((friend) => {
            const meta = computeBirthdayMeta(friend.birthday);
            const birthdayTypeLabel = meta.isApproximate
              ? 'Approximate birthday'
              : 'Exact birthday';
            const movedDateLabel = formatArchivedDate(
              friend.archivedAt ?? friend.deletedAt
            );

            return (
              <li key={friend.id}>
                <PaperSurface
                  variant="dotgrid"
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <button
                    type="button"
                    onClick={() => onOpenArchivedFriend(friend.id)}
                    className="press-tactile flex min-w-0 flex-1 items-center gap-4 text-left cursor-pointer"
                  >
                    <AvatarBadge
                      name={friend.name}
                      photoDataUrl={friend.photoDataUrl}
                      size="md"
                      className="opacity-90"
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display truncate text-xl font-medium text-[var(--bd-text-primary)]">
                        {friend.name}
                      </h2>
                      <p className="mt-0.5 text-sm text-[var(--bd-text-secondary)]">
                        <span className="font-medium text-[var(--bd-text-primary)]">
                          {meta.formattedDate}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{birthdayTypeLabel}</span>
                      </p>
                      <p className="mt-1 text-xs text-[var(--bd-text-muted)]">
                        Moved to BUD-STASH · {movedDateLabel}
                      </p>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[var(--bd-border-subtle)] pt-3 sm:shrink-0 sm:flex-nowrap sm:border-t-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => onRestoreFriend(friend.id)}
                      className="press-tactile inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[9px] bg-[var(--bd-btn-bg)] px-4 text-xs font-semibold tracking-[0.04em] uppercase text-[var(--bd-btn-text)] shadow-[var(--bd-shadow-sm)] hover:bg-[var(--bd-btn-hover)] whitespace-nowrap cursor-pointer sm:flex-none"
                    >
                      <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Restore</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPendingDelete(friend)}
                      className="press-tactile inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[9px] border border-red-500/35 bg-transparent px-3.5 text-xs font-semibold tracking-[0.03em] uppercase text-red-700 hover:bg-red-500/10 dark:text-red-400 whitespace-nowrap cursor-pointer sm:flex-none"
                    >
                      <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Permanently Delete</span>
                    </button>
                  </div>
                </PaperSurface>
              </li>
            );
          })}
        </ul>
      )}

      <PermanentDeleteDialog
        friendName={pendingDelete?.name ?? null}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
