export type PageRoute =
  | 'home'
  | 'about'
  | 'explore'
  | 'guidelines'
  | 'signin'
  | 'signup'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'contact'
  | 'privacy'
  | 'terms';

export type DashboardRoute =
  | 'dashboard-home'
  | 'discover'
  | 'bible-study'
  | 'community'
  | 'publish'
  | 'library'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'admin';

export type UserRole =
  | 'guest'
  | 'registered_user'
  | 'contributor'
  | 'editor'
  | 'administrator';

export type PublicationStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Needs Revision'
  | 'Published'
  | 'Rejected';

export type ContentCategory = string;

export type ReactionType = 'Like' | 'Love' | 'Insightful' | 'Amen';

export type CommunityCategory =
  | 'All Topics'
  | 'Bible Questions'
  | 'Bible Study'
  | 'Christian Living'
  | 'Prophecy'
  | 'Testimonies'
  | 'Prayer and Encouragement'
  | 'Christian History'
  | 'General Discussions';

export type CommunityPostType =
  | 'Discussion'
  | 'Bible Verse'
  | 'Testimony'
  | 'Biblical Question'
  | 'Article Link';

export type ReportTargetType = 'Post' | 'Comment' | 'Profile';

export type ReportReason =
  | 'Harassment'
  | 'Spam'
  | 'Misleading information'
  | 'Inappropriate content'
  | 'Impersonation'
  | 'Other';

export type ReportStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Resolved - Content Removed'
  | 'Dismissed';

export interface ModerationReport {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  targetTitleOrSnippet: string;
  targetAuthorName: string;
  reporterName: string;
  reason: ReportReason;
  details: string;
  createdAtLabel: string;
  status: ReportStatus;
  moderatorNote?: string;
}

export interface CommunityMember {
  id: string;
  name: string;
  roleLabel: string;
  bio: string;
  avatarUrl: string | null;
  interests: string[];
  followsCurrentUser?: boolean;
  isDemoSample: boolean;
}

export interface ArticleComment {
  id: string;
  authorName: string;
  authorRole: string;
  createdAtLabel: string;
  body: string;
  isDemoSample?: boolean;
}

export interface LearningResource {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  tags: string[];
  authorId: string;
  author: string;
  authorRole: string;
  readTime: string;
  scriptureReference: string;
  publishedDate: string;
  publishedAt: string; // ISO YYYY-MM-DD for date filtering & sorting
  status: PublicationStatus;
  reviewNotes?: string;
  featured?: boolean;
  popularSample?: boolean;
  imageSrc?: string;
  imageAlt?: string;
  imageCaption?: string;
  summary: string;
  richContent: string;
  reflectionPrompts: string[];
  comments?: ArticleComment[];
}

export type Testament = 'Old Testament' | 'New Testament';

export type HighlightColor = 'gold' | 'blue' | 'sage';

export type ReaderTextSize = 'sm' | 'md' | 'lg' | 'xl';

export type StudyMaterialCategory =
  | 'Individual Bible Lessons'
  | 'Topical Bible Studies'
  | 'Chapter-by-Chapter Studies'
  | 'Character Studies'
  | 'Prophecy Studies'
  | 'Biblical History'
  | 'Doctrinal Studies'
  | 'Practical Christian Living Studies';

export interface BibleTranslation {
  id: string;
  name: string;
  abbreviation: string;
  description: string;
  available: boolean;
}

export interface BibleVerse {
  verse: number;
  text: string;
  topics?: string[];
  relatedReferences?: string[];
}

export interface BibleChapter {
  chapter: number;
  title: string;
  passageRange: string;
  contextNote: string;
  verses: BibleVerse[];
}

export interface BibleBook {
  id: string;
  name: string;
  testament: Testament;
  categoryLabel: string;
  chapters: BibleChapter[];
}

export interface TopicalStudy {
  id: string;
  topic: string;
  summary: string;
  interpretiveNote: string;
  scriptureReferences: {
    reference: string;
    bookId: string;
    chapter: number;
    verse: number;
    summaryNote: string;
  }[];
  relatedStudyIds: string[];
}

export interface VerseBookmark {
  id: string;
  verseKey: string;
  reference: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  createdAtLabel: string;
}

export interface PersonalStudyState {
  bookmarks: VerseBookmark[];
  highlights: Record<string, HighlightColor>;
  verseNotes: Record<string, string>;
  inProgressLessonIds: string[];
  recentlyViewedLessonIds: string[];
  readerTextSize: ReaderTextSize;
  lastReaderLocation?: {
    bookId: string;
    chapter: number;
    verse?: number;
  };
}

export type LibraryItemKind = 'article' | 'lesson' | 'verse' | 'post';

export interface PersonalCollection {
  id: string;
  name: string;
  description?: string;
  itemKeys: string[]; // e.g., "article:id", "lesson:id", "verse:verseKey", "post:id"
  createdAtLabel: string;
}

export type PersonalNoteCategory =
  | 'Bible Study'
  | 'Devotional'
  | 'Sermon & Teaching'
  | 'Questions'
  | 'Prayer & Reflection'
  | 'General';

export interface PersonalLibraryNote {
  id: string;
  title: string;
  category: PersonalNoteCategory;
  content: string;
  linkedTargetType?: 'verse' | 'article' | 'lesson' | 'none';
  linkedTargetId?: string;
  linkedTargetLabel?: string;
  updatedAtLabel: string;
}

export type ReadingHistoryKind = 'article' | 'lesson' | 'chapter' | 'discussion';

export interface ReadingHistoryEntry {
  id: string;
  kind: ReadingHistoryKind;
  targetId: string; // articleId, lessonId, "bookId:chapter", or postId
  title: string;
  subtitle: string;
  viewedAtLabel: string;
  timestamp: number;
}

