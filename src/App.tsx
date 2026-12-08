/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { DashboardShell } from './components/DashboardShell';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { WelcomeExperienceModal } from './components/WelcomeExperienceModal';
import { BIBLE_BOOKS } from './data/bibleScriptureData';
import {
  BIBLE_STUDY_LESSONS,
  DEFAULT_DEMO_PROFILE,
  EMPTY_REACTION_COUNTS,
  SAMPLE_COMMUNITY_MEMBERS,
} from './data/dashboardData';
import { AboutPage } from './pages/AboutPage';
import { ArticleReaderPage } from './pages/ArticleReaderPage';
import {
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from './pages/AuthFlowPages';
import { CommunityGuidelinesPage } from './pages/CommunityGuidelinesPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import {
  ContactPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/LegalAndContactPages';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { AdminPage } from './pages/dashboard/AdminPage';
import {
  BibleStudyJumpTarget,
  BibleStudyPage,
} from './pages/dashboard/BibleStudyPage';
import {
  CommunityPage,
  CommunityPostDraftPayload,
} from './pages/dashboard/CommunityPage';
import { DashboardHomePage } from './pages/dashboard/DashboardHomePage';
import { DiscoverPage } from './pages/dashboard/DiscoverPage';
import { LibraryPage } from './pages/dashboard/LibraryPage';
import { NotificationsPage } from './pages/dashboard/NotificationsPage';
import { ProfilePage } from './pages/dashboard/ProfilePage';
import { PublishManagePage } from './pages/dashboard/PublishManagePage';
import { SettingsPage } from './pages/dashboard/SettingsPage';
import { AuthSessionResponse, apiClient } from './services/apiClient';
import { workspaceStore } from './services/workspaceStore';
import {
  AuthProviderStatus,
  CommunityComment,
  CommunityMember,
  CommunityPost,
  DashboardRoute,
  HighlightColor,
  LearningResource,
  ModerationReport,
  PageRoute,
  PersonalCollection,
  PersonalLibraryNote,
  PersonalLibraryState,
  PersonalStudyState,
  PlatformNotification,
  PlatformSettings,
  PublicationStatus,
  ReactionType,
  ReaderTextSize,
  ReadingHistoryKind,
  ReportReason,
  ReportStatus,
  ReportTargetType,
  UserProfile,
} from './types/platform';

const PUBLIC_ROUTES: PageRoute[] = [
  'home',
  'about',
  'explore',
  'guidelines',
  'signin',
  'signup',
  'forgot-password',
  'reset-password',
  'verify-email',
  'contact',
  'privacy',
  'terms',
];

const DASHBOARD_ROUTES: DashboardRoute[] = [
  'dashboard-home',
  'discover',
  'bible-study',
  'community',
  'publish',
  'library',
  'notifications',
  'profile',
  'settings',
  'admin',
];

function parseHashRoute(): { route: string; token: string } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const qIndex = raw.indexOf('?');
  if (qIndex === -1) {
    const searchToken =
      new URLSearchParams(window.location.search).get('token') || '';
    return { route: raw, token: searchToken };
  }
  const route = raw.slice(0, qIndex);
  const query = raw.slice(qIndex + 1);
  const token = new URLSearchParams(query).get('token') || '';
  return { route, token };
}

