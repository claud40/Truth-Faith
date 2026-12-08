import { ArrowRight, BookOpen, Compass } from 'lucide-react';
import { BIBLE_BOOKS, TOPICAL_STUDIES } from '../../data/bibleScriptureData';
import { BibleStudyLesson } from '../../types/platform';

interface TopicalStudiesViewProps {
  selectedTopicId: string;
  lessons: BibleStudyLesson[];
  onSelectTopic: (topicId: string) => void;
  onOpenPassage: (bookId: string, chapter: number, verse: number) => void;
  onOpenLesson: (lessonId: string) => void;
}

function lookupVerifiedVerseText(
  bookId: string,
  chapterNumber: number,
  verseNumber: number
): string | null {
  const book = BIBLE_BOOKS.find((b) => b.id === bookId);
  const chapter = book?.chapters.find((c) => c.chapter === chapterNumber);
  const verse = chapter?.verses.find((v) => v.verse === verseNumber);
  return verse?.text ?? null;
}

export function TopicalStudiesView({
  selectedTopicId,
  lessons,
  onSelectTopic,
  onOpenPassage,
  onOpenLesson,
}: TopicalStudiesViewProps) {
  const activeTopic =
    TOPICAL_STUDIES.find((t) => t.id === selectedTopicId) ?? TOPICAL_STUDIES[0];

  const relatedStudies = lessons.filter((l) =>
    activeTopic.relatedStudyIds.includes(l.id)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Topic Selector */}
      <aside
        aria-label="Topical Bible Studies"
        className="lg:col-span-4 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-4 space-y-3"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-[#E5DFD3]">
          <Compass className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
          <h2 className="font-serif text-base font-semibold text-[#1C1917]">
            Biblical Topics ({TOPICAL_STUDIES.length})
          </h2>
        </div>

        <div className="space-y-1.5">
          {TOPICAL_STUDIES.map((topic) => {
            const active = topic.id === activeTopic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onSelectTopic(topic.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  active
                    ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                    : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#1C1917] hover:bg-[#F2EDE4]'
                }`}
              >
                <span className="text-sm font-medium">{topic.topic}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-[#D4A359]' : 'text-[#57534E]'
                  }`}
                >
                  {topic.scriptureReferences.length} refs
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right Topic Content */}
      <article className="lg:col-span-8 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 sm:p-8 space-y-7">
        <header className="space-y-3 pb-6 border-b border-[#E5DFD3]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Topical Bible Exploration
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            {activeTopic.topic}
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
            {activeTopic.summary}
          </p>
        </header>

        {/* Interpretive Care Note */}
        <section className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1B365D]">
            Study &amp; Interpretive Note · Explanatory Commentary
          </p>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            {activeTopic.interpretiveNote}
          </p>
        </section>

        {/* Verified Scripture References */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-semibold text-[#1C1917] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
              <span>Key Scripture Quotations (KJV)</span>
            </h3>
          </div>

          <div className="space-y-3">
            {activeTopic.scriptureReferences.map((ref) => {
              const verseText = lookupVerifiedVerseText(
                ref.bookId,
                ref.chapter,
                ref.verse
              );

              return (
                <div
                  key={ref.reference}
                  className="p-5 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#1B365D]">
                      {ref.reference}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenPassage(ref.bookId, ref.chapter, ref.verse)
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A6B2F] hover:text-[#1B365D] cursor-pointer"
                    >
                      <span>Open Chapter in Bible Reader</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {verseText && (
                    <blockquote className="font-serif text-base text-[#1C1917] leading-relaxed">
                      &ldquo;{verseText}&rdquo;
                    </blockquote>
                  )}

                  <p className="text-xs text-[#57534E]">
                    Study note: {ref.summaryNote}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Related Structured Studies */}
        {relatedStudies.length > 0 && (
          <section className="pt-6 border-t border-[#E5DFD3] space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
              Structured Studies on {activeTopic.topic}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedStudies.map((study) => (
                <button
                  key={study.id}
                  type="button"
                  onClick={() => onOpenLesson(study.id)}
                  className="text-left p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] transition-colors space-y-1 cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#9A6B2F]">
                    {study.studyCategory} · {study.duration}
                  </p>
                  <p className="font-serif text-base font-semibold text-[#1C1917]">
                    {study.title}
                  </p>
                  <p className="text-xs text-[#57534E] line-clamp-2">
                    {study.overview}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
