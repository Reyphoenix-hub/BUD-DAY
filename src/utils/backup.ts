import {
  CURRENT_SCHEMA_VERSION,
  createDefaultAchievements,
  createDefaultProfile,
  createDefaultSettings,
  createEmptyDatabase,
} from '@/src/data/storage';
import { DEFAULT_THEME_ID, isValidThemeId } from '@/src/features/themes/themes';
import type {
  AchievementsState,
  ActivityEvent,
  AppNotification,
  AppSettings,
  BudDayDatabase,
  FriendRecord,
  GiftIdea,
  SavedPhrase,
  ScratchpadNote,
  UserProfile,
} from '@/src/types';
import { getDaysInMonth, isValidExactDate } from './birthday';
import { createId } from './format';

export const BACKUP_FORMAT_TAG = 'bud-day-backup';
export const BACKUP_FORMAT_VERSION = 1;

export interface BudDayBackupFile {
  format: typeof BACKUP_FORMAT_TAG;
  formatVersion: number;
  schemaVersion: number;
  exportedAt: string;
  data: BudDayDatabase;
}

export interface BackupPreviewSummary {
  exportedAt: string | null;
  formatVersion: number | null;
  activeFriendCount: number;
  archivedFriendCount: number;
  assignedGiftCount: number;
  unassignedGiftCount: number;
  totalGiftCount: number;
  scratchpadNoteCount: number;
  checklistTaskCount: number;
  unlockedBadgeCount: number;
  hasProfileInfo: boolean;
  warnings: string[];
}

export type BackupParseResult =
  | {
      ok: true;
      data: BudDayDatabase;
      preview: BackupPreviewSummary;
    }
  | {
      ok: false;
      error: string;
      issues: string[];
    };

export type ConflictResolution = 'keep_existing' | 'use_imported' | 'keep_both';

export interface FriendImportConflict {
  importedId: string;
  imported: FriendRecord;
  existing: FriendRecord;
  reason: string;
}

export interface TextImportEntry {
  id: string;
  rawLine: string;
  name: string;
  month: number | null;
  day: number | null;
  year: number | null;
  status: 'valid' | 'ambiguous';
  issue?: string;
  include: boolean;
  possibleDuplicateName?: string;
}

export function getBackupFilename(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `bud-day-backup-${y}-${m}-${d}.json`;
}

/**
 * Computes human-readable counts for any validated BudDayDatabase snapshot.
 */
export function buildPreviewSummary(
  data: BudDayDatabase,
  exportedAt: string | null = null,
  formatVersion: number | null = null,
  warnings: string[] = []
): BackupPreviewSummary {
  const activeFriends = data.friends.filter((f) => !f.archivedAt && !f.deletedAt);
  const archivedFriends = data.friends.filter((f) => Boolean(f.archivedAt || f.deletedAt));
  const assignedGiftCount = data.friends.reduce(
    (sum, f) => sum + (Array.isArray(f.giftIdeas) ? f.giftIdeas.length : 0),
    0
  );
  const unassignedGiftCount = data.unassignedGiftIdeas.length;
  const checklistTaskCount = data.friends.reduce(
    (sum, f) =>
      sum +
      (Array.isArray(f.preparationChecklist)
        ? f.preparationChecklist.length
        : 0),
    0
  );
  const scratchpadNoteCount = data.scratchpadNotes.filter(
    (n) => n.content.trim().length > 0
  ).length;
  const unlockedBadgeCount = Object.keys(data.achievements.unlockedBadges).length;
  const hasProfileInfo = Boolean(
    data.profile.name.trim() || data.profile.birthday || data.profile.photoDataUrl
  );

  return {
    exportedAt,
    formatVersion,
    activeFriendCount: activeFriends.length,
    archivedFriendCount: archivedFriends.length,
    assignedGiftCount,
    unassignedGiftCount,
    totalGiftCount: assignedGiftCount + unassignedGiftCount,
    scratchpadNoteCount,
    checklistTaskCount,
    unlockedBadgeCount,
    hasProfileInfo,
    warnings,
  };
}

/**
 * Builds and validates a serializable JSON backup payload preserving all user-owned data & IDs.
 */