export default function App() {
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [providers, setProviders] = useState<AuthProviderStatus>({
    googleEnabled: false,
    emailProviderConfigured: false,
    hasAdminAccount: true,
    adminBootstrapEnvSet: false,
    httpsDetected: false,
  });

  const [routeToken, setRouteToken] = useState<string>(
    () => parseHashRoute().token
  );
  const [publicPage, setPublicPage] = useState<PageRoute>(() => {
    const { route } = parseHashRoute();
    return PUBLIC_ROUTES.includes(route as PageRoute)
      ? (route as PageRoute)
      : 'home';
  });

  const [dashboardRoute, setDashboardRoute] = useState<DashboardRoute>(() => {
    const { route } = parseHashRoute();
    return DASHBOARD_ROUTES.includes(route as DashboardRoute)
      ? (route as DashboardRoute)
      : 'dashboard-home';
  });

  const [viewingPublicWhileAuthed, setViewingPublicWhileAuthed] =
    useState<boolean>(false);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_DEMO_PROFILE);
  const [articles, setArticles] = useState<LearningResource[]>(() =>
    workspaceStore.getArticles().filter((a) => a.status === 'Published')
  );
  const [categories, setCategories] = useState<string[]>(() =>
    workspaceStore.getCategories()
  );

  const [savedResourceIds, setSavedResourceIds] = useState<string[]>(() =>
    workspaceStore.getSavedResourceIds()
  );
  const [savedLessonIds, setSavedLessonIds] = useState<string[]>(() =>
    workspaceStore.getSavedLessonIds()
  );
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() =>
    workspaceStore.getCompletedLessonIds()
  );
  const [lessonNotes, setLessonNotes] = useState<Record<string, string>>(() =>
    workspaceStore.getLessonNotes()
  );
  const [activeLessonId, setActiveLessonId] = useState<string>(
    BIBLE_STUDY_LESSONS[0].id
  );
  const [personalStudy, setPersonalStudy] = useState<PersonalStudyState>(() =>
    workspaceStore.getPersonalStudyState(DEFAULT_DEMO_PROFILE.id)
  );
  const [personalLibrary, setPersonalLibrary] = useState<PersonalLibraryState>(
    () => workspaceStore.getPersonalLibraryState(DEFAULT_DEMO_PROFILE.id)
  );
  const [settings, setSettings] = useState<PlatformSettings>(() =>
    workspaceStore.getSettings(DEFAULT_DEMO_PROFILE.id)
  );
  const [bibleJump, setBibleJump] = useState<BibleStudyJumpTarget | null>(null);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(() =>
    workspaceStore.getCommunityPosts()
  );
  const [communityMembers, setCommunityMembers] = useState<CommunityMember[]>(
    SAMPLE_COMMUNITY_MEMBERS
  );
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [notifications, setNotifications] = useState<PlatformNotification[]>(
    () => workspaceStore.getNotifications()
  );

  // Full-page Article Reader state (supports both published reading and draft preview)
  const [readingArticleId, setReadingArticleId] = useState<string | null>(null);
  const [previewArticle, setPreviewArticle] = useState<LearningResource | null>(
    null
  );

  // Apply Appearance, Theme (Light / Dark / System), and Accessibility preferences globally
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark =
        settings.appearance.themeMode === 'dark' ||
        (settings.appearance.themeMode === 'system' && mediaQuery.matches);
      root.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);

    root.setAttribute('data-font-size', settings.appearance.fontSize);
    root.setAttribute(
      'data-reading-comfort',
      settings.appearance.readingComfort
    );
    root.classList.toggle(
      'a11y-high-contrast',
      settings.accessibility.highContrast
    );
    root.classList.toggle(
      'a11y-reduced-motion',
      settings.accessibility.reducedMotion
    );
    root.classList.toggle(
      'a11y-clear-focus',
      settings.accessibility.clearFocusIndicators
    );

    return () => {
      mediaQuery.removeEventListener('change', applyTheme);
    };
  }, [settings]);

  const loadAuthenticatedWorkspace = async () => {
    const [articlesRes, communityRes] = await Promise.allSettled([
      apiClient.getWorkspaceArticles(),
      apiClient.getCommunityWorkspace(),
    ]);
    if (articlesRes.status === 'fulfilled') {
      setArticles(articlesRes.value.articles);
      setCategories(articlesRes.value.categories);
    }
    if (communityRes.status === 'fulfilled') {
      setCommunityPosts(communityRes.value.posts);
      const registeredIds = new Set(
        communityRes.value.registeredMembers.map((m) => m.id)
      );
      setCommunityMembers([
        ...communityRes.value.registeredMembers,
        ...SAMPLE_COMMUNITY_MEMBERS.filter((m) => !registeredIds.has(m.id)),
      ]);
      setReports(communityRes.value.reports);
    }
  };

  // Bootstrap real session, providers, and public/workspace content from backend
  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const [providersRes, meRes, publicRes] = await Promise.allSettled([
        apiClient.getAuthProviders(),
        apiClient.getMe(),
        apiClient.getPublicOverview(),
      ]);

      if (!active) return;

      if (providersRes.status === 'fulfilled') {
        setProviders(providersRes.value);
      }
      if (publicRes.status === 'fulfilled') {
        setArticles(publicRes.value.articles);
        setCategories(publicRes.value.categories);
      }

      const initialHash = parseHashRoute();
      setRouteToken(initialHash.token);

      if (
        meRes.status === 'fulfilled' &&
        meRes.value.authenticated &&
        meRes.value.user
      ) {
        const user = meRes.value.user;
        const userSettings =
          meRes.value.settings || workspaceStore.getSettings(user.id);
        workspaceStore.saveSettings(user.id, userSettings);
        setProfile(user);
        setSettings(userSettings);
        setPersonalStudy(workspaceStore.getPersonalStudyState(user.id));
        setPersonalLibrary(workspaceStore.getPersonalLibraryState(user.id));
        setIsAuthenticated(true);

        if (
          initialHash.route === 'admin' &&
          user.role !== 'administrator'
        ) {
          setDashboardRoute('dashboard-home');
          window.location.hash = 'dashboard-home';
        }
        await loadAuthenticatedWorkspace();
      } else {
        setIsAuthenticated(false);
        if (DASHBOARD_ROUTES.includes(initialHash.route as DashboardRoute)) {
          setPublicPage('signin');
          window.location.hash = 'signin';
        }
      }

      if (active) {
        setAuthReady(true);
      }
    };

    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const { route, token } = parseHashRoute();
      setRouteToken(token);
      if (isAuthenticated && DASHBOARD_ROUTES.includes(route as DashboardRoute)) {
        if (route === 'admin' && profile.role !== 'administrator') {
          setDashboardRoute('dashboard-home');
          window.location.hash = 'dashboard-home';
          return;
        }
        setViewingPublicWhileAuthed(false);
        setDashboardRoute(route as DashboardRoute);
        setReadingArticleId(null);
        setPreviewArticle(null);
      } else if (PUBLIC_ROUTES.includes(route as PageRoute)) {
        if (isAuthenticated) {
          setViewingPublicWhileAuthed(true);
        }
        setPublicPage(route as PageRoute);
        setReadingArticleId(null);
        setPreviewArticle(null);
      } else if (
        !isAuthenticated &&
        DASHBOARD_ROUTES.includes(route as DashboardRoute)
      ) {
        setPublicPage('signin');
        window.location.hash = 'signin';
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isAuthenticated, profile.role]);

  const handlePublicNavigate = (page: PageRoute) => {
    setReadingArticleId(null);
    setPreviewArticle(null);
    if (isAuthenticated && (page === 'signin' || page === 'signup')) {
      setViewingPublicWhileAuthed(false);
      setDashboardRoute('dashboard-home');
      window.location.hash = 'dashboard-home';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (isAuthenticated) {
      setViewingPublicWhileAuthed(true);
    }
    setPublicPage(page);
    window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDashboardNavigate = (route: DashboardRoute) => {
    if (!isAuthenticated) {
      setPublicPage('signin');
      window.location.hash = 'signin';
      return;
    }
    if (route === 'admin' && profile.role !== 'administrator') {
      return;
    }
    setReadingArticleId(null);
    setPreviewArticle(null);
    setViewingPublicWhileAuthed(false);
    setDashboardRoute(route);
    window.location.hash = route;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = async (response: AuthSessionResponse) => {
    if (!response.authenticated || !response.user) return;
    const user = response.user;
    const userSettings =
      response.settings || workspaceStore.getSettings(user.id);
    workspaceStore.saveSettings(user.id, userSettings);
    setProfile(user);
    setSettings(userSettings);
    setPersonalStudy(workspaceStore.getPersonalStudyState(user.id));
    setPersonalLibrary(workspaceStore.getPersonalLibraryState(user.id));
    setIsAuthenticated(true);
    setViewingPublicWhileAuthed(false);
    setReadingArticleId(null);
    setPreviewArticle(null);
    setDashboardRoute('dashboard-home');
    window.location.hash = 'dashboard-home';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const [providersRes] = await Promise.allSettled([
      apiClient.getAuthProviders(),
      loadAuthenticatedWorkspace(),
    ]);
    if (providersRes.status === 'fulfilled') {
      setProviders(providersRes.value);
    }
  };

  const handleSignOut = async () => {
    await apiClient.logout().catch(() => undefined);
    setIsAuthenticated(false);
    setViewingPublicWhileAuthed(false);
    setReadingArticleId(null);
    setPreviewArticle(null);
    setProfile(DEFAULT_DEMO_PROFILE);
    setReports([]);
    setPublicPage('home');
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const overview = await apiClient.getPublicOverview().catch(() => null);
    if (overview) {
      setArticles(overview.articles);
      setCategories(overview.categories);
    }
  };

  const handleUpdateProfile = async (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    try {
      const res = await apiClient.updateProfile({
        name: nextProfile.name,
        country: nextProfile.country,
        bio: nextProfile.bio,
        interests: nextProfile.interests,
        followingIds: nextProfile.followingIds,
        preferences: nextProfile.preferences,
      });
      setProfile(res.user);
    } catch {
      // Keep UI responsive; settings & account errors surface in forms directly
    }
  };

  const handleSaveArticle = async (article: LearningResource) => {
    setArticles((prev) => {
      const exists = prev.some((item) => item.id === article.id);
      return exists
        ? prev.map((item) => (item.id === article.id ? article : item))
        : [article, ...prev];
    });

    try {
      const res = await apiClient.saveArticle(article);
      setArticles((prev) => {
        const exists = prev.some((item) => item.id === res.article.id);
        return exists
          ? prev.map((item) =>
              item.id === res.article.id || item.id === article.id
                ? res.article
                : item
            )
          : [res.article, ...prev.filter((item) => item.id !== article.id)];
      });
    } catch {
      // Errors handled gracefully if backend rejects unauthorized role action
    }

    if (article.status === 'Pending Review') {
      const notice: PlatformNotification = {
        id: `notif-review-${Date.now()}`,
        title: `Submission received: "${article.title}"`,
        description:
          'Queued for editorial review. An editor or administrator can approve or return it for revision.',
        timeLabel: 'Just now',
        category: 'Editorial',
        read: false,
        targetRoute: 'publish',
      };
      setNotifications((prev) => {
        const next = [notice, ...prev];
        workspaceStore.saveNotifications(next);
        return next;
      });
    }
  };

  const handleReviewArticle = async (
    articleId: string,
    nextStatus: Extract<
      PublicationStatus,
      'Published' | 'Needs Revision' | 'Rejected'
    >,
    reviewNotes?: string
  ) => {
    const target = articles.find((a) => a.id === articleId);
    try {
      const res = await apiClient.reviewArticle(
        articleId,
        nextStatus,
        reviewNotes
      );
      setArticles((prev) =>
        prev.map((item) => (item.id === articleId ? res.article : item))
      );
    } catch {
      return;
    }

    if (target) {
      const notice: PlatformNotification = {
        id: `notif-editorial-${Date.now()}`,
        title:
          nextStatus === 'Published'
            ? `Published: "${target.title}"`
            : `Editorial update (${nextStatus}): "${target.title}"`,
        description:
          nextStatus === 'Published'
            ? 'This article is now publicly visible in Discover and Explore.'
            : reviewNotes || 'See editorial review notes in Publish & Manage.',
        timeLabel: 'Just now',
        category: 'Editorial',
        read: false,
        targetRoute: nextStatus === 'Published' ? 'discover' : 'publish',
      };
      setNotifications((prev) => {
        const next = [notice, ...prev];
        workspaceStore.saveNotifications(next);
        return next;
      });
    }
  };

  const handleAddCategory = async (categoryName: string) => {
    try {
      const res = await apiClient.addCategory(categoryName);
      setCategories(res.categories);
    } catch {
      // Ignored if unauthorized or duplicate
    }
  };

  const handleAddArticleComment = async (articleId: string, body: string) => {
    try {
      const res = await apiClient.addArticleComment(articleId, body);
      setArticles((prev) =>
        prev.map((item) => (item.id === articleId ? res.article : item))
      );
    } catch {
      // Ignore transient errors
    }
  };

  const updatePersonalLibrary = (
    updater: (prev: PersonalLibraryState) => PersonalLibraryState
  ) => {
    setPersonalLibrary((prev) => {
      const next = updater(prev);
      workspaceStore.savePersonalLibraryState(profile.id, next);
      return next;
    });
  };

  const recordReadingHistory = (entry: {
    kind: ReadingHistoryKind;
    targetId: string;
    title: string;
    subtitle: string;
  }) => {
    const now = Date.now();
    const timeLabel = new Date(now).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    updatePersonalLibrary((prev) => {
      const filtered = prev.readingHistory.filter(
        (h) => !(h.kind === entry.kind && h.targetId === entry.targetId)
      );
      return {
        ...prev,
        readingHistory: [
          {
            id: `hist-${now}-${Math.random().toString(36).slice(2, 6)}`,
            kind: entry.kind,
            targetId: entry.targetId,
            title: entry.title,
            subtitle: entry.subtitle,
            viewedAtLabel: `Today at ${timeLabel}`,
            timestamp: now,
          },
          ...filtered,
        ].slice(0, 30),
      };
    });
  };

  const handleOpenArticle = (article: LearningResource) => {
    setPreviewArticle(null);
    setReadingArticleId(article.id);
    if (isAuthenticated && article.status === 'Published') {
      recordReadingHistory({
        kind: 'article',
        targetId: article.id,
        title: article.title,
        subtitle: `${article.category} · ${article.author}`,
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviewArticle = (article: LearningResource) => {
    setReadingArticleId(null);
    setPreviewArticle(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSaveResource = (id: string) => {
    setSavedResourceIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      workspaceStore.saveResourceIds(next);
      return next;
    });
  };

  const handleToggleSaveLesson = (id: string) => {
    setSavedLessonIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      workspaceStore.saveLessonIds(next);
      return next;
    });
  };

  const handleToggleCompleteLesson = (id: string) => {
    setCompletedLessonIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      workspaceStore.saveCompletedLessonIds(next);
      return next;
    });
  };

  const handleUpdateLessonNote = (lessonId: string, note: string) => {
    setLessonNotes((prev) => {
      const next = { ...prev, [lessonId]: note };
      workspaceStore.saveLessonNotes(next);
      return next;
    });
  };

  const updatePersonalStudy = (
    updater: (prev: PersonalStudyState) => PersonalStudyState
  ) => {
    setPersonalStudy((prev) => {
      const next = updater(prev);
      workspaceStore.savePersonalStudyState(profile.id, next);
      return next;
    });
  };

  const handleSelectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    const lesson = BIBLE_STUDY_LESSONS.find((l) => l.id === lessonId);
    if (lesson) {
      recordReadingHistory({
        kind: 'lesson',
        targetId: lesson.id,
        title: lesson.title,
        subtitle: `${lesson.studyCategory} · ${lesson.scripturePassage}`,
      });
    }
    updatePersonalStudy((prev) => {
      const nextRecent = [
        lessonId,
        ...prev.recentlyViewedLessonIds.filter((id) => id !== lessonId),
      ].slice(0, 8);
      const nextInProgress = completedLessonIds.includes(lessonId)
        ? prev.inProgressLessonIds
        : prev.inProgressLessonIds.includes(lessonId)
          ? prev.inProgressLessonIds
          : [...prev.inProgressLessonIds, lessonId];
      return {
        ...prev,
        recentlyViewedLessonIds: nextRecent,
        inProgressLessonIds: nextInProgress,
      };
    });
  };

  const handleOpenLesson = (lessonId: string) => {
    setReadingArticleId(null);
    setPreviewArticle(null);
    handleSelectLesson(lessonId);
    setBibleJump({ tab: 'studies', nonce: Date.now() });
    handleDashboardNavigate('bible-study');
  };

  const handleUpdateReaderLocation = (
    bookId: string,
    chapter: number,
    verse?: number | null
  ) => {
    const book = BIBLE_BOOKS.find((b) => b.id === bookId);
    const chapterObj = book?.chapters.find((c) => c.chapter === chapter);
    if (book) {
      recordReadingHistory({
        kind: 'chapter',
        targetId: `${bookId}:${chapter}`,
        title: `${book.name} ${chapter}`,
        subtitle: chapterObj?.title || book.testament,
      });
    }
    updatePersonalStudy((prev) => ({
      ...prev,
      lastReaderLocation: {
        bookId,
        chapter,
        verse: verse ?? undefined,
      },
    }));
  };

  const handleOpenBiblePassageFromLibrary = (
    bookId: string,
    chapter: number,
    verse?: number
  ) => {
    setReadingArticleId(null);
    setPreviewArticle(null);
    handleUpdateReaderLocation(bookId, chapter, verse ?? null);
    setBibleJump({
      tab: 'reader',
      bookId,
      chapter,
      verse: verse ?? null,
      nonce: Date.now(),
    });
    handleDashboardNavigate('bible-study');
  };

  const handleToggleSavePost = (postId: string) => {
    updatePersonalLibrary((prev) => {
      const exists = prev.savedPostIds.includes(postId);
      return {
        ...prev,
        savedPostIds: exists
          ? prev.savedPostIds.filter((id) => id !== postId)
          : [postId, ...prev.savedPostIds],
      };
    });
  };

  const handleToggleReadArticle = (articleId: string) => {
    updatePersonalLibrary((prev) => {
      const exists = prev.readArticleIds.includes(articleId);
      return {
        ...prev,
        readArticleIds: exists
          ? prev.readArticleIds.filter((id) => id !== articleId)
          : [articleId, ...prev.readArticleIds],
      };
    });
  };

  const handleCreateCollection = (name: string, description?: string) => {
    const newCollection: PersonalCollection = {
      id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      description,
      itemKeys: [],
      createdAtLabel: 'Today',
    };
    updatePersonalLibrary((prev) => ({
      ...prev,
      collections: [newCollection, ...prev.collections],
    }));
  };

  const handleRenameCollection = (collectionId: string, nextName: string) => {
    updatePersonalLibrary((prev) => ({
      ...prev,
      collections: prev.collections.map((c) =>
        c.id === collectionId ? { ...c, name: nextName } : c
      ),
    }));
  };

  const handleDeleteCollection = (collectionId: string) => {
    updatePersonalLibrary((prev) => ({
      ...prev,
      collections: prev.collections.filter((c) => c.id !== collectionId),
    }));
  };

  const handleToggleCollectionItem = (
    collectionId: string,
    itemKey: string
  ) => {
    updatePersonalLibrary((prev) => ({
      ...prev,
      collections: prev.collections.map((col) => {
        if (col.id !== collectionId) return col;
        const exists = col.itemKeys.includes(itemKey);
        return {
          ...col,
          itemKeys: exists
            ? col.itemKeys.filter((k) => k !== itemKey)
            : [...col.itemKeys, itemKey],
        };
      }),
    }));
  };

  const handleSaveLibraryNote = (
    note: Omit<PersonalLibraryNote, 'id' | 'updatedAtLabel'> & { id?: string }
  ) => {
    const updatedLabel = `Updated ${new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    })}`;
    updatePersonalLibrary((prev) => {
      if (note.id) {
        return {
          ...prev,
          personalNotes: prev.personalNotes.map((existing) =>
            existing.id === note.id
              ? { ...existing, ...note, updatedAtLabel: updatedLabel }
              : existing
          ),
        };
      }
      const created: PersonalLibraryNote = {
        ...note,
        id: `note-${Date.now()}`,
        updatedAtLabel: 'Created today',
      };
      return {
        ...prev,
        personalNotes: [created, ...prev.personalNotes],
      };
    });
  };

  const handleDeleteLibraryNote = (noteId: string) => {
    updatePersonalLibrary((prev) => ({
      ...prev,
      personalNotes: prev.personalNotes.filter((n) => n.id !== noteId),
    }));
  };

  const handleClearReadingHistory = () => {
    updatePersonalLibrary((prev) => ({
      ...prev,
      readingHistory: [],
    }));
  };

  const handleRecordPostViewed = (post: CommunityPost) => {
    recordReadingHistory({
      kind: 'discussion',
      targetId: post.id,
      title: post.title || `${post.category} Discussion`,
      subtitle: `By ${post.authorName} · ${post.postType}`,
    });
  };

  const handleToggleVerseBookmark = (payload: {
    verseKey: string;
    reference: string;
    bookId: string;
    chapter: number;
    verse: number;
    text: string;
  }) => {
    updatePersonalStudy((prev) => {
      const exists = prev.bookmarks.some(
        (b) => b.verseKey === payload.verseKey
      );
      const nextBookmarks = exists
        ? prev.bookmarks.filter((b) => b.verseKey !== payload.verseKey)
        : [
            {
              id: `bm-${Date.now()}`,
              ...payload,
              createdAtLabel: 'Saved today',
            },
            ...prev.bookmarks,
          ];
      return {
        ...prev,
        bookmarks: nextBookmarks,
      };
    });
  };

  const handleSetVerseHighlight = (
    verseKey: string,
    color: HighlightColor | null
  ) => {
    updatePersonalStudy((prev) => {
      const nextHighlights = { ...prev.highlights };
      if (!color) {
        delete nextHighlights[verseKey];
      } else {
        nextHighlights[verseKey] = color;
      }
      return {
        ...prev,
        highlights: nextHighlights,
      };
    });
  };

  const handleSaveVerseNote = (verseKey: string, note: string) => {
    updatePersonalStudy((prev) => {
      const nextNotes = { ...prev.verseNotes };
      if (!note.trim()) {
        delete nextNotes[verseKey];
      } else {
        nextNotes[verseKey] = note;
      }
      return {
        ...prev,
        verseNotes: nextNotes,
      };
    });
  };

  const handleChangeTextSize = (size: ReaderTextSize) => {
    updatePersonalStudy((prev) => ({
      ...prev,
      readerTextSize: size,
    }));
    setSettings((prev) => {
      const next: PlatformSettings = {
        ...prev,
        reading: {
          ...prev.reading,
          defaultBibleTextSize: size,
        },
      };
      workspaceStore.saveSettings(profile.id, next);
      return next;
    });
  };

  const handleSaveSettings = (nextSettings: PlatformSettings) => {
    setSettings(nextSettings);
    workspaceStore.saveSettings(profile.id, nextSettings);
    void apiClient.saveSettings(nextSettings).catch(() => undefined);

    if (
      nextSettings.reading.defaultBibleTextSize !== personalStudy.readerTextSize
    ) {
      updatePersonalStudy((prev) => ({
        ...prev,
        readerTextSize: nextSettings.reading.defaultBibleTextSize,
      }));
    }

    void handleUpdateProfile({
      ...profile,
      preferences: {
        ...profile.preferences,
        profileVisibility: nextSettings.privacy.profileVisibility,
        communityReplies:
          nextSettings.notifications.allEnabled &&
          nextSettings.notifications.commentsAndReplies,
        studyReminders:
          nextSettings.notifications.allEnabled &&
          nextSettings.notifications.newBibleStudyMaterials,
      },
    });
  };

  const handleExportPersonalData = async () => {
    const serverExport = await apiClient.exportAccountData().catch(() => null);
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      platform: 'Truth & Faith',
      accountData: serverExport,
      profile,
      settings,
      savedResourceIds,
      savedLessonIds,
      completedLessonIds,
      lessonNotes,
      personalStudy,
      personalLibrary,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'truth-and-faith-personal-data.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const pushNotification = (notice: Omit<PlatformNotification, 'id'>) => {
    if (!settings.notifications.allEnabled) return;
    if (
      notice.category === 'Community' &&
      !settings.notifications.communityInteractions &&
      !settings.notifications.commentsAndReplies
    ) {
      return;
    }
    const entry: PlatformNotification = {
      ...notice,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setNotifications((prev) => {
      const next = [entry, ...prev];
      workspaceStore.saveNotifications(next);
      return next;
    });
  };

  const toggleReactionState = (
    current: ReactionType | null,
    counts: Record<ReactionType, number>,
    nextReaction: ReactionType
  ): {
    userReaction: ReactionType | null;
    reactionCounts: Record<ReactionType, number>;
    added: boolean;
  } => {
    const nextCounts = { ...counts };
    if (current === nextReaction) {
      nextCounts[nextReaction] = Math.max(0, (nextCounts[nextReaction] || 0) - 1);
      return { userReaction: null, reactionCounts: nextCounts, added: false };
    }
    if (current) {
      nextCounts[current] = Math.max(0, (nextCounts[current] || 0) - 1);
    }
    nextCounts[nextReaction] = (nextCounts[nextReaction] || 0) + 1;
    return {
      userReaction: nextReaction,
      reactionCounts: nextCounts,
      added: true,
    };
  };

  const handleSaveCommunityPost = async (payload: CommunityPostDraftPayload) => {
    try {
      const res = await apiClient.saveCommunityPost(
        payload as unknown as Record<string, unknown>
      );
      setCommunityPosts((prev) => {
        const exists = prev.some((p) => p.id === res.post.id);
        return exists
          ? prev.map((p) => (p.id === res.post.id ? res.post : p))
          : [res.post, ...prev];
      });
    } catch {
      // Backend enforces ownership and permissions
    }
  };

  const handleDeleteCommunityPost = async (postId: string) => {
    try {
      await apiClient.deleteCommunityPost(postId);
      setCommunityPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch {
      // Backend enforces ownership / moderator authorization
    }
  };

  const handleReactToPost = (postId: string, reaction: ReactionType) => {
    const targetPost = communityPosts.find((p) => p.id === postId);
    let wasAdded = false;
    setCommunityPosts((prev) => {
      const next = prev.map((post) => {
        if (post.id !== postId) return post;
        const updated = toggleReactionState(
          post.userReaction,
          post.reactionCounts,
          reaction
        );
        wasAdded = updated.added;
        return {
          ...post,
          userReaction: updated.userReaction,
          reactionCounts: updated.reactionCounts,
        };
      });
      workspaceStore.saveCommunityPosts(next);
      return next;
    });

    if (
      wasAdded &&
      targetPost &&
      targetPost.authorId === profile.id &&
      profile.preferences.communityReplies
    ) {
      pushNotification({
        title: `New "${reaction}" reaction on your post`,
        description: targetPost.title || targetPost.body.slice(0, 90),
        timeLabel: 'Just now',
        category: 'Community',
        read: false,
        targetRoute: 'community',
      });
    }
  };

  const handleAddComment = async (postId: string, body: string) => {
    const targetPost = communityPosts.find((p) => p.id === postId);
    try {
      const res = await apiClient.addCommunityComment(postId, body);
      setCommunityPosts((prev) =>
        prev.map((post) => (post.id === postId ? res.post : post))
      );
    } catch {
      return;
    }

    if (targetPost && profile.preferences.communityReplies) {
      pushNotification({
        title:
          targetPost.authorId === profile.id
            ? `New comment on your post "${targetPost.title || 'Discussion'}"`
            : `You commented in "${targetPost.title || targetPost.category}"`,
        description: body.slice(0, 100),
        timeLabel: 'Just now',
        category: 'Community',
        read: false,
        targetRoute: 'community',
      });
    }
  };

  const handleAddReply = async (
    postId: string,
    parentCommentId: string,
    body: string
  ) => {
    const targetPost = communityPosts.find((p) => p.id === postId);
    const parentComment = targetPost?.comments.find(
      (c) => c.id === parentCommentId
    );
    try {
      const res = await apiClient.addCommunityComment(
        postId,
        body,
        parentCommentId
      );
      setCommunityPosts((prev) =>
        prev.map((post) => (post.id === postId ? res.post : post))
      );
    } catch {
      return;
    }

    if (parentComment && profile.preferences.communityReplies) {
      pushNotification({
        title: `Reply added to ${parentComment.authorName}'s comment`,
        description: body.slice(0, 100),
        timeLabel: 'Just now',
        category: 'Community',
        read: false,
        targetRoute: 'community',
      });
    }
  };

  const handleEditComment = (
    postId: string,
    commentId: string,
    nextBody: string
  ) => {
    const updateCommentsList = (
      items: CommunityComment[]
    ): CommunityComment[] =>
      items.map((item) => ({
        ...item,
        body:
          item.id === commentId && item.authorId === profile.id
            ? nextBody
            : item.body,
        edited:
          item.id === commentId && item.authorId === profile.id
            ? true
            : item.edited,
        replies: updateCommentsList(item.replies || []),
      }));

    setCommunityPosts((prev) => {
      const next = prev.map((post) =>
        post.id === postId
          ? { ...post, comments: updateCommentsList(post.comments) }
          : post
      );
      workspaceStore.saveCommunityPosts(next);
      return next;
    });
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    const filterCommentsList = (
      items: CommunityComment[]
    ): CommunityComment[] =>
      items
        .filter(
          (item) => !(item.id === commentId && item.authorId === profile.id)
        )
        .map((item) => ({
          ...item,
          replies: filterCommentsList(item.replies || []),
        }));

    setCommunityPosts((prev) => {
      const next = prev.map((post) =>
        post.id === postId
          ? { ...post, comments: filterCommentsList(post.comments) }
          : post
      );
      workspaceStore.saveCommunityPosts(next);
      return next;
    });
  };

  const handleReactToComment = (
    postId: string,
    commentId: string,
    reaction: ReactionType
  ) => {
    const reactInList = (items: CommunityComment[]): CommunityComment[] =>
      items.map((item) => {
        if (item.id === commentId) {
          const updated = toggleReactionState(
            item.userReaction,
            item.reactionCounts,
            reaction
          );
          return {
            ...item,
            userReaction: updated.userReaction,
            reactionCounts: updated.reactionCounts,
          };
        }
        return {
          ...item,
          replies: reactInList(item.replies || []),
        };
      });

    setCommunityPosts((prev) => {
      const next = prev.map((post) =>
        post.id === postId
          ? { ...post, comments: reactInList(post.comments) }
          : post
      );
      workspaceStore.saveCommunityPosts(next);
      return next;
    });
  };

  const handleToggleFollow = (memberId: string) => {
    if (memberId === profile.id) return;
    const isCurrentlyFollowing = profile.followingIds.includes(memberId);
    const nextFollowingIds = isCurrentlyFollowing
      ? profile.followingIds.filter((id) => id !== memberId)
      : [...profile.followingIds, memberId];

    handleUpdateProfile({
      ...profile,
      followingIds: nextFollowingIds,
    });

    if (!isCurrentlyFollowing) {
      const targetMember = communityMembers.find((m) => m.id === memberId);
      if (targetMember) {
        pushNotification({
          title: `You started following ${targetMember.name}`,
          description:
            'Their posts now appear in your Following community feed.',
          timeLabel: 'Just now',
          category: 'Community',
          read: false,
          targetRoute: 'community',
        });
      }
    }
  };

  const handleSubmitReport = async (payload: {
    targetType: ReportTargetType;
    targetId: string;
    targetTitleOrSnippet: string;
    targetAuthorName: string;
    reason: ReportReason;
    details: string;
  }) => {
    try {
      const res = await apiClient.submitReport(payload);
      setReports((prev) => [res.report, ...prev]);
    } catch {
      return;
    }

    pushNotification({
      title: `Moderation report submitted (${payload.targetType})`,
      description: `Reason: ${payload.reason}. Moderators can review this in the Moderation Queue.`,
      timeLabel: 'Just now',
      category: 'Moderation',
      read: false,
      targetRoute: 'community',
    });
  };

  const handleResolveReport = async (
    reportId: string,
    status: ReportStatus,
    moderatorNote: string,
    removeContent: boolean
  ) => {
    const targetReport = reports.find((r) => r.id === reportId);
    if (!targetReport) return;

    try {
      const res = await apiClient.resolveReport(reportId, {
        status,
        moderatorNote,
        removeContent,
      });
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? res.report : r))
      );
    } catch {
      return;
    }

    if (removeContent) {
      if (targetReport.targetType === 'Post') {
        setCommunityPosts((prev) =>
          prev.filter((p) => p.id !== targetReport.targetId)
        );
      } else if (targetReport.targetType === 'Comment') {
        const removeCommentRecursive = (
          items: CommunityComment[]
        ): CommunityComment[] =>
          items
            .filter((item) => item.id !== targetReport.targetId)
            .map((item) => ({
              ...item,
              replies: removeCommentRecursive(item.replies || []),
            }));

        setCommunityPosts((prev) =>
          prev.map((post) => ({
            ...post,
            comments: removeCommentRecursive(post.comments),
          }))
        );
      }
    }

    pushNotification({
      title: `Moderation update: ${targetReport.targetType} report (${status})`,
      description:
        moderatorNote.trim() ||
        `Report against ${targetReport.targetAuthorName} marked as ${status}.`,
      timeLabel: 'Just now',
      category: 'Moderation',
      read: false,
      targetRoute: 'community',
    });
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, read: true } : item
      );
      workspaceStore.saveNotifications(next);
      return next;
    });
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => {
      const next = prev.map((item) => ({ ...item, read: true }));
      workspaceStore.saveNotifications(next);
      return next;
    });
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    workspaceStore.saveNotifications([]);
  };

  const publishedArticles = articles.filter((a) => a.status === 'Published');
  const activeReadingArticle =
    previewArticle ||
    (readingArticleId
      ? articles.find((a) => a.id === readingArticleId) ?? null
      : null);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;
  const totalSavedCount =
    savedResourceIds.length +
    savedLessonIds.length +
    personalStudy.bookmarks.length +
    personalLibrary.savedPostIds.length;
  const savedResources = publishedArticles.filter((r) =>
    savedResourceIds.includes(r.id)
  );
  const savedLessons = BIBLE_STUDY_LESSONS.filter((l) =>
    savedLessonIds.includes(l.id)
  );

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4] text-[#1C1917]">
        <div className="flex flex-col items-center gap-3">
          <Loader2
            className="w-7 h-7 animate-spin text-[#1B365D]"
            aria-hidden="true"
          />
          <p className="text-sm text-[#57534E]">
            Loading Truth &amp; Faith...
          </p>
        </div>
      </div>
    );
  }

  // Render Authenticated Workspace
  if (isAuthenticated && !viewingPublicWhileAuthed) {
    return (
      <>
        {!profile.welcomeCompleted && (
          <WelcomeExperienceModal
            profile={profile}
            onComplete={(updatedUser, targetRoute) => {
              setProfile(updatedUser);
              if (targetRoute) {
                handleDashboardNavigate(targetRoute);
              }
            }}
          />
        )}
        <DashboardShell
          currentRoute={dashboardRoute}
          onNavigate={handleDashboardNavigate}
          onSignOut={handleSignOut}
          onOpenPublicSite={() => handlePublicNavigate('home')}
          profile={profile}
          savedCount={totalSavedCount}
          unreadNotificationsCount={unreadNotificationsCount}
        >
        {activeReadingArticle ? (
          <ArticleReaderPage
            article={activeReadingArticle}
            allPublishedArticles={publishedArticles}
            isSaved={savedResourceIds.includes(activeReadingArticle.id)}
            isRead={personalLibrary.readArticleIds.includes(
              activeReadingArticle.id
            )}
            isAuthenticated={true}
            isPreviewMode={Boolean(previewArticle)}
            backLabel={
              previewArticle
                ? 'Back to Publish & Manage'
                : dashboardRoute === 'library'
                  ? 'Back to My Library'
                  : dashboardRoute === 'discover'
                    ? 'Back to Discover'
                    : 'Back to Dashboard'
            }
            onBack={() => {
              setReadingArticleId(null);
              setPreviewArticle(null);
            }}
            onToggleSave={handleToggleSaveResource}
            onToggleRead={handleToggleReadArticle}
            onSelectArticle={handleOpenArticle}
            onAddComment={handleAddArticleComment}
          />
        ) : (
          <>
            {dashboardRoute === 'dashboard-home' && (
              <DashboardHomePage
                profile={profile}
                resources={articles}
                lessons={BIBLE_STUDY_LESSONS}
                discussions={communityPosts}
                savedResourceIds={savedResourceIds}
                savedLessonIds={savedLessonIds}
                onToggleSaveResource={handleToggleSaveResource}
                onReadResource={handleOpenArticle}
                onOpenLesson={handleOpenLesson}
                onNavigate={handleDashboardNavigate}
              />
            )}

            {dashboardRoute === 'discover' && (
              <DiscoverPage
                resources={articles}
                categories={categories}
                profile={profile}
                savedResourceIds={savedResourceIds}
                onToggleSaveResource={handleToggleSaveResource}
                onReadResource={handleOpenArticle}
              />
            )}

            {dashboardRoute === 'bible-study' && (
              <BibleStudyPage
                ownerName={profile.name}
                lessons={BIBLE_STUDY_LESSONS}
                activeLessonId={activeLessonId}
                onSelectLesson={handleSelectLesson}
                savedLessonIds={savedLessonIds}
                completedLessonIds={completedLessonIds}
                lessonNotes={lessonNotes}
                personalStudy={personalStudy}
                readingSettings={settings.reading}
                externalJump={bibleJump}
                onToggleSaveLesson={handleToggleSaveLesson}
                onToggleCompleteLesson={handleToggleCompleteLesson}
                onUpdateLessonNote={handleUpdateLessonNote}
                onUpdateReaderLocation={handleUpdateReaderLocation}
                onToggleVerseBookmark={handleToggleVerseBookmark}
                onSetVerseHighlight={handleSetVerseHighlight}
                onSaveVerseNote={handleSaveVerseNote}
                onChangeTextSize={handleChangeTextSize}
              />
            )}

            {dashboardRoute === 'community' && (
              <CommunityPage
                profile={profile}
                posts={communityPosts}
                members={communityMembers}
                publishedArticles={publishedArticles}
                reports={reports}
                savedPostIds={personalLibrary.savedPostIds}
                onSavePost={handleSaveCommunityPost}
                onDeletePost={handleDeleteCommunityPost}
                onToggleSavePost={handleToggleSavePost}
                onRecordPostViewed={handleRecordPostViewed}
                onReactToPost={handleReactToPost}
                onAddComment={handleAddComment}
                onAddReply={handleAddReply}
                onEditComment={handleEditComment}
                onDeleteComment={handleDeleteComment}
                onReactToComment={handleReactToComment}
                onToggleFollow={handleToggleFollow}
                onSubmitReport={handleSubmitReport}
                onResolveReport={handleResolveReport}
                onOpenArticle={handleOpenArticle}
              />
            )}

            {dashboardRoute === 'publish' && (
              <PublishManagePage
                profile={profile}
                articles={articles}
                categories={categories}
                onSaveArticle={handleSaveArticle}
                onReviewArticle={handleReviewArticle}
                onPreviewArticle={handlePreviewArticle}
                onAddCategory={handleAddCategory}
              />
            )}

            {dashboardRoute === 'library' && (
              <LibraryPage
                profile={profile}
                resources={publishedArticles}
                lessons={BIBLE_STUDY_LESSONS}
                posts={communityPosts}
                savedResourceIds={savedResourceIds}
                savedLessonIds={savedLessonIds}
                completedLessonIds={completedLessonIds}
                personalStudy={personalStudy}
                personalLibrary={personalLibrary}
                onToggleSaveResource={handleToggleSaveResource}
                onToggleSaveLesson={handleToggleSaveLesson}
                onToggleSavePost={handleToggleSavePost}
                onRemoveVerseBookmark={(verseKey) => {
                  const existing = personalStudy.bookmarks.find(
                    (b) => b.verseKey === verseKey
                  );
                  if (existing) {
                    handleToggleVerseBookmark(existing);
                  }
                }}
                onCreateCollection={handleCreateCollection}
                onRenameCollection={handleRenameCollection}
                onDeleteCollection={handleDeleteCollection}
                onToggleCollectionItem={handleToggleCollectionItem}
                onSaveLibraryNote={handleSaveLibraryNote}
                onDeleteLibraryNote={handleDeleteLibraryNote}
                onClearHistory={handleClearReadingHistory}
                onReadResource={handleOpenArticle}
                onOpenLesson={handleOpenLesson}
                onOpenPassage={handleOpenBiblePassageFromLibrary}
                onNavigate={handleDashboardNavigate}
              />
            )}

            {dashboardRoute === 'notifications' && (
              <NotificationsPage
                notifications={notifications}
                onMarkRead={handleMarkNotificationRead}
                onMarkAllRead={handleMarkAllNotificationsRead}
                onClearAll={handleClearNotifications}
                onNavigate={handleDashboardNavigate}
              />
            )}

            {dashboardRoute === 'profile' && (
              <ProfilePage
                profile={profile}
                communityMembers={communityMembers}
                onUpdateProfile={handleUpdateProfile}
                onToggleFollow={handleToggleFollow}
                savedResources={savedResources}
                savedLessons={savedLessons}
                onReadResource={handleOpenArticle}
                onOpenLesson={handleOpenLesson}
                onNavigate={handleDashboardNavigate}
              />
            )}

            {dashboardRoute === 'settings' && (
              <SettingsPage
                profile={profile}
                settings={settings}
                onSaveSettings={handleSaveSettings}
                onUserUpdated={(user) => setProfile(user)}
                onExportPersonalData={handleExportPersonalData}
                onNavigateDashboard={handleDashboardNavigate}
                onNavigatePublic={handlePublicNavigate}
              />
            )}

            {dashboardRoute === 'admin' &&
              (profile.role === 'administrator' ? (
                <AdminPage
                  profile={profile}
                  categories={categories}
                  onCategoriesUpdated={setCategories}
                />
              ) : (
                <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-8 text-center space-y-3">
                  <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                    Administrator Access Required
                  </h2>
                  <p className="text-sm text-[#57534E]">
                    Your current account role ({profile.roleLabel}) does not have permission to open Platform Administration.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDashboardNavigate('dashboard-home')}
                    className="px-4 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                  >
                    Return to Dashboard
                  </button>
                </div>
              ))}
          </>
        )}
      </DashboardShell>
      </>
    );
  }

  // Render Public Site (Stage 1 + Stage 3 Article Reading)
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1C1917]">
      {isAuthenticated && viewingPublicWhileAuthed && (
        <div className="bg-[#1B365D] text-[#FAF8F4] px-4 py-2 text-xs flex items-center justify-center gap-4">
          <span>Signed in as {profile.name}</span>
          <button
            type="button"
            onClick={() => handleDashboardNavigate('dashboard-home')}
            className="font-semibold text-[#D4A359] hover:underline cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      )}

      <Navbar currentPage={publicPage} onNavigate={handlePublicNavigate} />

      <main className="flex-1">
        {activeReadingArticle ? (
          <ArticleReaderPage
            article={activeReadingArticle}
            allPublishedArticles={publishedArticles}
            isSaved={savedResourceIds.includes(activeReadingArticle.id)}
            isAuthenticated={isAuthenticated}
            backLabel={
              publicPage === 'explore' ? 'Back to Explore' : 'Back to Home'
            }
            onBack={() => setReadingArticleId(null)}
            onToggleSave={handleToggleSaveResource}
            onSelectArticle={handleOpenArticle}
            onAddComment={
              isAuthenticated ? handleAddArticleComment : undefined
            }
            onRequireSignIn={() => handlePublicNavigate('signin')}
          />
        ) : (
          <>
            {publicPage === 'home' && (
              <HomePage
                resources={articles}
                onNavigate={handlePublicNavigate}
                onSelectResource={handleOpenArticle}
              />
            )}
            {publicPage === 'about' && (
              <AboutPage onNavigate={handlePublicNavigate} />
            )}
            {publicPage === 'explore' && (
              <ExplorePage
                resources={articles}
                categories={categories}
                onSelectResource={handleOpenArticle}
              />
            )}
            {publicPage === 'guidelines' && (
              <CommunityGuidelinesPage
                onBack={() => handlePublicNavigate('home')}
                onNavigateToExplore={() => handlePublicNavigate('explore')}
              />
            )}
            {publicPage === 'signin' && (
              <SignInPage
                providers={providers}
                onNavigate={handlePublicNavigate}
                onAuthSuccess={handleAuthSuccess}
              />
            )}
            {publicPage === 'signup' && (
              <SignUpPage
                providers={providers}
                onNavigate={handlePublicNavigate}
                onAuthSuccess={handleAuthSuccess}
              />
            )}
            {publicPage === 'forgot-password' && (
              <ForgotPasswordPage onNavigate={handlePublicNavigate} />
            )}
            {publicPage === 'reset-password' && (
              <ResetPasswordPage
                initialToken={routeToken}
                onNavigate={handlePublicNavigate}
              />
            )}
            {publicPage === 'verify-email' && (
              <VerifyEmailPage
                initialToken={routeToken}
                isAuthenticated={isAuthenticated}
                onVerifiedUserUpdate={(user) => setProfile(user)}
                onNavigate={handlePublicNavigate}
                onEnterDashboard={() =>
                  handleDashboardNavigate('dashboard-home')
                }
              />
            )}
            {publicPage === 'contact' && (
              <ContactPage onNavigate={handlePublicNavigate} />
            )}
            {publicPage === 'privacy' && (
              <PrivacyPolicyPage onNavigate={handlePublicNavigate} />
            )}
            {publicPage === 'terms' && (
              <TermsPage onNavigate={handlePublicNavigate} />
            )}
          </>
        )}
      </main>

      <Footer onNavigate={handlePublicNavigate} />
    </div>
  );
}
