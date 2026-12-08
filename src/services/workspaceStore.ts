import {
  DEFAULT_DEMO_PROFILE,
  INITIAL_DEMO_DISCUSSIONS,
  INITIAL_DEMO_NOTIFICATIONS,
  SAMPLE_COMMUNITY_MEMBERS,
} from '../data/dashboardData';
import {
  DEFAULT_CONTENT_CATEGORIES,
  LEARNING_RESOURCES,
} from '../data/platformContent';
import {
  CommunityMember,
  CommunityPost,
  LearningResource,
  ModerationReport,
  PersonalLibraryState,
  PersonalStudyState,
  PlatformNotification,
  PlatformSettings,
  UserProfile,
} from '../types/platform';

const STORAGE_KEYS = {
  PROFILE: 'tf_stage4_profile',
  ARTICLES: 'tf_stage4_articles',
  CATEGORIES: 'tf_stage4_categories',
  SAVED_RESOURCE_IDS: 'tf_stage4_saved_resources',
  SAVED_LESSON_IDS: 'tf_stage4_saved_lessons',
  COMPLETED_LESSON_IDS: 'tf_stage4_completed_lessons',
  LESSON_NOTES: 'tf_stage4_lesson_notes',
  COMMUNITY_POSTS: 'tf_stage4_community_posts',
  COMMUNITY_MEMBERS: 'tf_stage4_community_members',
  REPORTS: 'tf_stage4_moderation_reports',
  NOTIFICATIONS: 'tf_stage4_notifications',
  PERSONAL_STUDY_PREFIX: 'tf_stage5_study_state_',
  PERSONAL_LIBRARY_PREFIX: 'tf_stage6_library_state_',
  PERSONAL_SETTINGS_PREFIX: 'tf_stage7_settings_',
};

const DEFAULT_PERSONAL_STUDY_STATE: PersonalStudyState = {
  bookmarks: [],
  highlights: {},
  verseNotes: {},
  inProgressLessonIds: [],
  recentlyViewedLessonIds: [],
  readerTextSize: 'md',
};