export function serializeBackup(
  database: BudDayDatabase,
  now: Date = new Date()
): { json: string; filename: string; summary: BackupPreviewSummary } {
  const exportedAt = now.toISOString();
  const payload: BudDayBackupFile = {
    format: BACKUP_FORMAT_TAG,
    formatVersion: BACKUP_FORMAT_VERSION,
    schemaVersion: database.schemaVersion || CURRENT_SCHEMA_VERSION,
    exportedAt,
    data: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      friends: database.friends,
      unassignedGiftIdeas: database.unassignedGiftIdeas,
      profile: database.profile,
      scratchpadNotes: database.scratchpadNotes,
      notifications: database.notifications,
      savedPhrases: database.savedPhrases,
      achievements: database.achievements,
      activityLog: database.activityLog,
      settings: database.settings,
    },
  };

  // Validate serializability before offering download
  const json = JSON.stringify(payload, null, 2);
  JSON.parse(json);

  return {
    json,
    filename: getBackupFilename(now),
    summary: buildPreviewSummary(payload.data, exportedAt, BACKUP_FORMAT_VERSION),
  };
}

function isValidFriendShape(raw: unknown): raw is FriendRecord {
  if (!raw || typeof raw !== 'object') return false;
  const f = raw as Partial<FriendRecord>;
  if (typeof f.id !== 'string' || !f.id.trim()) return false;
  if (typeof f.name !== 'string' || !f.name.trim()) return false;
  if (!f.birthday || typeof f.birthday !== 'object') return false;
  const b = f.birthday as { type?: string; month?: number; day?: number };
  if (b.type !== 'exact' && b.type !== 'approximate') return false;
  if (typeof b.month !== 'number' || b.month < 1 || b.month > 12) return false;
  return true;
}

function normalizeFriend(raw: FriendRecord): FriendRecord {
  return {
    ...raw,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    personalDetails:
      raw.personalDetails && typeof raw.personalDetails === 'object'
        ? raw.personalDetails
        : {},
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    giftIdeas: Array.isArray(raw.giftIdeas) ? raw.giftIdeas : [],
    preparationChecklist: Array.isArray(raw.preparationChecklist)
      ? raw.preparationChecklist
      : [],
    reminder:
      raw.reminder && typeof raw.reminder === 'object'
        ? {
            enabled: raw.reminder.enabled !== false,
            daysBefore: Array.isArray(raw.reminder.daysBefore)
              ? raw.reminder.daysBefore
              : [7, 3, 1, 0],
            hasCustomOverride: raw.reminder.hasCustomOverride,
            timeOfDay: raw.reminder.timeOfDay,
            customNote: raw.reminder.customNote,
          }
        : { enabled: true, daysBefore: [7, 3, 1, 0] },
    createdAt:
      typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt:
      typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
    archivedAt: raw.archivedAt ?? null,
    deletedAt: raw.deletedAt ?? null,
  };
}

/**
 * Validates and parses a user-selected JSON backup without modifying live data.
 */
