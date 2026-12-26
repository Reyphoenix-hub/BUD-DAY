import { AvatarBadge } from '@/src/components/AvatarBadge';
import { formatDaysRemainingLabel } from '@/src/utils/birthday';
import { getFriendPastelIndex } from '@/src/utils/cardPalette';
import type { EnrichedFriend } from '@/src/utils/search';

interface FriendCardProps {
  entry: EnrichedFriend;
  onSelect: (friendId: string) => void;
}

/**
 * Reusable dot-grid friend card with deterministic theme-compatible pastel tint.
 * Intentionally restrained: Name, Birthday, Zodiac (when exact), Photo/initials,
 * Days remaining, Relationship (if assigned), Age turning (if known), Approximate indicator.
 */
export function FriendCard({ entry, onSelect }: FriendCardProps) {
  const { friend, meta } = entry;
  const daysLabel = formatDaysRemainingLabel(
    meta.daysRemaining,
    meta.isApproximate
  );
  const pastelIndex = getFriendPastelIndex(friend.id);

  return (
    <button
      type="button"
      onClick={() => onSelect(friend.id)}
      data-pastel={pastelIndex}
      className="press-tactile paper-dotgrid friend-pastel-card paper-silhouette-alt flex min-h-[80px] w-full items-center gap-3.5 p-3.5 text-left hover:brightness-[0.97] dark:hover:brightness-[1.08] cursor-pointer sm:p-4"
      aria-label={`Open ${friend.name}, birthday ${meta.formattedDate}`}
    >
      <AvatarBadge
        name={friend.name}
        photoDataUrl={friend.photoDataUrl}
        size="md"
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate text-[15px] font-semibold leading-snug text-[var(--bd-text-primary)]">
            {friend.name}
          </h3>
          <span
            className={`shrink-0 text-xs font-semibold tabular-nums whitespace-nowrap ${
              meta.isToday
                ? 'text-[var(--bd-accent-strong)]'
                : 'text-[var(--bd-text-secondary)]'
            }`}
          >
            {daysLabel}
          </span>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[var(--bd-text-secondary)] tabular-nums">
          <span>{meta.formattedDate}</span>
          {meta.isApproximate && (
            <>
              <span aria-hidden="true">·</span>
              <span>Approx.</span>
            </>
          )}
          {meta.zodiac && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {meta.zodiac.symbol} {meta.zodiac.name}
              </span>
            </>
          )}
        </div>

        {(friend.relationship || meta.ageTurning !== null) && (
          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[var(--bd-text-muted)] tabular-nums">
            {friend.relationship && <span>{friend.relationship}</span>}
            {friend.relationship && meta.ageTurning !== null && (
              <span aria-hidden="true">·</span>
            )}
            {meta.ageTurning !== null && (
              <span>Turning {meta.ageTurning}</span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
