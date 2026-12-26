/**
 * Deterministic pastel colour index selector for friend cards.
 * Guarantees each person keeps the same theme-compatible pastel tint
 * across refreshes and sessions without altering FriendRecord.
 */
export const PASTEL_VARIANT_COUNT = 6;

export function getFriendPastelIndex(friendId: string): number {
  let hash = 5381;
  for (let i = 0; i < friendId.length; i += 1) {
    hash = (hash * 33) ^ friendId.charCodeAt(i);
  }
  return Math.abs(hash) % PASTEL_VARIANT_COUNT;
}
