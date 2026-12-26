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
  ThemeId,
  UserProfile,
} from '@/src/types';

export const CURRENT_SCHEMA_VERSION = 5;
const DB_NAME = 'budday_scrapbook_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const STATE_KEY = 'budday_state_v1';
const THEME_CACHE_KEY = 'budday_theme_v1';
const FALLBACK_KEY = 'budday_state_fallback_v1';

export function createDefaultSettings(theme: ThemeId = DEFAULT_THEME_ID): AppSettings {
  return {
    theme,
    hasEnteredBefore: false,
    preferredShoppingPlatforms: ['amazon', 'flipkart'],
    defaultReminderDays: [7, 3, 1, 0],
    defaultReminderTime: '09:00',
    notificationsEnabled: false,
    inAppNotificationsEnabled: true,
    includeApproximateReminders: true,
    browserPromptDismissed: false,
    defaultSortBy: 'soonest',
    defaultDashboardPeriod: 'all',
    reducedMotionPreference: 'system',
  };
}

export function createDefaultProfile(): UserProfile {
  return {
    name: '',
    birthday: null,
    photoDataUrl: null,
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultAchievements(): AchievementsState {
  return {
    unlockedBadges: {},
    checklistHistory: {},
  };
}

export function createEmptyDatabase(theme: ThemeId = DEFAULT_THEME_ID): BudDayDatabase {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    friends: [],
    unassignedGiftIdeas: [],
    profile: createDefaultProfile(),
    scratchpadNotes: [],
    notifications: [],
    savedPhrases: [],
    achievements: createDefaultAchievements(),
    activityLog: [],
    settings: createDefaultSettings(theme),
  };
}

function getCachedTheme(): ThemeId {
  try {
    const raw = localStorage.getItem(THEME_CACHE_KEY);
    if (isValidThemeId(raw)) return raw;
  } catch {
    // Ignore storage read restrictions
  }
  return DEFAULT_THEME_ID;
}

export function cacheThemeLocally(theme: ThemeId): void {
  try {
    localStorage.setItem(THEME_CACHE_KEY, theme);
  } catch {
    // Ignore storage write restrictions
  }
}

function migrateDatabase(raw: unknown): BudDayDatabase {
  const cachedTheme = getCachedTheme();
  if (!raw || typeof raw !== 'object') {
    return createEmptyDatabase(cachedTheme);
  }

  const candidate = raw as Partial<BudDayDatabase>;
  const settingsRaw = candidate.settings as Partial<AppSettings> | undefined;
  const theme =
    settingsRaw && isValidThemeId(settingsRaw.theme)
      ? settingsRaw.theme
      : cachedTheme;

  const friends: FriendRecord[] = Array.isArray(candidate.friends)
    ? candidate.friends
    : [];

  const unassignedGiftIdeas: GiftIdea[] = Array.isArray(
    candidate.unassignedGiftIdeas
  )
    ? candidate.unassignedGiftIdeas
    : [];

  const scratchpadNotes: ScratchpadNote[] = Array.isArray(candidate.scratchpadNotes)
    ? candidate.scratchpadNotes
    : [];

  const notifications: AppNotification[] = Array.isArray(candidate.notifications)
    ? candidate.notifications
    : [];

  const savedPhrases: SavedPhrase[] = Array.isArray(candidate.savedPhrases)
    ? candidate.savedPhrases
    : [];

  const rawAch = candidate.achievements as Partial<AchievementsState> | undefined;
  const achievements: AchievementsState = {
    unlockedBadges:
      rawAch?.unlockedBadges && typeof rawAch.unlockedBadges === 'object'
        ? rawAch.unlockedBadges
        : {},
    checklistHistory:
      rawAch?.checklistHistory && typeof rawAch.checklistHistory === 'object'
        ? rawAch.checklistHistory
        : {},
  };

  const profile: UserProfile =
    candidate.profile && typeof candidate.profile === 'object'
      ? {
          name: typeof candidate.profile.name === 'string' ? candidate.profile.name : '',
          birthday: candidate.profile.birthday ?? null,
          photoDataUrl:
            typeof candidate.profile.photoDataUrl === 'string'
              ? candidate.profile.photoDataUrl
              : null,
          updatedAt:
            typeof candidate.profile.updatedAt === 'string'
              ? candidate.profile.updatedAt
              : new Date().toISOString(),
        }
      : createDefaultProfile();

  const activityLog: ActivityEvent[] = Array.isArray(candidate.activityLog)
    ? candidate.activityLog.filter(
        (e): e is ActivityEvent =>
          Boolean(
            e &&
              typeof e === 'object' &&
              typeof e.id === 'string' &&
              typeof e.label === 'string' &&
              typeof e.timestamp === 'string'
          )
      )
    : [];

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    friends,
    unassignedGiftIdeas,
    profile,
    scratchpadNotes,
    notifications,
    savedPhrases,
    achievements,
    activityLog,
    settings: {
      ...createDefaultSettings(theme),
      ...(settingsRaw ?? {}),
      theme,
    },
  };
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadBudDayDatabase(): Promise<BudDayDatabase> {
  const db = await openDatabase();
  if (db) {
    try {
      const data = await new Promise<unknown>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(STATE_KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      if (data) {
        return migrateDatabase(data);
      }
    } catch {
      // Fall through to localStorage backup
    }
  }

  try {
    const fallback = localStorage.getItem(FALLBACK_KEY);
    if (fallback) {
      return migrateDatabase(JSON.parse(fallback));
    }
  } catch {
    // Ignore parse/storage errors
  }

  return createEmptyDatabase(getCachedTheme());
}

export async function saveBudDayDatabase(database: BudDayDatabase): Promise<void> {
  cacheThemeLocally(database.settings.theme);

  const db = await openDatabase();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(database, STATE_KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // Always also persist fallback snapshot below
    }
  }

  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(database));
  } catch {
    // Ignore quota errors in constrained environments
  }
}