export function validateAndParseBackupJson(rawText: string): BackupParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'This file is not valid JSON. Please choose a BUD-DAY backup file.',
      issues: ['Could not read file contents as structured backup data.'],
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'This file does not look like a BUD-DAY backup.',
      issues: ['Expected a backup object containing your BUD-DAY records.'],
    };
  }

  const root = parsed as Partial<BudDayBackupFile> & Partial<BudDayDatabase>;
  const warnings: string[] = [];

  // Support both wrapped envelope { format: 'bud-day-backup', data: {...} } and direct database JSON
  let candidate: Partial<BudDayDatabase>;
  let exportedAt: string | null = null;
  let formatVersion: number | null = null;

  if (root.data && typeof root.data === 'object') {
    if (root.format && root.format !== BACKUP_FORMAT_TAG) {
      return {
        ok: false,
        error: 'This file is from a different application format.',
        issues: [`Unexpected format identifier: ${String(root.format)}.`],
      };
    }
    candidate = root.data as Partial<BudDayDatabase>;
    exportedAt = typeof root.exportedAt === 'string' ? root.exportedAt : null;
    formatVersion =
      typeof root.formatVersion === 'number' ? root.formatVersion : null;
  } else if (Array.isArray(root.friends) || root.profile || root.settings) {
    candidate = root;
    warnings.push('Loaded an older unwrapped backup format. All valid records were preserved.');
  } else {
    return {
      ok: false,
      error: 'This backup file is incomplete or does not contain BUD-DAY data.',
      issues: ['Missing friend records, profile, and settings sections.'],
    };
  }

  const rawFriends = Array.isArray(candidate.friends) ? candidate.friends : [];
  if (candidate.friends !== undefined && !Array.isArray(candidate.friends)) {
    return {
      ok: false,
      error: 'The friends list in this backup is corrupted.',
      issues: ['Expected a list of friend records.'],
    };
  }

  const friends: FriendRecord[] = [];
  let skippedFriends = 0;
  for (const item of rawFriends) {
    if (isValidFriendShape(item)) {
      friends.push(normalizeFriend(item));
    } else {
      skippedFriends += 1;
    }
  }
  if (skippedFriends > 0) {
    warnings.push(
      `${skippedFriends} incomplete friend ${skippedFriends === 1 ? 'entry was' : 'entries were'} skipped.`
    );
  }

  // Deduplicate identical IDs inside the imported file defensively
  const seenIds = new Set<string>();
  const uniqueFriends: FriendRecord[] = [];
  for (const f of friends) {
    if (seenIds.has(f.id)) {
      warnings.push(`Duplicate ID skipped for "${f.name}".`);
      continue;
    }
    seenIds.add(f.id);
    uniqueFriends.push(f);
  }

  const unassignedGiftIdeas: GiftIdea[] = Array.isArray(
    candidate.unassignedGiftIdeas
  )
    ? candidate.unassignedGiftIdeas.filter(
        (g): g is GiftIdea =>
          Boolean(g && typeof g === 'object' && typeof g.id === 'string' && typeof g.title === 'string')
      )
    : [];

  const scratchpadNotes: ScratchpadNote[] = Array.isArray(
    candidate.scratchpadNotes
  )
    ? candidate.scratchpadNotes.filter(
        (n): n is ScratchpadNote =>
          Boolean(n && typeof n === 'object' && typeof n.id === 'string' && typeof n.content === 'string')
      )
    : [];

  const notifications: AppNotification[] = Array.isArray(candidate.notifications)
    ? candidate.notifications.filter(
        (n): n is AppNotification =>
          Boolean(n && typeof n === 'object' && typeof n.id === 'string' && typeof n.friendId === 'string')
      )
    : [];

  const savedPhrases: SavedPhrase[] = Array.isArray(candidate.savedPhrases)
    ? candidate.savedPhrases.filter(
        (p): p is SavedPhrase =>
          Boolean(p && typeof p === 'object' && typeof p.id === 'string' && typeof p.text === 'string')
      )
    : [];

  const activityLog: ActivityEvent[] = Array.isArray(candidate.activityLog)
    ? candidate.activityLog.filter(
        (e): e is ActivityEvent =>
          Boolean(e && typeof e === 'object' && typeof e.id === 'string' && typeof e.label === 'string' && typeof e.timestamp === 'string')
      )
    : [];

  const rawAch = candidate.achievements as Partial<AchievementsState> | undefined;
  const achievements: AchievementsState = {
    unlockedBadges:
      rawAch?.unlockedBadges && typeof rawAch.unlockedBadges === 'object'
        ? rawAch.unlockedBadges
        : createDefaultAchievements().unlockedBadges,
    checklistHistory:
      rawAch?.checklistHistory && typeof rawAch.checklistHistory === 'object'
        ? rawAch.checklistHistory
        : createDefaultAchievements().checklistHistory,
  };

  const rawProfile = candidate.profile as Partial<UserProfile> | undefined;
  const profile: UserProfile =
    rawProfile && typeof rawProfile === 'object'
      ? {
          name: typeof rawProfile.name === 'string' ? rawProfile.name : '',
          birthday: rawProfile.birthday ?? null,
          photoDataUrl:
            typeof rawProfile.photoDataUrl === 'string'
              ? rawProfile.photoDataUrl
              : null,
          updatedAt:
            typeof rawProfile.updatedAt === 'string'
              ? rawProfile.updatedAt
              : new Date().toISOString(),
        }
      : createDefaultProfile();

  const rawSettings = candidate.settings as Partial<AppSettings> | undefined;
  const theme =
    rawSettings && isValidThemeId(rawSettings.theme)
      ? rawSettings.theme
      : DEFAULT_THEME_ID;
  const settings: AppSettings = {
    ...createDefaultSettings(theme),
    ...(rawSettings ?? {}),
    theme,
  };

  const data: BudDayDatabase = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    friends: uniqueFriends,
    unassignedGiftIdeas,
    profile,
    scratchpadNotes,
    notifications,
    savedPhrases,
    achievements,
    activityLog,
    settings,
  };

  return {
    ok: true,
    data,
    preview: buildPreviewSummary(data, exportedAt, formatVersion, warnings),
  };
}

