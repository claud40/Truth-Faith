import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Clock,
  FolderOpen,
  NotebookPen,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ContentCard } from '../../components/ContentCard';
import { CollectionsView } from '../../components/library/CollectionsView';
import { HistoryAndProgressView } from '../../components/library/HistoryAndProgressView';
import { PersonalNotesView } from '../../components/library/PersonalNotesView';
import {
  BibleStudyLesson,
  CommunityPost,
  DashboardRoute,
  LearningResource,
  PersonalCollection,
  PersonalLibraryNote,
  PersonalLibraryState,
  PersonalStudyState,
  ReadingHistoryEntry,
  UserProfile,
} from '../../types/platform';

interface LibraryPageProps {
  profile: UserProfile;
  resources: LearningResource[];
  lessons: BibleStudyLesson[];
  posts: CommunityPost[];
  savedResourceIds: string[];
  savedLessonIds: string[];
  completedLessonIds: string[];
  personalStudy: PersonalStudyState;
  personalLibrary: PersonalLibraryState;
  onToggleSaveResource: (id: string) => void;
  onToggleSaveLesson: (id: string) => void;
  onToggleSavePost: (postId: string) => void;
  onRemoveVerseBookmark: (verseKey: string) => void;
  onCreateCollection: (name: string, description?: string) => void;
  onRenameCollection: (collectionId: string, nextName: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  onToggleCollectionItem: (collectionId: string, itemKey: string) => void;
  onSaveLibraryNote: (
    note: Omit<PersonalLibraryNote, 'id' | 'updatedAtLabel'> & { id?: string }
  ) => void;
  onDeleteLibraryNote: (noteId: string) => void;
  onClearHistory: () => void;
  onReadResource: (resource: LearningResource) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
  onNavigate: (route: DashboardRoute) => void;
}

type LibraryWorkspaceTab =
  | 'saved'
  | 'collections'
  | 'notes'
  | 'history'
  | 'recommendations';

type SavedCategoryFilter =
  | 'all'
  | 'articles'
  | 'studies'
  | 'verses'
  | 'posts';

type SavedSortOption = 'recent' | 'title-asc' | 'category';

function getCollectionsLabel(
  collections: PersonalCollection[],
  itemKey: string
): PersonalCollection[] {
  return collections.filter((c) => c.itemKeys.includes(itemKey));
}

export function LibraryPage({
  profile,
  resources,
  lessons,
  posts,
  savedResourceIds,
  savedLessonIds,
  completedLessonIds,
  personalStudy,
  personalLibrary,
  onToggleSaveResource,
  onToggleSaveLesson,
  onToggleSavePost,
  onRemoveVerseBookmark,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
  onToggleCollectionItem,
  onSaveLibraryNote,
  onDeleteLibraryNote,
  onClearHistory,
  onReadResource,
  onOpenLesson,
  onOpenPassage,
  onNavigate,
}: LibraryPageProps) {
  const [activeTab, setActiveTab] = useState<LibraryWorkspaceTab>('saved');
  const [savedFilter, setSavedFilter] = useState<SavedCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SavedSortOption>('recent');

  const savedResources = useMemo(
    () => resources.filter((r) => savedResourceIds.includes(r.id)),
    [resources, savedResourceIds]
  );
  const savedLessons = useMemo(
    () => lessons.filter((l) => savedLessonIds.includes(l.id)),
    [lessons, savedLessonIds]
  );
  const savedPosts = useMemo(
    () => posts.filter((p) => personalLibrary.savedPostIds.includes(p.id)),
    [posts, personalLibrary.savedPostIds]
  );
  const bookmarkedVerses = personalStudy.bookmarks;

  const totalSavedCount =
    savedResources.length +
    savedLessons.length +
    bookmarkedVerses.length +
    savedPosts.length;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredResources = useMemo(() => {
    const list = savedResources.filter((r) => {
      if (!normalizedQuery) return true;
      return (
        r.title.toLowerCase().includes(normalizedQuery) ||
        r.summary.toLowerCase().includes(normalizedQuery) ||
        r.category.toLowerCase().includes(normalizedQuery) ||
        r.author.toLowerCase().includes(normalizedQuery)
      );
    });
    if (sortBy === 'title-asc') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'category') {
      return [...list].sort((a, b) => a.category.localeCompare(b.category));
    }
    return list;
  }, [savedResources, normalizedQuery, sortBy]);