const DEFAULT_PERSONAL_LIBRARY_STATE: PersonalLibraryState = {
  savedPostIds: [],
  readArticleIds: [],
  collections: [],
  personalNotes: [],
  readingHistory: [],
};

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  appearance: {
    themeMode: 'light',
    fontSize: 'md',
    readingComfort: 'standard',
  },
  language: {
    preferredLanguage: 'en',
  },
  notifications: {
    allEnabled: true,
    communityInteractions: true,
    commentsAndReplies: true,
    reactions: true,
    newFollowers: true,
    newBibleStudyMaterials: true,
    platformAnnouncements: true,
  },
  reading: {
    defaultBibleTextSize: 'md',
    lineSpacing: 'comfortable',
    readingTheme: 'classic-ivory',
    preferredTranslationId: 'kjv',
    defaultDistractionFree: false,
    rememberLastPosition: true,
  },
  privacy: {
    profileVisibility: 'Members Only',
    activityVisibility: 'Community Members',
    allowFollowers: 'Everyone',
    showPersonalInfo: true,
    savedContentVisibility: 'Private',
  },
  accessibility: {
    highContrast: false,
    reducedMotion: false,
    clearFocusIndicators: false,
    screenReaderHints: true,
  },
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const workspaceStore = {
  getProfile(): UserProfile {
    return safeReadJson<UserProfile>(STORAGE_KEYS.PROFILE, DEFAULT_DEMO_PROFILE);
  },

  saveProfile(profile: UserProfile): void {
    safeWriteJson(STORAGE_KEYS.PROFILE, profile);
  },

  getArticles(): LearningResource[] {
    return safeReadJson<LearningResource[]>(
      STORAGE_KEYS.ARTICLES,
      LEARNING_RESOURCES
    );
  },

  saveArticles(articles: LearningResource[]): void {
    safeWriteJson(STORAGE_KEYS.ARTICLES, articles);
  },

  getCategories(): string[] {
    return safeReadJson<string[]>(
      STORAGE_KEYS.CATEGORIES,
      DEFAULT_CONTENT_CATEGORIES
    );
  },

  saveCategories(categories: string[]): void {
    safeWriteJson(STORAGE_KEYS.CATEGORIES, categories);
  },

  getSavedResourceIds(): string[] {
    return safeReadJson<string[]>(STORAGE_KEYS.SAVED_RESOURCE_IDS, [
      'walking-through-psalm-23',
    ]);
  },

  saveResourceIds(ids: string[]): void {
    safeWriteJson(STORAGE_KEYS.SAVED_RESOURCE_IDS, ids);
  },

  getSavedLessonIds(): string[] {
    return safeReadJson<string[]>(STORAGE_KEYS.SAVED_LESSON_IDS, [
      'lesson-john-1-word-made-flesh',
    ]);
  },

  saveLessonIds(ids: string[]): void {
    safeWriteJson(STORAGE_KEYS.SAVED_LESSON_IDS, ids);
  },

  getCompletedLessonIds(): string[] {
    return safeReadJson<string[]>(STORAGE_KEYS.COMPLETED_LESSON_IDS, []);
  },

  saveCompletedLessonIds(ids: string[]): void {
    safeWriteJson(STORAGE_KEYS.COMPLETED_LESSON_IDS, ids);
  },

  getLessonNotes(): Record<string, string> {
    return safeReadJson<Record<string, string>>(STORAGE_KEYS.LESSON_NOTES, {});
  },

  saveLessonNotes(notes: Record<string, string>): void {
    safeWriteJson(STORAGE_KEYS.LESSON_NOTES, notes);
  },

  getCommunityPosts(): CommunityPost[] {
    return safeReadJson<CommunityPost[]>(
      STORAGE_KEYS.COMMUNITY_POSTS,
      INITIAL_DEMO_DISCUSSIONS
    );
  },

  saveCommunityPosts(posts: CommunityPost[]): void {
    safeWriteJson(STORAGE_KEYS.COMMUNITY_POSTS, posts);
  },

  getCommunityMembers(): CommunityMember[] {
    return safeReadJson<CommunityMember[]>(
      STORAGE_KEYS.COMMUNITY_MEMBERS,
      SAMPLE_COMMUNITY_MEMBERS
    );
  },

  saveCommunityMembers(members: CommunityMember[]): void {
    safeWriteJson(STORAGE_KEYS.COMMUNITY_MEMBERS, members);
  },

  getReports(): ModerationReport[] {
    return safeReadJson<ModerationReport[]>(STORAGE_KEYS.REPORTS, []);
  },

  saveReports(reports: ModerationReport[]): void {
    safeWriteJson(STORAGE_KEYS.REPORTS, reports);
  },

  getNotifications(): PlatformNotification[] {
    return safeReadJson<PlatformNotification[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      INITIAL_DEMO_NOTIFICATIONS
    );
  },

  saveNotifications(items: PlatformNotification[]): void {
    safeWriteJson(STORAGE_KEYS.NOTIFICATIONS, items);
  },

  getPersonalStudyState(userId: string): PersonalStudyState {
    return safeReadJson<PersonalStudyState>(
      `${STORAGE_KEYS.PERSONAL_STUDY_PREFIX}${userId}`,
      DEFAULT_PERSONAL_STUDY_STATE
    );
  },

  savePersonalStudyState(userId: string, state: PersonalStudyState): void {
    safeWriteJson(`${STORAGE_KEYS.PERSONAL_STUDY_PREFIX}${userId}`, state);
  },

  getPersonalLibraryState(userId: string): PersonalLibraryState {
    return safeReadJson<PersonalLibraryState>(
      `${STORAGE_KEYS.PERSONAL_LIBRARY_PREFIX}${userId}`,
      DEFAULT_PERSONAL_LIBRARY_STATE
    );
  },

  savePersonalLibraryState(userId: string, state: PersonalLibraryState): void {
    safeWriteJson(`${STORAGE_KEYS.PERSONAL_LIBRARY_PREFIX}${userId}`, state);
  },

  getSettings(userId: string): PlatformSettings {
    const stored = safeReadJson<Partial<PlatformSettings>>(
      `${STORAGE_KEYS.PERSONAL_SETTINGS_PREFIX}${userId}`,
      {}
    );
    return {
      appearance: {
        ...DEFAULT_PLATFORM_SETTINGS.appearance,
        ...stored.appearance,
      },
      language: {
        ...DEFAULT_PLATFORM_SETTINGS.language,
        ...stored.language,
      },
      notifications: {
        ...DEFAULT_PLATFORM_SETTINGS.notifications,
        ...stored.notifications,
      },
      reading: {
        ...DEFAULT_PLATFORM_SETTINGS.reading,
        ...stored.reading,
      },
      privacy: {
        ...DEFAULT_PLATFORM_SETTINGS.privacy,
        ...stored.privacy,
      },
      accessibility: {
        ...DEFAULT_PLATFORM_SETTINGS.accessibility,
        ...stored.accessibility,
      },
    };
  },

  saveSettings(userId: string, settings: PlatformSettings): void {
    safeWriteJson(`${STORAGE_KEYS.PERSONAL_SETTINGS_PREFIX}${userId}`, settings);
  },
};
