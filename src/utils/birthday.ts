import type {
  ApproximateBirthday,
  ApproximateZodiacAssessment,
  BirthdayInfo,
  ComputedBirthdayMeta,
  ExactBirthday,
  ZodiacInfo,
} from '@/src/types';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(month: number, year: number): number {
  const safeMonth = Math.max(1, Math.min(12, Math.floor(month)));
  return new Date(year, safeMonth, 0).getDate();
}

/**
 * Normalizes a calendar date to midnight local time to avoid DST/time-of-day off-by-one bugs.
 */
export function startOfLocalDay(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Resolves a month/day for a given year, handling Feb 29 cleanly (observed Feb 28 in non-leap years).
 */
export function resolveMonthDayForYear(
  month: number,
  day: number,
  year: number
): Date {
  const safeMonth = Math.max(1, Math.min(12, Math.floor(month)));
  const maxDay =
    safeMonth === 2 && day === 29 && !isLeapYear(year)
      ? 28
      : getDaysInMonth(safeMonth, year);
  const safeDay = Math.max(1, Math.min(maxDay, Math.floor(day)));
  return new Date(year, safeMonth - 1, safeDay);
}

/**
 * Whole days difference between two local midnight dates (b - a).
 */
export function diffInCalendarDays(from: Date, to: Date): number {
  const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((utcTo - utcFrom) / 86_400_000);
}

/**
 * Calculates the next occurrence of a month/day relative to `referenceDate`,
 * correctly crossing Dec -> Jan boundaries and handling Feb 29.
 */
export function getNextOccurrence(
  month: number,
  day: number,
  referenceDate: Date = new Date()
): { date: Date; daysRemaining: number } {
  const today = startOfLocalDay(referenceDate);
  const thisYearCandidate = resolveMonthDayForYear(
    month,
    day,
    today.getFullYear()
  );
  if (thisYearCandidate >= today) {
    return {
      date: thisYearCandidate,
      daysRemaining: diffInCalendarDays(today, thisYearCandidate),
    };
  }
  const nextYearCandidate = resolveMonthDayForYear(
    month,
    day,
    today.getFullYear() + 1
  );
  return {
    date: nextYearCandidate,
    daysRemaining: diffInCalendarDays(today, nextYearCandidate),
  };
}

/**
 * Determines the western zodiac sign from an exact month (1-12) and day (1-31).
 */
export function getZodiacSign(month: number, day: number): ZodiacInfo {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) {
    return { name: 'Aries', symbol: '♈', element: 'Fire' };
  }
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) {
    return { name: 'Taurus', symbol: '♉', element: 'Earth' };
  }
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    return { name: 'Gemini', symbol: '♊', element: 'Air' };
  }
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
    return { name: 'Cancer', symbol: '♋', element: 'Water' };
  }
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
    return { name: 'Leo', symbol: '♌', element: 'Fire' };
  }
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    return { name: 'Virgo', symbol: '♍', element: 'Earth' };
  }
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    return { name: 'Libra', symbol: '♎', element: 'Air' };
  }
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    return { name: 'Scorpio', symbol: '♏', element: 'Water' };
  }
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    return { name: 'Sagittarius', symbol: '♐', element: 'Fire' };
  }
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) {
    return { name: 'Capricorn', symbol: '♑', element: 'Earth' };
  }
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) {
    return { name: 'Aquarius', symbol: '♒', element: 'Air' };
  }
  return { name: 'Pisces', symbol: '♓', element: 'Water' };
}

function formatMonthDay(month: number, day: number, short = false): string {
  const m = (short ? MONTH_SHORT_NAMES : MONTH_NAMES)[
    Math.max(0, Math.min(11, month - 1))
  ];
  return `${m} ${day}`;
}

