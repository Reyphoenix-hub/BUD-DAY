export type ThemeId =
  | 'keepsake'
  | 'greenhouse'
  | 'postcard'
  | 'midnight'
  | 'archive';

export type ThemeMode = 'light' | 'dark';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  mode: ThemeMode;
  subtitle: string;
  swatches: [string, string, string, string];
  textColor: string;
  bgColor: string;
  surfaceColor: string;
  accentColor: string;
}

export type NavigationRoute =
  | 'dashboard'
  | 'my-profile'
  | 'my-bud-day'
  | 'achievements'
  | 'rewards' // Legacy alias redirected to achievements
  | 'gift-finder'
  | 'birthday-calendar'
  | 'bud-stash'
  | 'notifications'
  | 'reminders'
  | 'wishing-corner'
  | 'settings'
  | 'data-backup'
  | 'add-friend'
  | 'friend-profile';

export type RelationshipCategory =
  | 'Friend'
  | 'Family'
  | 'Partner'
  | 'Colleague'
  | 'Mentor'
  | 'Neighbor'
  | 'Other'
  | (string & {});

export type ApproximateKind = 'around_month' | 'around_date' | 'custom_range';

export interface ExactBirthday {
  type: 'exact';
  month: number; // 1-12
  day: number; // 1-31
  year?: number | null; // Optional birth year
}

export interface ApproximateBirthday {
  type: 'approximate';
  kind: ApproximateKind;
  /** Used for around_month (1-12) and around_date */
  month: number;
  /** Used for around_date (1-31) */
  day?: number | null;
  /** Used for custom_range */
  startMonth?: number | null;
  startDay?: number | null;
  endMonth?: number | null;
  endDay?: number | null;
  /** Optional free-text clarification (e.g., "Mid autumn", "Early May") */
  label?: string;
  /** Optional approximate birth year */
  year?: number | null;
}

export type BirthdayInfo = ExactBirthday | ApproximateBirthday;

export interface PersonalDetails {
  age?: string;
  whatsapp?: string;
  phone?: string;
  email?: string;
  city?: string;
  favoriteColor?: string;
  favoriteFood?: string;
  favoriteFlower?: string;
  favoriteSnack?: string;
  favoriteDrink?: string;
  shirtSize?: string;
  shoeSize?: string;
  hobbiesText?: string;
  otherPreferences?: string;
  hobbies?: string[];
  littleThings?: string[]; // "Little Things About Them"
  [key: string]: string | string[] | undefined;
}

export interface GiftIdea {
  id: string;
  title: string;
  note?: string;
  link?: string;
  platform?: ShoppingPlatformId;
  sourceNoteId?: string;
  estimatedPrice?: string;
  purchased?: boolean;
  createdAt: string;
}

export interface PreparationTask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface PerPersonReminder {
  enabled: boolean;
  daysBefore: number[]; // e.g., [7, 3, 1, 0]
  hasCustomOverride?: boolean;
  timeOfDay?: string; // e.g., "09:00"
  customNote?: string;
}

export interface FriendRecord {
  id: string;
  name: string;
  nickname?: string;
  birthday: BirthdayInfo;
  relationship?: RelationshipCategory;
  photoDataUrl?: string | null;
  tags: string[];
  personalDetails: PersonalDetails;
  notes: string;
  giftIdeas: GiftIdea[];
  preparationChecklist?: PreparationTask[];
  reminder: PerPersonReminder;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null; // Present when moved to BUD-STASH
  deletedAt?: string | null; // Soft-deleted / undoable state
}

export type NotificationCategory =
  | 'upcoming'
  | 'today'
  | 'custom'
  | 'preparation';

export interface AppNotification {
  id: string; // Stable deterministic ID to prevent duplicates
  friendId: string;
  friendName: string;
  category: NotificationCategory;
  title: string;
  description: string;
  birthdayLabel: string;
  isApproximate: boolean;
  daysBefore: number;
  createdAt: string;
  read: boolean;
  dismissed: boolean;
  browserSentAt?: string | null;
}