export interface PersonalLibraryState {
  savedPostIds: string[];
  readArticleIds: string[];
  collections: PersonalCollection[];
  personalNotes: PersonalLibraryNote[];
  readingHistory: ReadingHistoryEntry[];
}

export interface BibleStudyLesson {
  id: string;
  seriesTitle: string;
  lessonNumber: string;
  title: string;
  scripturePassage: string;
  duration: string;
  level: 'Introductory' | 'Intermediate' | 'Group Study';
  topic: string;
  studyCategory: StudyMaterialCategory;
  imageSrc?: string;
  imageAlt?: string;
  overview: string;
  introduction: string;
  keyVerseText: string;
  mainTeaching: string;
  studySections: {
    heading: string;
    content: string;
  }[];
  relevantReferences: {
    reference: string;
    bookId?: string;
    chapter?: number;
    verse?: number;
    note: string;
  }[];
  discussionQuestions: string[];
  additionalReading: string[];
  conclusion: string;
}

export interface CommunityComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  createdAtLabel: string;
  edited?: boolean;
  body: string;
  userReaction: ReactionType | null;
  reactionCounts: Record<ReactionType, number>;
  replies: CommunityComment[];
  isDemoSample?: boolean;
}

export interface CommunityPost {
  id: string;
  category: Exclude<CommunityCategory, 'All Topics'>;
  postType: CommunityPostType;
  authorId: string;
  authorName: string;
  authorRole: string;
  createdAtLabel: string;
  edited?: boolean;
  title?: string;
  body: string;
  bibleVerseReference?: string;
  bibleVerseText?: string;
  imageSrc?: string;
  imageAlt?: string;
  linkedArticleId?: string;
  linkedArticleTitle?: string;
  linkedExternalUrl?: string;
  userReaction: ReactionType | null;
  reactionCounts: Record<ReactionType, number>;
  isDemoSample: boolean;
  comments: CommunityComment[];
}

export interface PlatformNotification {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  category: 'Study' | 'Community' | 'Platform' | 'Editorial' | 'Moderation';
  read: boolean;
  targetRoute: DashboardRoute;
}

export interface UserProfile {
  id: string;
  username: string;
  name: string;
  email: string;
  pendingEmail?: string | null;
  country: string;
  bio: string;
  avatarUrl: string | null;
  role: UserRole;
  roleLabel: string;
  emailVerified: boolean;
  welcomeCompleted: boolean;
  accountStatus?: string;
  deletionRequestedAt?: string | null;
  permissions: string[];
  createdAt?: string;
  interests: string[];
  followingIds: string[];
  preferences: {
    weeklyDigest: boolean;
    studyReminders: boolean;
    communityReplies: boolean;
    profileVisibility: 'Members Only' | 'Private';
  };
}

export interface AuthProviderStatus {
  googleEnabled: boolean;
  emailProviderConfigured: boolean;
  hasAdminAccount: boolean;
  adminBootstrapEnvSet: boolean;
  httpsDetected: boolean;
}

export interface ActiveSessionInfo {
  id: string;
  deviceLabel: string;
  ipAddress: string;
  rememberMe: boolean;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export interface AdminUserSummary {
  id: string;
  username: string;
  fullName: string;
  email: string;
  country: string;
  roleId: UserRole;
  roleName: string;
  emailVerified: boolean;
  accountStatus: string;
  deletionRequestedAt: string | null;
  deletionReason: string | null;
  createdAt: string;
}

export interface AdminAuditLogEntry {
  id: string;
  action: string;
  actorUsername: string;
  targetType: string | null;
  targetId: string | null;
  details: string | null;
  createdAt: string;
}

export interface PurposePillar {
  number: string;
  title: string;
  description: string;
  scriptureAnchor: string;
}

export interface AuthFormPayload {
  identifier?: string;
  email: string;
  username?: string;
  country?: string;
  password: string;
  fullName?: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type GlobalFontSize = 'sm' | 'md' | 'lg' | 'xl';

export type ReadingComfortMode = 'standard' | 'relaxed' | 'focused';

export type LanguageCode = 'en' | 'fr' | 'pt' | 'es' | 'sw';

export type ReadingLineSpacing = 'compact' | 'comfortable' | 'spacious';

export type BibleReadingTheme =
  | 'classic-ivory'
  | 'warm-parchment'
  | 'night-sanctuary';

export type ActivityVisibilityOption =
  | 'Community Members'
  | 'Followers Only'
  | 'Private';

export type FollowerPolicyOption = 'Everyone' | 'No New Followers';

export interface PlatformSettings {
  appearance: {
    themeMode: ThemeMode;
    fontSize: GlobalFontSize;
    readingComfort: ReadingComfortMode;
  };
  language: {
    preferredLanguage: LanguageCode;
  };
  notifications: {
    allEnabled: boolean;
    communityInteractions: boolean;
    commentsAndReplies: boolean;
    reactions: boolean;
    newFollowers: boolean;
    newBibleStudyMaterials: boolean;
    platformAnnouncements: boolean;
  };
  reading: {
    defaultBibleTextSize: ReaderTextSize;
    lineSpacing: ReadingLineSpacing;
    readingTheme: BibleReadingTheme;
    preferredTranslationId: string;
    defaultDistractionFree: boolean;
    rememberLastPosition: boolean;
  };
  privacy: {
    profileVisibility: 'Members Only' | 'Private';
    activityVisibility: ActivityVisibilityOption;
    allowFollowers: FollowerPolicyOption;
    showPersonalInfo: boolean;
    savedContentVisibility: 'Private' | 'Followers Only';
  };
  accessibility: {
    highContrast: boolean;
    reducedMotion: boolean;
    clearFocusIndicators: boolean;
    screenReaderHints: boolean;
  };
}