  const filteredLessons = useMemo(() => {
    const list = savedLessons.filter((l) => {
      if (!normalizedQuery) return true;
      return (
        l.title.toLowerCase().includes(normalizedQuery) ||
        l.overview.toLowerCase().includes(normalizedQuery) ||
        l.studyCategory.toLowerCase().includes(normalizedQuery) ||
        l.scripturePassage.toLowerCase().includes(normalizedQuery)
      );
    });
    if (sortBy === 'title-asc') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'category') {
      return [...list].sort((a, b) =>
        a.studyCategory.localeCompare(b.studyCategory)
      );
    }
    return list;
  }, [savedLessons, normalizedQuery, sortBy]);

  const filteredVerses = useMemo(() => {
    const list = bookmarkedVerses.filter((bm) => {
      if (!normalizedQuery) return true;
      return (
        bm.reference.toLowerCase().includes(normalizedQuery) ||
        bm.text.toLowerCase().includes(normalizedQuery)
      );
    });
    if (sortBy === 'title-asc' || sortBy === 'category') {
      return [...list].sort((a, b) => a.reference.localeCompare(b.reference));
    }
    return list;
  }, [bookmarkedVerses, normalizedQuery, sortBy]);

  const filteredPosts = useMemo(() => {
    const list = savedPosts.filter((p) => {
      if (!normalizedQuery) return true;
      return (
        (p.title && p.title.toLowerCase().includes(normalizedQuery)) ||
        p.body.toLowerCase().includes(normalizedQuery) ||
        p.authorName.toLowerCase().includes(normalizedQuery) ||
        p.category.toLowerCase().includes(normalizedQuery)
      );
    });
    if (sortBy === 'title-asc') {
      return [...list].sort((a, b) =>
        (a.title || a.body).localeCompare(b.title || b.body)
      );
    }
    if (sortBy === 'category') {
      return [...list].sort((a, b) => a.category.localeCompare(b.category));
    }
    return list;
  }, [savedPosts, normalizedQuery, sortBy]);

  const recentPreviewItems = personalLibrary.readingHistory.slice(0, 3);

  const handleOpenRecentEntry = (entry: ReadingHistoryEntry) => {
    if (entry.kind === 'article') {
      const art = resources.find((r) => r.id === entry.targetId);
      if (art) onReadResource(art);
    } else if (entry.kind === 'lesson') {
      onOpenLesson(entry.targetId);
    } else if (entry.kind === 'chapter') {
      const [bookId, chStr] = entry.targetId.split(':');
      if (bookId && chStr) {
        onOpenPassage(bookId, Number(chStr));
      }
    } else if (entry.kind === 'discussion') {
      onNavigate('community');
    }
  };

  const renderCollectionAssigner = (itemKey: string) => {
    if (personalLibrary.collections.length === 0) return null;
    const assigned = getCollectionsLabel(personalLibrary.collections, itemKey);

    return (
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <label className="sr-only" htmlFor={`assign-${itemKey}`}>
          Add to personal collection
        </label>
        <select
          id={`assign-${itemKey}`}
          value=""
          onChange={(e) => {
            if (e.target.value) {
              onToggleCollectionItem(e.target.value, itemKey);
            }
          }}
          className="px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1B365D] font-medium cursor-pointer"
        >
          <option value="">
            {assigned.length > 0
              ? `In ${assigned.length} ${assigned.length === 1 ? 'collection' : 'collections'} ▾`
              : '+ Add to Collection'}
          </option>
          {personalLibrary.collections.map((col) => {
            const isMember = col.itemKeys.includes(itemKey);
            return (
              <option key={col.id} value={col.id}>
                {isMember ? `✓ ${col.name} (Remove)` : `+ ${col.name}`}
              </option>
            );
          })}
        </select>
      </div>
    );
  };

  const mainTabs: {
    id: LibraryWorkspaceTab;
    label: string;
    icon: typeof Bookmark;
    count?: number;
  }[] = [
    {
      id: 'saved',
      label: 'Saved Content',
      icon: Bookmark,
      count: totalSavedCount,
    },
    {
      id: 'collections',
      label: 'Personal Collections',
      icon: FolderOpen,
      count: personalLibrary.collections.length,
    },
    {
      id: 'notes',
      label: 'Personal Notes',
      icon: NotebookPen,
      count: personalLibrary.personalNotes.length,
    },
    {
      id: 'history',
      label: 'Reading History',
      icon: Clock,
      count: personalLibrary.readingHistory.length,
    },
    {
      id: 'recommendations',
      label: 'Progress & For You',
      icon: Sparkles,
    },
  ];

  const showArticles = savedFilter === 'all' || savedFilter === 'articles';
  const showStudies = savedFilter === 'all' || savedFilter === 'studies';
  const showVerses = savedFilter === 'all' || savedFilter === 'verses';
  const showPosts = savedFilter === 'all' || savedFilter === 'posts';

  const visibleCountInSavedTab =
    (showArticles ? filteredResources.length : 0) +
    (showStudies ? filteredLessons.length : 0) +
    (showVerses ? filteredVerses.length : 0) +
    (showPosts ? filteredPosts.length : 0);

  return (
    <div className="space-y-8">
      {/* Header & Summary Counts */}
      <header className="space-y-5 pb-6 border-b border-[#E5DFD3]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
              My Library &amp; Learning Management
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
              Your personal Christian study library
            </h1>
            <p className="text-sm sm:text-base text-[#57534E]">
              Organize saved articles, Bible studies, bookmarked verses, discussions, collections, reading history, and private notes in one place.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left shrink-0">
            <div className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B2F]">
                Saved Items
              </p>
              <p className="font-serif text-xl font-semibold text-[#1C1917] tabular-nums">
                {totalSavedCount}
              </p>
            </div>
            <div className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B2F]">
                Collections
              </p>
              <p className="font-serif text-xl font-semibold text-[#1C1917] tabular-nums">
                {personalLibrary.collections.length}
              </p>
            </div>
            <div className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B2F]">
                Private Notes
              </p>
              <p className="font-serif text-xl font-semibold text-[#1C1917] tabular-nums">
                {personalLibrary.personalNotes.length +
                  Object.keys(personalStudy.verseNotes).length}
              </p>
            </div>
            <div className="px-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B2F]">
                Studies Done
              </p>
              <p className="font-serif text-xl font-semibold text-[#1C1917] tabular-nums">
                {completedLessonIds.length}/{lessons.length}
              </p>
            </div>
          </div>
        </div>

        {/* Main Workspace Tabs */}
        <nav
          aria-label="My Library sections"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                    : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`text-xs tabular-nums ${
                      active ? 'text-[#D4A359]' : 'text-[#9A6B2F]'
                    }`}
                  >
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Recently Viewed Content Quick Bar (shown on Saved Content tab when history exists) */}
      {activeTab === 'saved' && recentPreviewItems.length > 0 && (
        <section
          aria-label="Recently Viewed Content"
          className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-[#1C1917] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
              <span>Recently Viewed Content</span>
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className="text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] underline cursor-pointer"
            >
              View full reading history →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {recentPreviewItems.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleOpenRecentEntry(entry)}
                className="text-left p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] transition-colors flex flex-col justify-between gap-2 cursor-pointer"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B2F]">
                    {entry.kind === 'article'
                      ? 'Article'
                      : entry.kind === 'lesson'
                        ? 'Bible Study'
                        : entry.kind === 'chapter'
                          ? 'Bible Chapter'
                          : 'Community Post'}{' '}
                    · {entry.viewedAtLabel}
                  </p>
                  <p className="font-serif text-sm font-semibold text-[#1C1917] truncate">
                    {entry.title}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#1B365D]">
                  Revisit →
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* TAB 1: SAVED CONTENT (ARTICLES, STUDIES, VERSES, POSTS) */}
      {activeTab === 'saved' && (
        <div className="space-y-6">
          {/* Category Filters + Search + Sort */}
          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All Saved (${totalSavedCount})` },
                  {
                    id: 'articles',
                    label: `Saved Articles (${savedResources.length})`,
                  },
                  {
                    id: 'studies',
                    label: `Saved Bible Studies (${savedLessons.length})`,
                  },
                  {
                    id: 'verses',
                    label: `Bookmarked Verses (${bookmarkedVerses.length})`,
                  },
                  {
                    id: 'posts',
                    label: `Saved Community Posts (${savedPosts.length})`,
                  },
                ] as { id: SavedCategoryFilter; label: string }[]
              ).map((cat) => {
                const active = savedFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSavedFilter(cat.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                        : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search saved articles, studies, verses, or posts..."
                  aria-label="Search My Library"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="library-sort-select"
                  className="text-xs font-medium text-[#57534E] whitespace-nowrap"
                >
                  Sort:
                </label>
                <select
                  id="library-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SavedSortOption)}
                  className="px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] cursor-pointer"
                >
                  <option value="recent">Recently Saved</option>
                  <option value="title-asc">Title (A–Z)</option>
                  <option value="category">Category</option>
                </select>
              </div>
            </div>
          </div>

          {/* Empty States */}
          {totalSavedCount === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-12 text-center space-y-5">
              <div className="w-12 h-12 rounded-full bg-[#F2EDE4] text-[#9A6B2F] flex items-center justify-center mx-auto">
                <Bookmark className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Your saved library is currently empty
                </h2>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Bookmark verses in Bible Study, save articles in Discover, or save helpful discussions in Community to collect them here.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('discover')}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                >
                  Explore Discover
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('bible-study')}
                  className="px-5 py-2.5 text-sm font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                >
                  Open Bible Study
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('community')}
                  className="px-5 py-2.5 text-sm font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                >
                  Browse Community
                </button>
              </div>
            </div>
          ) : visibleCountInSavedTab === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-8 text-center space-y-3">
              <p className="font-serif text-lg font-semibold text-[#1C1917]">
                No saved items match this filter or search
              </p>
              <p className="text-sm text-[#57534E]">
                Try clearing your search or exploring more resources across Truth &amp; Faith.
              </p>
            </div>
          ) : (
            <div className="space-y-10">
              {/* Saved Bible Studies */}
              {showStudies && filteredLessons.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                    Saved Bible Studies ({filteredLessons.length})
                  </h2>
                  <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
                    {filteredLessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                            <span className="font-semibold text-[#9A6B2F]">
                              {lesson.studyCategory}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{lesson.scripturePassage}</span>
                            {completedLessonIds.includes(lesson.id) && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[#1B365D]">
                                  Completed
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                            {lesson.title}
                          </h3>
                          <p className="text-sm text-[#57534E] line-clamp-2">
                            {lesson.overview}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          {renderCollectionAssigner(`lesson:${lesson.id}`)}
                          <button
                            type="button"
                            onClick={() => onToggleSaveLesson(lesson.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#57534E] border border-[#E5DFD3] rounded-lg hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenLesson(lesson.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                          >
                            <span>Open Study</span>
                            <ArrowRight
                              className="w-4 h-4"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Bookmarked Bible Verses */}
              {showVerses && filteredVerses.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                    Bookmarked Bible Verses ({filteredVerses.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredVerses.map((bm) => (
                      <article
                        key={bm.id}
                        className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#9A6B2F]">
                              {bm.reference}
                            </span>
                            <span className="text-[#57534E]">
                              {bm.createdAtLabel}
                            </span>
                          </div>
                          <p className="font-serif italic text-sm sm:text-base text-[#1C1917] leading-relaxed">
                            &ldquo;{bm.text}&rdquo;
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2">
                          {renderCollectionAssigner(`verse:${bm.verseKey}`)}
                          <div className="flex items-center gap-2 ml-auto">
                            <button
                              type="button"
                              onClick={() => onRemoveVerseBookmark(bm.verseKey)}
                              className="px-2.5 py-1.5 text-xs text-[#57534E] hover:text-red-700 border border-[#E5DFD3] rounded-lg hover:bg-red-50 cursor-pointer"
                            >
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onOpenPassage(bm.bookId, bm.chapter, bm.verse)
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                            >
                              <span>Read in Context</span>
                              <ArrowRight
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Saved Articles & Devotionals */}
              {showArticles && filteredResources.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                    Saved Articles &amp; Devotionals ({filteredResources.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredResources.map((item) => (
                      <div key={item.id} className="space-y-2 flex flex-col">
                        <div className="flex-1">
                          <ContentCard
                            resource={item}
                            isSaved={true}
                            onReadMore={onReadResource}
                            onToggleSave={onToggleSaveResource}
                          />
                        </div>
                        {personalLibrary.collections.length > 0 && (
                          <div className="px-1">
                            {renderCollectionAssigner(`article:${item.id}`)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Saved Community Posts */}
              {showPosts && filteredPosts.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                    Saved Community Posts ({filteredPosts.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredPosts.map((post) => (
                      <article
                        key={post.id}
                        className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#1B365D]">
                              {post.category} · {post.postType}
                            </span>
                            <span className="text-[#57534E]">
                              By {post.authorName}
                            </span>
                          </div>
                          {post.title && (
                            <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                              {post.title}
                            </h3>
                          )}
                          <p className="text-sm text-[#57534E] line-clamp-3">
                            {post.body}
                          </p>
                          {post.bibleVerseReference && (
                            <p className="text-xs font-semibold text-[#9A6B2F]">
                              Scripture: {post.bibleVerseReference}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2">
                          {renderCollectionAssigner(`post:${post.id}`)}
                          <div className="flex items-center gap-2 ml-auto">
                            <button
                              type="button"
                              onClick={() => onToggleSavePost(post.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#57534E] hover:text-red-700 border border-[#E5DFD3] rounded-lg hover:bg-red-50 cursor-pointer"
                            >
                              <BookmarkCheck
                                className="w-3.5 h-3.5 text-[#9A6B2F]"
                                aria-hidden="true"
                              />
                              <span>Remove</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate('community')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                            >
                              <span>Open Discussion</span>
                              <ArrowRight
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PERSONAL COLLECTIONS */}
      {activeTab === 'collections' && (
        <CollectionsView
          collections={personalLibrary.collections}
          savedResources={savedResources}
          savedLessons={savedLessons}
          bookmarkedVerses={bookmarkedVerses}
          savedPosts={savedPosts}
          onCreateCollection={onCreateCollection}
          onRenameCollection={onRenameCollection}
          onDeleteCollection={onDeleteCollection}
          onToggleCollectionItem={onToggleCollectionItem}
          onReadResource={onReadResource}
          onOpenLesson={onOpenLesson}
          onOpenPassage={(bookId, chapter, verse) =>
            onOpenPassage(bookId, chapter, verse)
          }
          onOpenCommunity={() => onNavigate('community')}
        />
      )}

      {/* TAB 3: PERSONAL NOTES */}
      {activeTab === 'notes' && (
        <PersonalNotesView
          ownerName={profile.name}
          notes={personalLibrary.personalNotes}
          resources={resources}
          lessons={lessons}
          onSaveNote={onSaveLibraryNote}
          onDeleteNote={onDeleteLibraryNote}
          onReadResource={onReadResource}
          onOpenLesson={onOpenLesson}
          onOpenPassage={(bookId, chapter, verse) =>
            onOpenPassage(bookId, chapter, verse)
          }
        />
      )}

      {/* TAB 4: READING HISTORY */}
      {activeTab === 'history' && (
        <HistoryAndProgressView
          mode="history"
          profile={profile}
          resources={resources}
          lessons={lessons}
          savedResourceIds={savedResourceIds}
          savedLessonIds={savedLessonIds}
          completedLessonIds={completedLessonIds}
          personalStudy={personalStudy}
          personalLibrary={personalLibrary}
          onToggleSaveResource={onToggleSaveResource}
          onToggleSaveLesson={onToggleSaveLesson}
          onReadResource={onReadResource}
          onOpenLesson={onOpenLesson}
          onOpenPassage={onOpenPassage}
          onOpenCommunity={() => onNavigate('community')}
          onClearHistory={onClearHistory}
        />
      )}

      {/* TAB 5: PROGRESS & PERSONALIZED RECOMMENDATIONS */}
      {activeTab === 'recommendations' && (
        <HistoryAndProgressView
          mode="recommendations"
          profile={profile}
          resources={resources}
          lessons={lessons}
          savedResourceIds={savedResourceIds}
          savedLessonIds={savedLessonIds}
          completedLessonIds={completedLessonIds}
          personalStudy={personalStudy}
          personalLibrary={personalLibrary}
          onToggleSaveResource={onToggleSaveResource}
          onToggleSaveLesson={onToggleSaveLesson}
          onReadResource={onReadResource}
          onOpenLesson={onOpenLesson}
          onOpenPassage={onOpenPassage}
          onOpenCommunity={() => onNavigate('community')}
          onClearHistory={onClearHistory}
        />
      )}
    </div>
  );
}
