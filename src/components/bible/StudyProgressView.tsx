import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Highlighter,
  Lock,
  NotebookPen,
  Trash2,
} from 'lucide-react';
import { BIBLE_BOOKS } from '../../data/bibleScriptureData';
import {
  BibleStudyLesson,
  HighlightColor,
  PersonalStudyState,
} from '../../types/platform';

interface StudyProgressViewProps {
  ownerName: string;
  lessons: BibleStudyLesson[];
  savedLessonIds: string[];
  completedLessonIds: string[];
  lessonNotes: Record<string, string>;
  personalStudy: PersonalStudyState;
  onOpenLesson: (lessonId: string) => void;
  onOpenPassage: (bookId: string, chapter: number, verse: number) => void;
  onRemoveBookmark: (verseKey: string) => void;
  onClearHighlight: (verseKey: string) => void;
}

function parseVerseKey(key: string): {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  reference: string;
  text: string;
} | null {
  const [bookId, chStr, vStr] = key.split(':');
  const chapterNum = Number(chStr);
  const verseNum = Number(vStr);
  const book = BIBLE_BOOKS.find((b) => b.id === bookId);
  const chapter = book?.chapters.find((c) => c.chapter === chapterNum);
  const verse = chapter?.verses.find((v) => v.verse === verseNum);
  if (!book || !chapter || !verse) return null;

  return {
    bookId: book.id,
    bookName: book.name,
    chapter: chapter.chapter,
    verse: verse.verse,
    reference: `${book.name} ${chapter.chapter}:${verse.verse}`,
    text: verse.text,
  };
}

const HIGHLIGHT_LABELS: Record<HighlightColor, string> = {
  gold: 'Amber Gold',
  blue: 'Sanctuary Blue',
  sage: 'Olive Sage',
};