export function formatApproximateLabel(
  birthday: ApproximateBirthday,
  short = false
): string {
  const names = short ? MONTH_SHORT_NAMES : MONTH_NAMES;
  const monthName = names[Math.max(0, Math.min(11, birthday.month - 1))];

  if (birthday.kind === 'custom_range' && birthday.startMonth && birthday.endMonth) {
    const start = birthday.startDay
      ? formatMonthDay(birthday.startMonth, birthday.startDay, short)
      : names[Math.max(0, Math.min(11, birthday.startMonth - 1))];
    const end = birthday.endDay
      ? formatMonthDay(birthday.endMonth, birthday.endDay, short)
      : names[Math.max(0, Math.min(11, birthday.endMonth - 1))];
    return `${start} – ${end}`;
  }

  if (birthday.kind === 'around_date' && birthday.day) {
    return `Around ${formatMonthDay(birthday.month, birthday.day, short)}`;
  }

  return birthday.label ? birthday.label : `Around ${monthName}`;
}

/**
 * Computes countdown metadata for either exact or approximate birthdays.
 * Approximate birthdays are explicitly flagged and never assigned a zodiac sign.
 */
export function computeBirthdayMeta(
  birthday: BirthdayInfo,
  referenceDate: Date = new Date()
): ComputedBirthdayMeta {
  if (birthday.type === 'exact') {
    const { date, daysRemaining } = getNextOccurrence(
      birthday.month,
      birthday.day,
      referenceDate
    );
    const hasYear = typeof birthday.year === 'number' && birthday.year > 1890;
    const ageTurning = hasYear ? date.getFullYear() - (birthday.year as number) : null;

    return {
      daysRemaining,
      isToday: daysRemaining === 0,
      isApproximate: false,
      nextOccurrenceDate: date,
      ageTurning: ageTurning !== null && ageTurning >= 0 ? ageTurning : null,
      zodiac: getZodiacSign(birthday.month, birthday.day),
      formattedDate: formatMonthDay(birthday.month, birthday.day, false),
      shortDate: formatMonthDay(birthday.month, birthday.day, true),
    };
  }

  // Approximate birthday handling: use anchor day (or mid-month/range start) purely for sorting/upcoming windows.
  const anchorMonth =
    birthday.kind === 'custom_range' && birthday.startMonth
      ? birthday.startMonth
      : birthday.month;
  const anchorDay =
    birthday.kind === 'around_date' && birthday.day
      ? birthday.day
      : birthday.kind === 'custom_range' && birthday.startDay
        ? birthday.startDay
        : 1;

  const { date, daysRemaining } = getNextOccurrence(
    anchorMonth,
    anchorDay,
    referenceDate
  );
  const hasYear = typeof birthday.year === 'number' && birthday.year > 1890;
  const ageTurning = hasYear ? date.getFullYear() - (birthday.year as number) : null;

  return {
    daysRemaining,
    isToday: false, // Never falsely celebrate an approximate date as confirmed "Today"
    isApproximate: true,
    nextOccurrenceDate: date,
    ageTurning: ageTurning !== null && ageTurning >= 0 ? ageTurning : null,
    zodiac: null, // Zodiac requires an exact confirmed birth date
    formattedDate: formatApproximateLabel(birthday, false),
    shortDate: formatApproximateLabel(birthday, true),
  };
}

export function formatDaysRemainingLabel(
  daysRemaining: number,
  isApproximate = false
): string {
  if (isApproximate) {
    if (daysRemaining === 0) return 'Approx. soon';
    if (daysRemaining === 1) return '~1 day';
    return `~${daysRemaining} days`;
  }
  if (daysRemaining === 0) return 'Today';
  if (daysRemaining === 1) return 'Tomorrow';
  return `${daysRemaining} days`;
}

export function parseExactBirthdayFromInput(value: string): ExactBirthday | null {
  if (!value) return null;
  const parts = value.split('-').map((n) => Number.parseInt(n, 10));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [year, month, day] = parts;
  if (month < 1 || month > 12 || day < 1 || day > getDaysInMonth(month, year)) {
    return null;
  }
  return { type: 'exact', month, day, year };
}

