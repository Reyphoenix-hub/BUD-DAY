import type {
  BirthdayInfo,
  DuplicateMatch,
  FriendRecord,
} from '@/src/types';

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function isSameOrCloseBirthday(a: BirthdayInfo, b: BirthdayInfo): boolean {
  if (a.type === 'exact' && b.type === 'exact') {
    return a.month === b.month && a.day === b.day;
  }
  if (a.type === 'approximate' && b.type === 'approximate') {
    if (a.month !== b.month) return false;
    if (a.kind === 'around_date' && b.kind === 'around_date' && a.day && b.day) {
      return Math.abs(a.day - b.day) <= 2;
    }
    return a.kind === b.kind;
  }
  if (a.type === 'exact' && b.type === 'approximate') {
    if (b.kind === 'around_date' && b.day) {
      return a.month === b.month && Math.abs(a.day - b.day) <= 2;
    }
    return a.month === b.month;
  }
  if (a.type === 'approximate' && b.type === 'exact') {
    if (a.kind === 'around_date' && a.day) {
      return a.month === b.month && Math.abs(a.day - b.day) <= 2;
    }
    return a.month === b.month;
  }
  return false;
}

/**
 * Finds possible duplicate friends without blocking the user.
 * Compares normalized name similarity and birthday overlap.
 */
export function findPotentialDuplicates(
  friends: FriendRecord[],
  candidateName: string,
  candidateBirthday: BirthdayInfo,
  excludeId?: string
): DuplicateMatch[] {
  const normCandidate = normalizeName(candidateName);
  if (!normCandidate) return [];

  const matches: DuplicateMatch[] = [];

  for (const friend of friends) {
    if (friend.deletedAt || friend.archivedAt) continue;
    if (excludeId && friend.id === excludeId) continue;

    const normExisting = normalizeName(friend.name);
    if (!normExisting) continue;

    const exactName = normCandidate === normExisting;
    const distance = levenshteinDistance(normCandidate, normExisting);
    const similarName =
      exactName ||
      (normCandidate.length >= 4 &&
        normExisting.length >= 4 &&
        distance <= 2) ||
      (normCandidate.split(' ')[0].length >= 3 &&
        normCandidate.split(' ')[0] === normExisting.split(' ')[0] &&
        isSameOrCloseBirthday(candidateBirthday, friend.birthday));

    const matchingDate = isSameOrCloseBirthday(candidateBirthday, friend.birthday);

    if (exactName && matchingDate) {
      matches.push({
        friend,
        reason: 'Same name and birthday date',
      });
    } else if (similarName && matchingDate) {
      matches.push({
        friend,
        reason: 'Very similar name and birthday window',
      });
    } else if (exactName) {
      matches.push({
        friend,
        reason: 'A person with this name already exists',
      });
    }
  }

  return matches;
}
