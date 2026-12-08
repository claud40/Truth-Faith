import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Clock,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BibleStudyLesson,
  LearningResource,
  PersonalLibraryState,
  PersonalStudyState,
  ReadingHistoryEntry,
  ReadingHistoryKind,
  UserProfile,
} from '../../types/platform';

interface HistoryAndProgressViewProps {
  mode: 'history' | 'recommendations';
  profile: UserProfile;
  resources: LearningResource[];
  lessons: BibleStudyLesson[];
  savedResourceIds: string[];
  savedLessonIds: string[];
  completedLessonIds: string[];
  personalStudy: PersonalStudyState;
  personalLibrary: PersonalLibraryState;
  onToggleSaveResource: (id: string) => void;
  onToggleSaveLesson: (id: string) => void;
  onReadResource: (resource: LearningResource) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
  onOpenCommunity: () => void;
  onClearHistory: () => void;
}

const KIND_LABELS: Record<ReadingHistoryKind, string> = {
  article: 'Article',
  lesson: 'Bible Study',
  chapter: 'Bible Chapter',
  discussion: 'Community Post',
};

export function HistoryAndProgressView({
  mode,
  profile,
  resources,
  lessons,
  savedResourceIds,
  savedLessonIds,
  completedLessonIds,
  personalStudy,
  personalLibrary,
  onToggleSaveResource,
  onToggleSaveLesson,
  onReadResource,
  onOpenLesson,
  onOpenPassage,
  onOpenCommunity,
  onClearHistory,
}: HistoryAndProgressViewProps) {
  const [historyFilter, setHistoryFilter] = useState<'all' | ReadingHistoryKind>(
    'all'
  );
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'all') return personalLibrary.readingHistory;
    return personalLibrary.readingHistory.filter(
      (entry) => entry.kind === historyFilter
    );
  }, [personalLibrary.readingHistory, historyFilter]);

  const handleOpenHistoryEntry = (entry: ReadingHistoryEntry) => {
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
      onOpenCommunity();
    }
  };

  // Personalized recommendations derived strictly from real user state
  const recommendedArticles = useMemo(() => {
    const readIds = new Set(personalLibrary.readArticleIds);
    const savedArts = resources.filter((r) => savedResourceIds.includes(r.id));
    const preferredCategories = new Set(savedArts.map((a) => a.category));
    const preferredTags = new Set(savedArts.flatMap((a) => a.tags));

    return resources
      .filter((art) => !readIds.has(art.id))
      .map((art) => {
        let score = 0;
        let reason = 'Recommended from the Truth & Faith published library';

        if (preferredCategories.has(art.category)) {
          score += 3;
          reason = `Because you saved reading in ${art.category}`;
        } else if (
          profile.interests.some((interest) =>
            art.category.toLowerCase().includes(interest.split(' ')[0].toLowerCase())
          )
        ) {
          score += 2;
          reason = 'Matches your selected study interests';
        } else if (art.tags.some((t) => preferredTags.has(t))) {
          score += 2;
          reason = 'Related to topics in your saved content';
        } else if (completedLessonIds.length > 0 && art.featured) {
          score += 1;
          reason = 'Suggested next reading after your Bible study progress';
        }

        return { art, score, reason };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [
    resources,
    personalLibrary.readArticleIds,
    savedResourceIds,
    profile.interests,
    completedLessonIds.length,
  ]);

  const recommendedStudies = useMemo(() => {
    return lessons
      .filter((l) => !completedLessonIds.includes(l.id))
      .map((lesson) => {
        let reason = 'Structured Bible study ready to explore';
        let score = 0;

        if (personalStudy.inProgressLessonIds.includes(lesson.id)) {
          score += 4;
          reason = 'Continue this study you already opened';
        } else if (
          profile.interests.some((i) =>
            lesson.topic.toLowerCase().includes(i.split(' ')[0].toLowerCase())
          )
        ) {
          score += 2;
          reason = `Matches your interest in ${lesson.topic}`;
        } else if (personalStudy.bookmarks.length > 0) {
          score += 1;
          reason = 'Pairs well with your bookmarked Scripture reading';
        }

        return { lesson, score, reason };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [
    lessons,
    completedLessonIds,
    personalStudy.inProgressLessonIds,
    personalStudy.bookmarks.length,
    profile.interests,
  ]);

  if (mode === 'history') {
    const latestEntry = personalLibrary.readingHistory[0];

    return (
      <div className="space-y-6">
        {/* Continue Last Opened Resource */}
        {latestEntry && (
          <section className="bg-[#1B365D] text-[#FAF8F4] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D4A359]">
                Continue Where You Left Off · {KIND_LABELS[latestEntry.kind]}
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold">
                {latestEntry.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#FAF8F4]/80">
                {latestEntry.subtitle} · Viewed {latestEntry.viewedAtLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenHistoryEntry(latestEntry)}
              className="px-4 py-2.5 text-sm font-semibold bg-[#D4A359] text-[#122643] rounded-lg hover:bg-[#e0b26c] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue Reading
            </button>
          </section>
        )}

        {/* Filter & Clear Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All Activity' },
                { id: 'article', label: 'Articles' },
                { id: 'lesson', label: 'Bible Studies' },
                { id: 'chapter', label: 'Bible Chapters' },
                { id: 'discussion', label: 'Discussions' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHistoryFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  historyFilter === tab.id
                    ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                    : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {personalLibrary.readingHistory.length > 0 && (
            <div>
              {confirmClearHistory ? (
                <div className="inline-flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setConfirmClearHistory(false);
                    }}
                    className="px-3 py-1.5 font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg cursor-pointer"
                  >
                    Confirm Clear History
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(false)}
                    className="px-2 py-1.5 text-[#57534E] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5DFD3] text-[#57534E] hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear History</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* History Timeline */}
        {filteredHistory.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-10 text-center space-y-2">
            <Clock
              className="w-7 h-7 text-[#9A6B2F] mx-auto"
              aria-hidden="true"
            />
            <p className="font-serif text-xl font-semibold text-[#1C1917]">
              No reading history recorded yet
            </p>
            <p className="text-sm text-[#57534E] max-w-md mx-auto">
              As you read articles, explore Bible chapters, open Bible studies, or inspect community discussions, your recent history will appear here for easy revisiting.
            </p>
          </div>
        ) : (
          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
            {filteredHistory.map((entry) => (
              <div
                key={entry.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-[#9A6B2F]">
                    {KIND_LABELS[entry.kind]} · {entry.viewedAtLabel}
                  </p>
                  <p className="font-serif text-base font-semibold text-[#1C1917] truncate">
                    {entry.title}
                  </p>
                  <p className="text-xs text-[#57534E] truncate">
                    {entry.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenHistoryEntry(entry)}
                  className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#F2EDE4] text-[#1B365D] rounded-lg hover:bg-[#E5DFD3] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Revisit</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // mode === 'recommendations'
  return (
    <div className="space-y-8">
      {/* Real Reading Progress Overview */}
      <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
            Your Genuine Reading &amp; Study Progress
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E]">
            Tracked directly from your completed studies, articles read, and saved resources—no fabricated percentages.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
              Studies Completed
            </p>
            <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
              {completedLessonIds.length} / {lessons.length}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
              Studies In Progress
            </p>
            <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
              {
                personalStudy.inProgressLessonIds.filter(
                  (id) => !completedLessonIds.includes(id)
                ).length
              }
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
              Articles Read
            </p>
            <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
              {personalLibrary.readArticleIds.length}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
              Recent Resources
            </p>
            <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
              {personalLibrary.readingHistory.length}
            </p>
          </div>
        </div>
      </section>

      {/* Recommended Articles */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
            Recommended Articles for You
          </h2>
        </div>

        {recommendedArticles.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 text-sm text-[#57534E]">
            You have read all currently published articles in your library!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {recommendedArticles.map(({ art, reason }) => {
              const isSaved = savedResourceIds.includes(art.id);
              return (
                <article
                  key={art.id}
                  className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#9A6B2F]">
                      {reason}
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                      {art.title}
                    </h3>
                    <p className="text-xs text-[#57534E]">
                      {art.category} · {art.readTime} · {art.author}
                    </p>
                    <p className="text-sm text-[#57534E] line-clamp-2">
                      {art.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E5DFD3] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleSaveResource(art.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] cursor-pointer"
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck
                            className="w-4 h-4 text-[#9A6B2F]"
                            aria-hidden="true"
                          />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4" aria-hidden="true" />
                          <span>Save</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onReadResource(art)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recommended Bible Studies */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
          Recommended Bible Studies
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {recommendedStudies.map(({ lesson, reason }) => {
            const isSaved = savedLessonIds.includes(lesson.id);
            return (
              <article
                key={lesson.id}
                className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#9A6B2F]">
                    {reason}
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-[#57534E]">
                    {lesson.studyCategory} · {lesson.scripturePassage} ·{' '}
                    {lesson.duration}
                  </p>
                  <p className="text-sm text-[#57534E] line-clamp-2">
                    {lesson.overview}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5DFD3] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleSaveLesson(lesson.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] cursor-pointer"
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck
                          className="w-4 h-4 text-[#9A6B2F]"
                          aria-hidden="true"
                        />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4" aria-hidden="true" />
                        <span>Save</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson.id)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                  >
                    <span>Open Study</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