export function formatExactBirthdayToInput(
  birthday: ExactBirthday | null
): string {
  if (!birthday) return '';
  const y = String(birthday.year ?? new Date().getFullYear()).padStart(4, '0');
  const m = String(birthday.month).padStart(2, '0');
  const d = String(birthday.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidExactDate(
  month: number,
  day: number,
  year?: number | null
): boolean {
  if (!Number.isInteger(month) || month < 1 || month > 12) return false;
  if (!Number.isInteger(day) || day < 1) return false;
  // Use leap year 2024 when year is omitted so Feb 29 remains valid
  const checkYear = typeof year === 'number' && year >= 1900 ? year : 2024;
  return day <= getDaysInMonth(month, checkYear);
}

/**
 * Evaluates whether an approximate birthday cleanly maps to a single zodiac sign
 * or spans multiple signs (in which case it explicitly reports uncertainty).
 */
export function getZodiacForApproximate(
  birthday: ApproximateBirthday
): ApproximateZodiacAssessment {
  const seen = new Map<string, ZodiacInfo>();

  const recordDay = (m: number, d: number) => {
    const z = getZodiacSign(m, d);
    if (!seen.has(z.name)) seen.set(z.name, z);
  };

  const refYear = 2024; // leap year so Feb 29 is covered safely

  if (birthday.kind === 'around_month') {
    const maxDay = getDaysInMonth(birthday.month, refYear);
    for (let d = 1; d <= maxDay; d += 1) {
      recordDay(birthday.month, d);
    }
  } else if (birthday.kind === 'around_date' && birthday.day) {
    const center = new Date(
      refYear,
      birthday.month - 1,
      Math.min(birthday.day, getDaysInMonth(birthday.month, refYear))
    );
    // Approximate "around date" uses a ±4 day window for zodiac certainty
    for (let offset = -4; offset <= 4; offset += 1) {
      const candidate = new Date(center);
      candidate.setDate(center.getDate() + offset);
      recordDay(candidate.getMonth() + 1, candidate.getDate());
    }
  } else if (
    birthday.kind === 'custom_range' &&
    birthday.startMonth &&
    birthday.endMonth
  ) {
    const startD = birthday.startDay ?? 1;
    const endD = birthday.endDay ?? getDaysInMonth(birthday.endMonth, refYear);
    const start = new Date(
      refYear,
      birthday.startMonth - 1,
      Math.min(startD, getDaysInMonth(birthday.startMonth, refYear))
    );
    const endYear =
      birthday.endMonth < birthday.startMonth ||
      (birthday.endMonth === birthday.startMonth && endD < startD)
        ? refYear + 1
        : refYear;
    const end = new Date(
      endYear,
      birthday.endMonth - 1,
      Math.min(endD, getDaysInMonth(birthday.endMonth, endYear))
    );

    const cursor = new Date(start);
    let safety = 0;
    while (cursor <= end && safety < 370) {
      recordDay(cursor.getMonth() + 1, cursor.getDate());
      cursor.setDate(cursor.getDate() + 1);
      safety += 1;
    }
  } else {
    return {
      status: 'uncertain',
      sign: null,
      candidates: [],
      message: 'Zodiac uncertain until an exact date is known.',
    };
  }

  const candidates = Array.from(seen.values());
  if (candidates.length === 1) {
    const single = candidates[0];
    return {
      status: 'certain',
      sign: single,
      candidates,
      message: `${single.symbol} ${single.name} (fits within this range)`,
    };
  }

  if (candidates.length === 2) {
    return {
      status: 'uncertain',
      sign: null,
      candidates,
      message: `Zodiac uncertain (${candidates[0].name} or ${candidates[1].name})`,
    };
  }

  return {
    status: 'uncertain',
    sign: null,
    candidates,
    message: 'Zodiac uncertain — this range spans multiple signs.',
  };
}