export type WishingTone =
  | 'heartfelt'
  | 'funny'
  | 'emotional'
  | 'simple'
  | 'playful'
  | 'respectful'
  | 'nostalgic'
  | 'appreciation';

export interface SavedPhrase {
  id: string;
  text: string;
  toneLabel: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  birthday: ExactBirthday | null;
  photoDataUrl?: string | null;
  updatedAt: string;
}

export interface ScratchpadNote {
  id: string;
  content: string;
  category?: 'gift' | 'party' | 'shopping' | 'thought' | 'reminder';
  linkedFriendId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ShoppingPlatformId =
  | 'amazon'
  | 'flipkart'
  | 'myntra'
  | 'meesho'
  | 'blinkit'
  | 'zepto';

export type ReducedMotionPreference = 'system' | 'reduce';

export interface AppSettings {
  theme: ThemeId;
  hasEnteredBefore: boolean;
  preferredShoppingPlatforms: ShoppingPlatformId[];
  defaultReminderDays: number[];
  defaultReminderTime: string;
  notificationsEnabled: boolean; // Browser notification opt-in
  inAppNotificationsEnabled: boolean;
  includeApproximateReminders: boolean;
  browserPromptDismissed?: boolean;
  defaultSortBy?: FriendSortOption;
  defaultDashboardPeriod?: BirthdayPeriodFilter;
  reducedMotionPreference?: ReducedMotionPreference;
}

export type ActivityEventType =
  | 'friend_added'
  | 'friend_archived'
  | 'friend_restored'
  | 'gift_saved'
  | 'note_created'
  | 'badge_unlocked';

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  label: string;
  timestamp: string; // Real ISO event timestamp
  relatedId?: string;
}

export type ChecklistCategoryId =
  | 'exact_birthdays'
  | 'personal_notes'
  | 'personal_details';

export interface UnlockedFriendBadge {
  id: string; // Stable ID e.g. badge_friends_10
  threshold: number;
  name: string;
  unlockedAt: string; // ISO date when first earned
  celebrationShown: boolean;
}

export interface ChecklistMilestoneRecord {
  id: string; // Stable ID e.g. check_exact_birthdays_10
  categoryId: ChecklistCategoryId;
  threshold: number;
  completedAt: string;
}

export interface AchievementsState {
  unlockedBadges: Record<string, UnlockedFriendBadge>;
  checklistHistory: Record<string, ChecklistMilestoneRecord>;
}

export interface BudDayDatabase {
  schemaVersion: number;
  friends: FriendRecord[];
  unassignedGiftIdeas: GiftIdea[];
  profile: UserProfile;
  scratchpadNotes: ScratchpadNote[];
  notifications: AppNotification[];
  savedPhrases: SavedPhrase[];
  achievements: AchievementsState;
  activityLog: ActivityEvent[];
  settings: AppSettings;
}

export type BirthdayPeriodFilter =
  | 'all'
  | 'today'
  | 'next7'
  | 'next30'
  | 'this_month';

export type FriendSortOption =
  | 'soonest'
  | 'name_asc'
  | 'name_desc'
  | 'recent';

export interface FriendFilterState {
  query: string;
  period: BirthdayPeriodFilter;
  relationship: string | null;
  tag: string | null;
  sortBy: FriendSortOption;
}

export interface ComputedBirthdayMeta {
  daysRemaining: number;
  isToday: boolean;
  isApproximate: boolean;
  nextOccurrenceDate: Date;
  ageTurning: number | null;
  zodiac: ZodiacInfo | null;
  formattedDate: string;
  shortDate: string;
}

export interface ZodiacInfo {
  name: string;
  symbol: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
}

export interface ApproximateZodiacAssessment {
  status: 'certain' | 'uncertain';
  sign: ZodiacInfo | null;
  candidates: ZodiacInfo[];
  message: string;
}

export interface DuplicateMatch {
  friend: FriendRecord;
  reason: string;
}
