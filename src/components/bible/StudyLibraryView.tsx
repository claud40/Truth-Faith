import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Circle,
  Maximize2,
  Minimize2,
  Type,
} from 'lucide-react';
import { EditorialImage } from '../EditorialImage';
import {
  BibleStudyLesson,
  ReaderTextSize,
  StudyMaterialCategory,
} from '../../types/platform';

interface StudyLibraryViewProps {
  lessons: BibleStudyLesson[];
  activeLessonId: string;
  savedLessonIds: string[];
  completedLessonIds: string[];
  inProgressLessonIds: string[];
  lessonNotes: Record<string, string>;
  readerTextSize: ReaderTextSize;
  onSelectLesson: (lessonId: string) => void;
  onToggleSaveLesson: (lessonId: string) => void;
  onToggleCompleteLesson: (lessonId: string) => void;
  onUpdateLessonNote: (lessonId: string, note: string) => void;
  onChangeTextSize: (size: ReaderTextSize) => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
}

const STUDY_CATEGORIES: ('All Studies' | StudyMaterialCategory)[] = [
  'All Studies',
  'Individual Bible Lessons',
  'Topical Bible Studies',
  'Chapter-by-Chapter Studies',
  'Character Studies',
  'Prophecy Studies',
  'Biblical History',
  'Doctrinal Studies',
  'Practical Christian Living Studies',
];

const STUDY_TEXT_SIZE_CLASS: Record<ReaderTextSize, string> = {
  sm: 'text-sm leading-relaxed',
  md: 'text-sm sm:text-base leading-relaxed',
  lg: 'text-base sm:text-lg leading-loose',
  xl: 'text-lg sm:text-xl leading-loose',
};