function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Detects exact ID collisions and potential name/birthday duplicates so merge
 * never silently overwrites or blindly merges two distinct people.
 */
export function analyzeFriendConflicts(
  existingFriends: FriendRecord[],
  importedFriends: FriendRecord[]
): { conflicts: FriendImportConflict[]; nonConflicting: FriendRecord[] } {
  const conflicts: FriendImportConflict[] = [];
  const nonConflicting: FriendRecord[] = [];

  for (const imp of importedFriends) {
    const byId = existingFriends.find((ex) => ex.id === imp.id);
    if (byId) {
      // Identical ID with identical updatedAt/name/birthday/gift count requires no prompt
      const isIdentical =
        byId.name === imp.name &&
        JSON.stringify(byId.birthday) === JSON.stringify(imp.birthday) &&
        byId.notes === imp.notes &&
        byId.archivedAt === imp.archivedAt &&
        byId.giftIdeas.length === imp.giftIdeas.length;
      if (isIdentical) {
        continue; // Already present unchanged
      }
      conflicts.push({
        importedId: imp.id,
        imported: imp,
        existing: byId,
        reason: 'Matches an existing person record (same ID) with different details.',
      });
      continue;
    }

    const impName = normalizeName(imp.name);
    const byName = existingFriends.find((ex) => normalizeName(ex.name) === impName);
    if (byName) {
      const sameBirthday =
        byName.birthday.type === imp.birthday.type &&
        byName.birthday.month === imp.birthday.month &&
        (byName.birthday.type === 'exact' && imp.birthday.type === 'exact'
          ? byName.birthday.day === imp.birthday.day
          : false);
      conflicts.push({
        importedId: imp.id,
        imported: imp,
        existing: byName,
        reason: sameBirthday
          ? 'Same name and birthday as an existing person.'
          : 'Same name as an existing person, with different details or birthday.',
      });
      continue;
    }

    nonConflicting.push(imp);
  }

  return { conflicts, nonConflicting };
}

/**
 * Safely merges an imported backup into existing data using explicit conflict resolutions.
 */