export function StudyProgressView({
  ownerName,
  lessons,
  savedLessonIds,
  completedLessonIds,
  lessonNotes,
  personalStudy,
  onOpenLesson,
  onOpenPassage,
  onRemoveBookmark,
  onClearHighlight,
}: StudyProgressViewProps) {
  const completedLessons = lessons.filter((l) =>
    completedLessonIds.includes(l.id)
  );
  const inProgressLessons = lessons.filter(
    (l) =>
      !completedLessonIds.includes(l.id) &&
      personalStudy.inProgressLessonIds.includes(l.id)
  );
  const savedLessons = lessons.filter((l) => savedLessonIds.includes(l.id));
  const recentlyViewedLessons = personalStudy.recentlyViewedLessonIds
    .map((id) => lessons.find((l) => l.id === id))
    .filter((item): item is BibleStudyLesson => Boolean(item));

  const highlightEntries = Object.entries(personalStudy.highlights)
    .map(([verseKey, color]) => ({
      verseKey,
      color,
      details: parseVerseKey(verseKey),
    }))
    .filter((entry) => Boolean(entry.details));

  const verseNoteEntries = Object.entries(personalStudy.verseNotes)
    .filter(([, text]) => text.trim().length > 0)
    .map(([verseKey, text]) => ({
      verseKey,
      text,
      details: parseVerseKey(verseKey),
    }))
    .filter((entry) => Boolean(entry.details));

  const lessonNoteEntries = Object.entries(lessonNotes)
    .filter(([, text]) => text.trim().length > 0)
    .map(([lessonId, text]) => ({
      lessonId,
      text,
      lesson: lessons.find((l) => l.id === lessonId),
    }))
    .filter((entry) => Boolean(entry.lesson));

  return (
    <div className="space-y-8">
      {/* Privacy & Genuine Activity Notice */}
      <div className="bg-[#F2EDE4]/70 border border-[#E5DFD3] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Lock
            className="w-4 h-4 text-[#1B365D] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm text-[#57534E]">
            Personal bookmarks, verse highlights, and study notes belong strictly to{' '}
            <strong className="text-[#1C1917]">{ownerName}</strong>. Progress metrics reflect your actual reading and lesson activity only.
          </p>
        </div>
      </div>

      {/* Real Activity Overview Strip */}
      <section
        aria-label="Study progress summary"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
      >
        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
            Completed
          </p>
          <p className="font-serif text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
            {completedLessons.length}
          </p>
          <p className="text-xs text-[#57534E] mt-0.5">
            of {lessons.length} studies
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
            In Progress
          </p>
          <p className="font-serif text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
            {inProgressLessons.length}
          </p>
          <p className="text-xs text-[#57534E] mt-0.5">Opened studies</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
            Saved Studies
          </p>
          <p className="font-serif text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
            {savedLessons.length}
          </p>
          <p className="text-xs text-[#57534E] mt-0.5">In your library</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
            Bookmarks
          </p>
          <p className="font-serif text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
            {personalStudy.bookmarks.length}
          </p>
          <p className="text-xs text-[#57534E] mt-0.5">Saved verses</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
            Highlights
          </p>
          <p className="font-serif text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
            {highlightEntries.length}
          </p>
          <p className="text-xs text-[#57534E] mt-0.5">Marked verses</p>
        </div>
      </section>

      {/* Two-column Progress & Studies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* In Progress & Recently Viewed */}
        <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E5DFD3]">
            <Clock className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Continue &amp; Recently Viewed Studies
            </h2>
          </div>

          {inProgressLessons.length === 0 && recentlyViewedLessons.length === 0 ? (
            <p className="text-sm text-[#57534E]">
              Open any study in the Study Library to begin tracking lessons in progress and recently viewed guides.
            </p>
          ) : (
            <div className="space-y-4">
              {inProgressLessons.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1B365D]">
                    Studies in Progress
                  </p>
                  {inProgressLessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="w-full text-left p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-sm font-semibold text-[#1C1917] truncate">
                          {lesson.title}
                        </p>
                        <p className="text-xs text-[#57534E]">
                          {lesson.studyCategory} · {lesson.scripturePassage}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#1B365D] shrink-0">
                        Continue →
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {recentlyViewedLessons.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                    Recently Viewed
                  </p>
                  {recentlyViewedLessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="w-full text-left p-3 rounded-lg bg-[#FFFFFF] border border-[#E5DFD3] hover:bg-[#FAF8F4] flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-medium text-[#1C1917] truncate">
                        {lesson.title}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#57534E] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Completed & Saved Studies */}
        <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E5DFD3]">
            <CheckCircle2
              className="w-4 h-4 text-[#1B365D]"
              aria-hidden="true"
            />
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Completed &amp; Saved Studies
            </h2>
          </div>

          {completedLessons.length === 0 && savedLessons.length === 0 ? (
            <p className="text-sm text-[#57534E]">
              Studies you save or mark completed will appear here automatically.
            </p>
          ) : (
            <div className="space-y-4">
              {completedLessons.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1B365D]">
                    Completed Studies ({completedLessons.length})
                  </p>
                  {completedLessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="w-full text-left p-3 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-medium text-[#1C1917]">
                        {lesson.title}
                      </span>
                      <span className="text-xs font-semibold text-[#9A6B2F]">
                        Review
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {savedLessons.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                    Saved Studies ({savedLessons.length})
                  </p>
                  {savedLessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="w-full text-left p-3 rounded-lg bg-[#FFFFFF] border border-[#E5DFD3] hover:bg-[#FAF8F4] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-medium text-[#1C1917]">
                        {lesson.title}
                      </span>
                      <span className="text-xs font-semibold text-[#1B365D]">
                        Open
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Bookmarked Verses & Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E5DFD3]">
            <Bookmark className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Bookmarked Passages
            </h2>
          </div>

          {personalStudy.bookmarks.length === 0 ? (
            <p className="text-sm text-[#57534E]">
              Click Bookmark next to any verse in the Bible Reader to save passages here.
            </p>
          ) : (
            <div className="space-y-3">
              {personalStudy.bookmarks.map((bm) => (
                <div
                  key={bm.verseKey}
                  className="p-4 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenPassage(bm.bookId, bm.chapter, bm.verse)
                      }
                      className="text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] underline cursor-pointer"
                    >
                      {bm.reference}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(bm.verseKey)}
                      aria-label={`Remove bookmark for ${bm.reference}`}
                      className="p-1 text-[#57534E] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="font-serif text-sm text-[#1C1917] leading-relaxed">
                    &ldquo;{bm.text}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E5DFD3]">
            <Highlighter
              className="w-4 h-4 text-[#9A6B2F]"
              aria-hidden="true"
            />
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Highlighted Verses
            </h2>
          </div>

          {highlightEntries.length === 0 ? (
            <p className="text-sm text-[#57534E]">
              Use the color swatches beside any verse in the Bible Reader to highlight meaningful passages.
            </p>
          ) : (
            <div className="space-y-3">
              {highlightEntries.map(({ verseKey, color, details }) => {
                if (!details) return null;
                return (
                  <div
                    key={verseKey}
                    className="p-4 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenPassage(
                            details.bookId,
                            details.chapter,
                            details.verse
                          )
                        }
                        className="text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] underline cursor-pointer"
                      >
                        {details.reference} · {HIGHLIGHT_LABELS[color]}
                      </button>
                      <button
                        type="button"
                        onClick={() => onClearHighlight(verseKey)}
                        className="text-xs text-[#57534E] hover:text-red-700 cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                    <p className="font-serif text-sm text-[#1C1917] leading-relaxed">
                      &ldquo;{details.text}&rdquo;
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Private Notes */}
      <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5DFD3]">
          <div className="flex items-center gap-2">
            <NotebookPen
              className="w-4 h-4 text-[#9A6B2F]"
              aria-hidden="true"
            />
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              Private Study &amp; Reading Notes
            </h2>
          </div>
          <span className="text-xs text-[#57534E]">Private to {ownerName}</span>
        </div>

        {verseNoteEntries.length === 0 && lessonNoteEntries.length === 0 ? (
          <p className="text-sm text-[#57534E]">
            No personal verse notes or lesson reflections recorded yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {verseNoteEntries.map(({ verseKey, text, details }) => {
              if (!details) return null;
              return (
                <div
                  key={verseKey}
                  className="p-4 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] space-y-1.5"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPassage(
                        details.bookId,
                        details.chapter,
                        details.verse
                      )
                    }
                    className="text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] underline cursor-pointer"
                  >
                    Verse Note · {details.reference}
                  </button>
                  <p className="text-sm text-[#1C1917] whitespace-pre-line">
                    {text}
                  </p>
                </div>
              );
            })}

            {lessonNoteEntries.map(({ lessonId, text, lesson }) => {
              if (!lesson) return null;
              return (
                <div
                  key={lessonId}
                  className="p-4 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] space-y-1.5"
                >
                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson.id)}
                    className="text-xs font-semibold text-[#9A6B2F] hover:text-[#1B365D] underline cursor-pointer"
                  >
                    Study Note · {lesson.title}
                  </button>
                  <p className="text-sm text-[#1C1917] whitespace-pre-line">
                    {text}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
