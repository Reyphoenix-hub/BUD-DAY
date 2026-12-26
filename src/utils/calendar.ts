import type { ApproximateBirthday, ExactBirthday, FriendRecord } from '@/src/types';
import {
  computeBirthdayMeta,
  getDaysInMonth,
  isLeapYear,
  startOfLocalDay,
} from './birthday';
import type { EnrichedFriend } from './search';

export interface CalendarGridCell {
  day: number; // 1..31
  date: Date;
  isToday: boolean;
  exactBirthdays: EnrichedFriend[];
  approxBirthdays: EnrichedFriend[];
}

export interface CalendarMonthData {
  year: number;
  month: number; // 1..12
  leadingEmptyCells: number; // 0 (Sun) .. 6 (Sat)
  cells: CalendarGridCell[];
  approxInMonth: EnrichedFriend[];
  exactCount: number;
  approxCount: number;
}

/**
 * Consistent Feb 29 convention:
 * - In leap years, observed on Feb 29.
 * - In non-leap years, observed on Feb 28.
 */
export function matchesExactBirthdayOnDate(
  birthday: ExactBirthday,
  year: number,
  month: number,
  day: number
): boolean {
  if (birthday.month === 2 && birthday.day === 29 && !isLeapYear(year)) {
    return month === 2 && day === 28;
  }
  return birthday.month === month && birthday.day === day;
}

/**
 * Checks whether an approximate birthday's specific day or custom range covers (month, day).
 * Note: `around_month` intentionally returns false here so we NEVER pin it onto an arbitrary single day;
 * instead it is shown in the distinct "Approximate this month" section.
 */
export function matchesApproximateDayOnCalendar(
  birthday: ApproximateBirthday,
  year: number,
  month: number,
  day: number
): boolean {
  if (birthday.kind === 'around_month') {
    return false;
  }

  if (birthday.kind === 'around_date' && birthday.day) {
    const safeDay =
      birthday.month === 2 && birthday.day === 29 && !isLeapYear(year)
        ? 28
        : Math.min(birthday.day, getDaysInMonth(birthday.month, year));
    return birthday.month === month && safeDay === day;
  }

  if (
    birthday.kind === 'custom_range' &&
    birthday.startMonth &&
    birthday.endMonth
  ) {
    const startM = birthday.startMonth;
    const startD = birthday.startDay ?? 1;
    const endM = birthday.endMonth;
    const endD = birthday.endDay ?? getDaysInMonth(endM, year);

    const targetCode = month * 100 + day;
    const startCode = startM * 100 + startD;
    const endCode = endM * 100 + endD;

    if (startCode <= endCode) {
      return targetCode >= startCode && targetCode <= endCode;
    }
    // Year-wrapping range (e.g., Dec 20 – Jan 10)
    return targetCode >= startCode || targetCode <= endCode;
  }

  return false;
}

/**
 * Returns true if an approximate birthday falls in or overlaps the specified calendar month (1..12).
 */
export function doesApproximateOverlapMonth(
  birthday: ApproximateBirthday,
  year: number,
  month: number
): boolean {
  if (birthday.kind === 'around_month' || birthday.kind === 'around_date') {
    return birthday.month === month;
  }

  if (
    birthday.kind === 'custom_range' &&
    birthday.startMonth &&
    birthday.endMonth
  ) {
    const daysInMonth = getDaysInMonth(month, year);
    for (let d = 1; d <= daysInMonth; d += 1) {
      if (matchesApproximateDayOnCalendar(birthday, year, month, d)) {
        return true;
      }
    }
    return false;
  }

  return birthday.month === month;
}

/**
 * Returns true if a friend's birthday (exact or approximate) occurs within or overlaps
 * `[referenceDate, referenceDate + windowDays]`.
 */
export function doesFriendMatchUpcomingWindow(
  friend: FriendRecord,
  windowDays: number,
  referenceDate: Date = new Date()
): boolean {
  const start = startOfLocalDay(referenceDate);
  const meta = computeBirthdayMeta(friend.birthday, start);

  if (friend.birthday.type === 'exact') {
    return meta.daysRemaining >= 0 && meta.daysRemaining <= windowDays;
  }

  if (meta.daysRemaining >= 0 && meta.daysRemaining <= windowDays) {
    return true;
  }

  // Also include approximate custom ranges that are currently in progress
  if (friend.birthday.kind === 'custom_range') {
    for (let offset = 0; offset <= windowDays; offset += 1) {
      const candidate = new Date(start);
      candidate.setDate(start.getDate() + offset);
      if (
        matchesApproximateDayOnCalendar(
          friend.birthday,
          candidate.getFullYear(),
          candidate.getMonth() + 1,
          candidate.getDate()
        )
      ) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Returns true if a friend's birthday falls in or overlaps the given calendar month (1..12).
 */
export function doesFriendMatchMonth(
  friend: FriendRecord,
  year: number,
  month: number
): boolean {
  if (friend.birthday.type === 'exact') {
    return friend.birthday.month === month;
  }
  return doesApproximateOverlapMonth(friend.birthday, year, month);
}

/**
 * Builds the complete render model for a single calendar month without mutating records.
 */
export function buildCalendarMonthData(
  friends: FriendRecord[],
  year: number,
  month: number,
  referenceDate: Date = new Date()
): CalendarMonthData {
  const today = startOfLocalDay(referenceDate);
  const active = friends.filter((f) => !f.archivedAt && !f.deletedAt);
  const enriched: EnrichedFriend[] = active.map((friend) => ({
    friend,
    meta: computeBirthdayMeta(friend.birthday, today),
  }));

  const firstDayOfMonth = new Date(year, month - 1, 1);
  const leadingEmptyCells = firstDayOfMonth.getDay(); // 0 = Sun
  const totalDays = getDaysInMonth(month, year);

  const cells: CalendarGridCell[] = [];
  let exactCount = 0;

  for (let day = 1; day <= totalDays; day += 1) {
    const exactBirthdays = enriched
      .filter(
        ({ friend }) =>
          friend.birthday.type === 'exact' &&
          matchesExactBirthdayOnDate(friend.birthday, year, month, day)
      )
      .sort((a, b) => a.friend.name.localeCompare(b.friend.name));

    const approxBirthdays = enriched
      .filter(
        ({ friend }) =>
          friend.birthday.type === 'approximate' &&
          matchesApproximateDayOnCalendar(friend.birthday, year, month, day)
      )
      .sort((a, b) => a.friend.name.localeCompare(b.friend.name));

    exactCount += exactBirthdays.length;

    const isToday =
      today.getFullYear() === year &&
      today.getMonth() + 1 === month &&
      today.getDate() === day;

    cells.push({
      day,
      date: new Date(year, month - 1, day),
      isToday,
      exactBirthdays,
      approxBirthdays,
    });
  }

  const approxInMonth = enriched
    .filter(
      ({ friend }) =>
        friend.birthday.type === 'approximate' &&
        doesApproximateOverlapMonth(friend.birthday, year, month)
    )
    .sort((a, b) => a.meta.daysRemaining - b.meta.daysRemaining);

  return {
    year,
    month,
    leadingEmptyCells,
    cells,
    approxInMonth,
    exactCount,
    approxCount: approxInMonth.length,
  };
}