export function mergeDatabaseWithBackup(
  existing: BudDayDatabase,
  imported: BudDayDatabase,
  resolutions: Record<string, ConflictResolution> = {},
  includeProfileIfEmpty = true
): BudDayDatabase {
  const { conflicts, nonConflicting } = analyzeFriendConflicts(
    existing.friends,
    imported.friends
  );

  let nextFriends = [...existing.friends, ...nonConflicting];

  for (const conflict of conflicts) {
    const choice: ConflictResolution =
      resolutions[conflict.importedId] ?? 'keep_existing';
    if (choice === 'use_imported') {
      nextFriends = nextFriends.map((f) =>
        f.id === conflict.existing.id
          ? { ...conflict.imported, id: conflict.existing.id }
          : f
      );
    } else if (choice === 'keep_both') {
      const newId = createId('fr');
      nextFriends.push({
        ...conflict.imported,
        id: newId,
        giftIdeas: conflict.imported.giftIdeas.map((g) => ({
          ...g,
          id: createId('gift'),
        })),
        preparationChecklist: (conflict.imported.preparationChecklist ?? []).map(
          (t) => ({ ...t, id: createId('task') })
        ),
      });
    }
    // 'keep_existing' leaves existing record untouched
  }

  // Merge unassigned gifts by ID
  const existingGiftIds = new Set(existing.unassignedGiftIdeas.map((g) => g.id));
  const nextUnassigned = [
    ...existing.unassignedGiftIdeas,
    ...imported.unassignedGiftIdeas.filter((g) => !existingGiftIds.has(g.id)),
  ];

  // Merge scratchpad notes by ID
  const existingNoteIds = new Set(existing.scratchpadNotes.map((n) => n.id));
  const nextNotes = [
    ...existing.scratchpadNotes,
    ...imported.scratchpadNotes.filter((n) => !existingNoteIds.has(n.id)),
  ];

  // Merge saved phrases by ID & text
  const existingPhraseIds = new Set(existing.savedPhrases.map((p) => p.id));
  const existingPhraseTexts = new Set(existing.savedPhrases.map((p) => p.text));
  const nextPhrases = [
    ...existing.savedPhrases,
    ...imported.savedPhrases.filter(
      (p) => !existingPhraseIds.has(p.id) && !existingPhraseTexts.has(p.text)
    ),
  ];

  // Merge achievements union (never lose earned badges or checklist milestones)
  const nextAchievements: AchievementsState = {
    unlockedBadges: {
      ...imported.achievements.unlockedBadges,
      ...existing.achievements.unlockedBadges,
    },
    checklistHistory: {
      ...imported.achievements.checklistHistory,
      ...existing.achievements.checklistHistory,
    },
  };

  // Merge activity log by ID, newest first
  const existingActIds = new Set(existing.activityLog.map((e) => e.id));
  const nextActivity = [
    ...existing.activityLog,
    ...imported.activityLog.filter((e) => !existingActIds.has(e.id)),
  ]
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, 50);

  // Merge notifications only for friends present in nextFriends
  const validFriendIds = new Set(nextFriends.map((f) => f.id));
  const existingNotifIds = new Set(existing.notifications.map((n) => n.id));
  const nextNotifications = [
    ...existing.notifications,
    ...imported.notifications.filter(
      (n) => !existingNotifIds.has(n.id) && validFriendIds.has(n.friendId)
    ),
  ];

  // Keep existing profile unless user has none yet
  const existingHasProfile = Boolean(
    existing.profile.name.trim() ||
      existing.profile.birthday ||
      existing.profile.photoDataUrl
  );
  const nextProfile =
    includeProfileIfEmpty && !existingHasProfile ? imported.profile : existing.profile;

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    friends: nextFriends,
    unassignedGiftIdeas: nextUnassigned,
    profile: nextProfile,
    scratchpadNotes: nextNotes,
    notifications: nextNotifications,
    savedPhrases: nextPhrases,
    achievements: nextAchievements,
    activityLog: nextActivity,
    settings: existing.settings,
  };
}

/**
 * Replaces current data cleanly with validated backup data.
 */
export function replaceDatabaseWithBackup(imported: BudDayDatabase): BudDayDatabase {
  const validFriendIds = new Set(imported.friends.map((f) => f.id));
  return {
    ...createEmptyDatabase(imported.settings.theme),
    ...imported,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    notifications: imported.notifications.filter((n) =>
      validFriendIds.has(n.friendId)
    ),
  };
}

const MONTH_LOOKUP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function parseDateFragment(rawDate: string): {
  month: number | null;
  day: number | null;
  year: number | null;
  issue?: string;
} {
  const cleaned = rawDate.trim().replace(/,/g, ' ').replace(/\s+/g, ' ');
  if (!cleaned) {
    return { month: null, day: null, year: null, issue: 'Missing date' };
  }

  // Pattern 1: "14 March" or "14 March 1998"
  const dmyMatch = cleaned.match(/^(\d{1,2})\s+([A-Za-z]+)(?:\s+(\d{4}))?$/);
  if (dmyMatch) {
    const day = Number.parseInt(dmyMatch[1], 10);
    const month = MONTH_LOOKUP[dmyMatch[2].toLowerCase()] ?? null;
    const year = dmyMatch[3] ? Number.parseInt(dmyMatch[3], 10) : null;
    if (!month) {
      return { month: null, day: null, year, issue: `Unrecognized month "${dmyMatch[2]}"` };
    }
    if (!isValidExactDate(month, day, year)) {
      return { month, day, year, issue: `Invalid date for month ${month}` };
    }
    return { month, day, year };
  }

  // Pattern 2: "March 14" or "March 14 1998"
  const mdyMatch = cleaned.match(/^([A-Za-z]+)\s+(\d{1,2})(?:\s+(\d{4}))?$/);
  if (mdyMatch) {
    const month = MONTH_LOOKUP[mdyMatch[1].toLowerCase()] ?? null;
    const day = Number.parseInt(mdyMatch[2], 10);
    const year = mdyMatch[3] ? Number.parseInt(mdyMatch[3], 10) : null;
    if (!month) {
      return { month: null, day: null, year, issue: `Unrecognized month "${mdyMatch[1]}"` };
    }
    if (!isValidExactDate(month, day, year)) {
      return { month, day, year, issue: `Invalid date for month ${month}` };
    }
    return { month, day, year };
  }

  // Pattern 3: ISO "YYYY-MM-DD"
  const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const year = Number.parseInt(isoMatch[1], 10);
    const month = Number.parseInt(isoMatch[2], 10);
    const day = Number.parseInt(isoMatch[3], 10);
    if (!isValidExactDate(month, day, year)) {
      return { month, day, year, issue: 'Invalid calendar date' };
    }
    return { month, day, year };
  }

  // Pattern 4: numeric "14/03" or "03/14" -> deliberately ambiguous if both <= 12
  const slashMatch = cleaned.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}))?$/);
  if (slashMatch) {
    const a = Number.parseInt(slashMatch[1], 10);
    const b = Number.parseInt(slashMatch[2], 10);
    const year = slashMatch[3] ? Number.parseInt(slashMatch[3], 10) : null;
    if (a <= 12 && b <= 12 && a !== b) {
      return {
        month: null,
        day: null,
        year,
        issue: 'Ambiguous numeric date (could be DD/MM or MM/DD). Please pick month and day.',
      };
    }
    if (a > 12 && b >= 1 && b <= 12 && a <= getDaysInMonth(b, year ?? 2024)) {
      return { month: b, day: a, year };
    }
    if (b > 12 && a >= 1 && a <= 12 && b <= getDaysInMonth(a, year ?? 2024)) {
      return { month: a, day: b, year };
    }
    if (a === b && a >= 1 && a <= 12) {
      return { month: a, day: b, year };
    }
  }

  return {
    month: null,
    day: null,
    year: null,
    issue: 'Could not read date. Please specify month and day.',
  };
}