export function StudyLibraryView({
  lessons,
  activeLessonId,
  savedLessonIds,
  completedLessonIds,
  inProgressLessonIds,
  lessonNotes,
  readerTextSize,
  onSelectLesson,
  onToggleSaveLesson,
  onToggleCompleteLesson,
  onUpdateLessonNote,
  onChangeTextSize,
  onOpenPassage,
}: StudyLibraryViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'All Studies' | StudyMaterialCategory
  >('All Studies');
  const [noteSavedNotice, setNoteSavedNotice] = useState(false);
  const [distractionFree, setDistractionFree] = useState(false);

  const filteredLessons = useMemo(() => {
    if (selectedCategory === 'All Studies') return lessons;
    return lessons.filter((l) => l.studyCategory === selectedCategory);
  }, [lessons, selectedCategory]);

  const activeLesson =
    lessons.find((l) => l.id === activeLessonId) ??
    filteredLessons[0] ??
    lessons[0];

  const isSaved = savedLessonIds.includes(activeLesson.id);
  const isCompleted = completedLessonIds.includes(activeLesson.id);
  const isInProgress =
    !isCompleted && inProgressLessonIds.includes(activeLesson.id);
  const currentNote = lessonNotes[activeLesson.id] || '';

  useEffect(() => {
    if (!distractionFree) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDistractionFree(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [distractionFree]);

  const handleSaveNoteClick = () => {
    setNoteSavedNotice(true);
    window.setTimeout(() => setNoteSavedNotice(false), 2000);
  };

  const renderLessonArticle = (isZenMode: boolean) => (
    <article
      className={
        isZenMode
          ? 'max-w-3xl mx-auto px-4 sm:px-8 py-8'
          : 'bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl overflow-hidden'
      }
    >
      <div
        className={
          isZenMode
            ? 'bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl overflow-hidden'
            : ''
        }
      >
        {!isZenMode && activeLesson.imageSrc && (
          <div className="bg-[#F2EDE4]">
            <EditorialImage
              src={activeLesson.imageSrc}
              alt={activeLesson.imageAlt || activeLesson.title}
              fallbackTitle={activeLesson.title}
              className="w-full max-h-[260px] object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-7">
          {/* Study Header */}
          <header className="space-y-3 pb-6 border-b border-[#E5DFD3]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                <span className="font-semibold text-[#9A6B2F]">
                  {activeLesson.studyCategory}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeLesson.seriesTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLesson.lessonNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLesson.duration}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Adjust study text size"
                  className="inline-flex items-center gap-1 bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg p-1"
                >
                  <Type
                    className="w-3.5 h-3.5 text-[#57534E] ml-1.5 mr-0.5"
                    aria-hidden="true"
                  />
                  {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onChangeTextSize(sz)}
                      aria-pressed={readerTextSize === sz}
                      className={`px-2 py-0.5 text-xs font-semibold rounded cursor-pointer ${
                        readerTextSize === sz
                          ? 'bg-[#1B365D] text-[#FAF8F4]'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {sz.toUpperCase()}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setDistractionFree((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FAF8F4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                >
                  {isZenMode ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Exit Focus View</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Distraction-Free</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight">
              {activeLesson.title}
            </h2>

            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              {activeLesson.overview}
            </p>

            {/* Study Action Controls */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleCompleteLesson(activeLesson.id)}
                aria-pressed={isCompleted}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isCompleted
                    ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                    : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#1C1917] hover:bg-[#F2EDE4]'
                }`}
              >
                {isCompleted ? (
                  <>
                    <CheckCircle2
                      className="w-4 h-4 text-[#D4A359]"
                      aria-hidden="true"
                    />
                    <span>Completed</span>
                  </>
                ) : (
                  <>
                    <Circle
                      className="w-4 h-4 text-[#57534E]"
                      aria-hidden="true"
                    />
                    <span>
                      {isInProgress
                        ? 'In Progress · Mark Completed'
                        : 'Mark Completed'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleSaveLesson(activeLesson.id)}
                aria-pressed={isSaved}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[#F2EDE4] border-[#9A6B2F]/50 text-[#1B365D]'
                    : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck
                      className="w-4 h-4 text-[#9A6B2F]"
                      aria-hidden="true"
                    />
                    <span>Saved Study</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" aria-hidden="true" />
                    <span>Save Study</span>
                  </>
                )}
              </button>
            </div>
          </header>

          {/* 1. Introduction */}
          <section className="space-y-2">
            <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
              Introduction
            </h3>
            <p
              className={`text-[#57534E] ${STUDY_TEXT_SIZE_CLASS[readerTextSize]}`}
            >
              {activeLesson.introduction}
            </p>
          </section>

          {/* 2. Verified Key Scripture Quotation */}
          <section className="bg-[#F2EDE4]/70 border border-[#E5DFD3] rounded-xl p-5 sm:p-6 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
              Verified Scripture Quotation · {activeLesson.scripturePassage}
            </p>
            <blockquote className="font-serif italic text-lg sm:text-xl text-[#1B365D] leading-relaxed">
              &ldquo;{activeLesson.keyVerseText}&rdquo;
            </blockquote>
          </section>

          {/* 3. Main Teaching (Explanatory Commentary clearly labeled) */}
          <section className="space-y-5">
            <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1B365D]">
                Main Teaching · Explanatory Commentary
              </p>
              <p
                className={`text-[#1C1917]/90 ${STUDY_TEXT_SIZE_CLASS[readerTextSize]}`}
              >
                {activeLesson.mainTeaching}
              </p>
              <p className="text-xs text-[#57534E] pt-1">
                Note: Explanatory commentary offers structured guidance alongside direct Scripture quotations while welcoming respectful consideration across Christian traditions.
              </p>
            </div>

            <div className="space-y-5">
              {activeLesson.studySections.map((section) => (
                <div key={section.heading} className="space-y-1.5">
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                    {section.heading}
                  </h3>
                  <p
                    className={`text-[#57534E] ${STUDY_TEXT_SIZE_CLASS[readerTextSize]}`}
                  >
                    {section.content}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Relevant Bible References */}
          <section className="pt-6 border-t border-[#E5DFD3] space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#1C1917] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
              <span>Relevant Bible References</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeLesson.relevantReferences.map((ref) => (
                <div
                  key={ref.reference}
                  className="p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#1B365D]">
                      {ref.reference}
                    </p>
                    <p className="text-xs text-[#57534E]">{ref.note}</p>
                  </div>
                  {ref.bookId && ref.chapter && (
                    <button
                      type="button"
                      onClick={() => {
                        setDistractionFree(false);
                        onOpenPassage(ref.bookId!, ref.chapter!, ref.verse);
                      }}
                      className="self-start inline-flex items-center gap-1 text-xs font-semibold text-[#9A6B2F] hover:text-[#1B365D] cursor-pointer"
                    >
                      <span>Read in Bible Reader</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 5. Discussion Questions */}
          <section className="pt-6 border-t border-[#E5DFD3] space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
              Discussion &amp; Reflection Questions
            </h3>
            <ol className="space-y-2.5 text-sm sm:text-base text-[#57534E] leading-relaxed">
              {activeLesson.discussionQuestions.map((question, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="font-serif font-semibold text-[#9A6B2F] tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{question}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* 6. Additional Reading & Conclusion */}
          <div className="pt-6 border-t border-[#E5DFD3] grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="space-y-2.5">
              <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                Additional Reading
              </h3>
              <ul className="space-y-1.5 text-sm text-[#57534E]">
                {activeLesson.additionalReading.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                Conclusion
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                {activeLesson.conclusion}
              </p>
            </section>
          </div>

          {/* 7. Private Personal Study Notes */}
          <section className="pt-6 border-t border-[#E5DFD3] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`study-note-${activeLesson.id}-${isZenMode ? 'zen' : 'std'}`}
                className="font-serif text-lg font-semibold text-[#1C1917]"
              >
                Personal Study Notes (Private to Your Account)
              </label>
              {noteSavedNotice && (
                <span className="text-xs font-medium text-[#1B365D]">
                  Notes saved privately
                </span>
              )}
            </div>
            <textarea
              id={`study-note-${activeLesson.id}-${isZenMode ? 'zen' : 'std'}`}
              rows={4}
              value={currentNote}
              onChange={(e) =>
                onUpdateLessonNote(activeLesson.id, e.target.value)
              }
              placeholder="Write observations, prayers, or takeaways from this study..."
              className="w-full px-4 py-3 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] placeholder:text-[#57534E]/65 focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveNoteClick}
                className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
              >
                Save Private Notes
              </button>
            </div>
          </section>
        </div>
      </div>
    </article>
  );

  return (
    <div className="space-y-6">
      {/* Study Category Filter Bar (8 categories) */}
      <div className="flex flex-wrap gap-2">
        {STUDY_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSelectedCategory(category);
                const firstInCat =
                  category === 'All Studies'
                    ? lessons[0]
                    : lessons.find((l) => l.studyCategory === category);
                if (firstInCat) {
                  onSelectLesson(firstInCat.id);
                }
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                  : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Two-Column Curriculum Selector & Full Study View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside
          aria-label="Structured Bible Study Lessons"
          className="lg:col-span-4 space-y-3"
        >
          <div className="flex items-center justify-between text-xs text-[#57534E] px-1">
            <span className="font-semibold text-[#1C1917]">
              Study Materials ({filteredLessons.length})
            </span>
            <span className="tabular-nums">
              {completedLessonIds.length} of {lessons.length} completed
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredLessons.map((lesson) => {
              const selected = lesson.id === activeLesson.id;
              const completed = completedLessonIds.includes(lesson.id);
              const inProgress =
                !completed && inProgressLessonIds.includes(lesson.id);

              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onSelectLesson(lesson.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] ${
                    selected
                      ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                      : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#1C1917] hover:border-[#9A6B2F]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span
                      className={`font-semibold ${
                        selected ? 'text-[#D4A359]' : 'text-[#9A6B2F]'
                      }`}
                    >
                      {lesson.studyCategory}
                    </span>
                    {completed ? (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          selected ? 'text-[#D4A359]' : 'text-[#1B365D]'
                        }`}
                        aria-label="Completed"
                      />
                    ) : inProgress ? (
                      <span
                        className={`text-[11px] font-semibold ${
                          selected ? 'text-[#FAF8F4]/80' : 'text-[#9A6B2F]'
                        }`}
                      >
                        In Progress
                      </span>
                    ) : null}
                  </div>
                  <h3 className="font-serif text-base font-semibold leading-snug">
                    {lesson.title}
                  </h3>
                  <p
                    className={`text-xs mt-1 ${
                      selected ? 'text-[#FAF8F4]/75' : 'text-[#57534E]'
                    }`}
                  >
                    {lesson.scripturePassage} · {lesson.duration}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="lg:col-span-8">{renderLessonArticle(false)}</div>
      </div>

      {/* Distraction-Free Study Mode */}
      {distractionFree && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Distraction-free study reading mode"
          className="fixed inset-0 z-50 bg-[#FAF8F4] overflow-y-auto"
        >
          <div className="sticky top-0 z-10 bg-[#FAF8F4]/95 backdrop-blur-xs border-b border-[#E5DFD3] px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setDistractionFree(false)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Study Library</span>
            </button>
            <span className="text-xs text-[#57534E] hidden sm:inline">
              {activeLesson.studyCategory} · {activeLesson.scripturePassage}
            </span>
          </div>
          {renderLessonArticle(true)}
        </div>
      )}
    </div>
  );
}