/**
 * Parses simple pasted text birthday lists without ever inventing years or extra personal details.
 */
export function parseBirthdayTextImport(
  rawText: string,
  existingFriends: FriendRecord[] = []
): TextImportEntry[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  return lines.map((rawLine, idx) => {
    const parts = rawLine.split(/\s*[—–\-:,|]\s*/);
    if (parts.length < 2) {
      return {
        id: `txt_${idx}_${createId('p')}`,
        rawLine,
        name: rawLine,
        month: null,
        day: null,
        year: null,
        status: 'ambiguous' as const,
        issue: 'Separate name and birthday with "—", "-", ",", or ":".',
        include: false,
      };
    }

    const name = parts[0].trim();
    const datePart = parts.slice(1).join(' ').trim();
    const parsed = parseDateFragment(datePart);

    const dup = existingFriends.find(
      (f) => normalizeName(f.name) === normalizeName(name)
    );

    if (!name || parsed.month === null || parsed.day === null) {
      return {
        id: `txt_${idx}_${createId('p')}`,
        rawLine,
        name,
        month: parsed.month,
        day: parsed.day,
        year: parsed.year,
        status: 'ambiguous' as const,
        issue: !name ? 'Missing name' : parsed.issue ?? 'Needs correction',
        include: false,
        possibleDuplicateName: dup?.name,
      };
    }

    return {
      id: `txt_${idx}_${createId('p')}`,
      rawLine,
      name,
      month: parsed.month,
      day: parsed.day,
      year: parsed.year,
      status: 'valid' as const,
      include: true,
      possibleDuplicateName: dup?.name,
    };
  });
}

/**
 * Converts validated TextImportEntry rows into honest minimal FriendRecord objects
 * containing strictly the name and birthday provided (never invented years or details).
 */
export function buildFriendsFromTextImport(
  entries: TextImportEntry[],
  defaultReminderDays: number[] = [7, 3, 1, 0],
  nowIso: string = new Date().toISOString()
): FriendRecord[] {
  return entries
    .filter(
      (e) =>
        e.include &&
        e.name.trim().length > 0 &&
        e.month !== null &&
        e.day !== null &&
        isValidExactDate(e.month, e.day, e.year)
    )
    .map((e) => ({
      id: createId('fr'),
      name: e.name.trim(),
      birthday: {
        type: 'exact' as const,
        month: e.month as number,
        day: e.day as number,
        ...(e.year !== null ? { year: e.year } : {}),
      },
      tags: [],
      personalDetails: {},
      notes: '',
      giftIdeas: [],
      preparationChecklist: [],
      reminder: {
        enabled: true,
        daysBefore: [...defaultReminderDays],
        hasCustomOverride: false,
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    }));
}
