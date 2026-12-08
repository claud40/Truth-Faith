import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { BIBLE_BOOKS, TOPICAL_STUDIES } from '../../data/bibleScriptureData';
import { BibleStudyLesson } from '../../types/platform';
import { resolveReferenceTarget } from './BibleReaderView';

interface ScriptureSearchViewProps {
  initialQuery: string;
  lessons: BibleStudyLesson[];
  onOpenPassage: (bookId: string, chapter: number, verse: number) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenLesson: (lessonId: string) => void;
}

interface VerseSearchResult {
  bookId: string;
  bookName: string;
  testament: string;
  chapter: number;
  verse: number;
  reference: string;
  text: string;
  topics: string[];
  relatedReferences: string[];
}

export function ScriptureSearchView({
  initialQuery,
  lessons,
  onOpenPassage,
  onOpenTopic,
  onOpenLesson,
}: ScriptureSearchViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [bookFilter, setBookFilter] = useState<string>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');

  const allVerses: VerseSearchResult[] = useMemo(() => {
    return BIBLE_BOOKS.flatMap((book) =>
      book.chapters.flatMap((ch) =>
        ch.verses.map((v) => ({
          bookId: book.id,
          bookName: book.name,
          testament: book.testament,
          chapter: ch.chapter,
          verse: v.verse,
          reference: `${book.name} ${ch.chapter}:${v.verse}`,
          text: v.text,
          topics: v.topics || [],
          relatedReferences: v.relatedReferences || [],
        }))
      )
    );
  }, []);

  const matchedVerses = useMemo(() => {
    const cleaned = query.trim().toLowerCase();
    const refTarget = cleaned ? resolveReferenceTarget(cleaned) : null;

    return allVerses.filter((entry) => {
      const matchesBook = bookFilter === 'all' || entry.bookId === bookFilter;
      const matchesTopic =
        topicFilter === 'all' ||
        entry.topics.some(
          (t) => t.toLowerCase() === topicFilter.toLowerCase()
        );
      if (!matchesBook || !matchesTopic) return false;

      if (!cleaned) return true;

      if (
        refTarget &&
        entry.bookId === refTarget.bookId &&
        entry.chapter === refTarget.chapter &&
        (cleaned.includes(':') ? entry.verse === refTarget.verse : true)
      ) {
        return true;
      }

      return (
        entry.reference.toLowerCase().includes(cleaned) ||
        entry.bookName.toLowerCase().includes(cleaned) ||
        entry.text.toLowerCase().includes(cleaned) ||
        entry.topics.some((t) => t.toLowerCase().includes(cleaned))
      );
    });
  }, [allVerses, query, bookFilter, topicFilter]);

  const matchedTopics = useMemo(() => {
    const cleaned = query.trim().toLowerCase();
    if (!cleaned && topicFilter === 'all') return TOPICAL_STUDIES;
    return TOPICAL_STUDIES.filter((t) => {
      const matchesTopicDrop =
        topicFilter === 'all' ||
        t.topic.toLowerCase() === topicFilter.toLowerCase();
      if (!matchesTopicDrop) return false;
      if (!cleaned) return true;
      return (
        t.topic.toLowerCase().includes(cleaned) ||
        t.summary.toLowerCase().includes(cleaned)
      );
    });
  }, [query, topicFilter]);

  const matchedLessons = useMemo(() => {
    const cleaned = query.trim().toLowerCase();
    if (!cleaned && topicFilter === 'all') return [];
    return lessons.filter((lesson) => {
      const matchesTopicDrop =
        topicFilter === 'all' ||
        lesson.topic.toLowerCase().includes(topicFilter.toLowerCase()) ||
        lesson.title.toLowerCase().includes(topicFilter.toLowerCase());
      if (!cleaned) return matchesTopicDrop;
      return (
        lesson.title.toLowerCase().includes(cleaned) ||
        lesson.scripturePassage.toLowerCase().includes(cleaned) ||
        lesson.overview.toLowerCase().includes(cleaned) ||
        lesson.topic.toLowerCase().includes(cleaned)
      );
    });
  }, [lessons, query, topicFilter]);

  return (
    <div className="space-y-8">
      {/* Search Bar & Filters */}
      <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            Search Verified Scripture &amp; Topics
          </h2>
          <p className="text-sm text-[#57534E]">
            Search by Bible book (e.g. &ldquo;Psalms&rdquo;), chapter and verse (e.g. &ldquo;John 3:16&rdquo;), keywords (e.g. &ldquo;grace&rdquo;, &ldquo;shepherd&rdquo;, &ldquo;comforter&rdquo;), or biblical topic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search
              className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search verse reference, keyword, book, or topic..."
              aria-label="Search Scripture"
              className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={bookFilter}
              onChange={(e) => setBookFilter(e.target.value)}
              aria-label="Filter by Bible book"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            >
              <option value="all">All Bible Books</option>
              {BIBLE_BOOKS.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.name} ({book.testament === 'Old Testament' ? 'OT' : 'NT'})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              aria-label="Filter by Bible topic"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            >
              <option value="all">All Biblical Topics</option>
              {TOPICAL_STUDIES.map((t) => (
                <option key={t.id} value={t.topic}>
                  {t.topic}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Example Search Prompts */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#57534E]">Try searching:</span>
          {['John 3:16', 'Psalm 23', 'shepherd', 'grace', 'sabbath', 'Comforter'].map(
            (sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuery(sample)}
                className="px-2.5 py-1 bg-[#FAF8F4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] font-medium cursor-pointer"
              >
                {sample}
              </button>
            )
          )}
        </div>
      </section>

      {/* Matching Topical Studies */}
      {matchedTopics.length > 0 && (query.trim() || topicFilter !== 'all') && (
        <section className="space-y-3">
          <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
            Related Topical Guides ({matchedTopics.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedTopics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => onOpenTopic(topic.id)}
                className="text-left p-5 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl hover:border-[#9A6B2F] transition-colors space-y-1.5 cursor-pointer"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                  Topical Bible Study
                </p>
                <p className="font-serif text-lg font-semibold text-[#1C1917]">
                  {topic.topic}
                </p>
                <p className="text-xs sm:text-sm text-[#57534E] line-clamp-2">
                  {topic.summary}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Matching Scripture Verses */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
            Scripture Results ({matchedVerses.length})
          </h3>
          <span className="text-xs text-[#57534E]">
            King James Version (KJV · Verified Public Domain Text)
          </span>
        </div>

        {matchedVerses.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-10 text-center space-y-2">
            <BookOpen
              className="w-6 h-6 text-[#9A6B2F] mx-auto"
              aria-hidden="true"
            />
            <p className="font-serif text-lg font-semibold text-[#1C1917]">
              No matching passages in current Scripture library
            </p>
            <p className="text-sm text-[#57534E]">
              Try clearing a book or topic filter, or search another keyword or reference.
            </p>
          </div>
        ) : (
          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
            {matchedVerses.slice(0, 35).map((item) => (
              <div key={item.reference} className="p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#1B365D]">
                      {item.reference}
                    </span>
                    <span className="text-[#57534E]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#57534E]">{item.testament}</span>
                    {item.topics.length > 0 && (
                      <>
                        <span className="text-[#57534E]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#9A6B2F] font-medium">
                          {item.topics.join(', ')}
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenPassage(item.bookId, item.chapter, item.verse)
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] cursor-pointer"
                  >
                    <span>Read in Context</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <p className="font-serif text-base text-[#1C1917] leading-relaxed">
                  &ldquo;{item.text}&rdquo;
                </p>

                {item.relatedReferences.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                    <span>Related passages:</span>
                    {item.relatedReferences.map((relRef) => {
                      const target = resolveReferenceTarget(relRef);
                      if (!target) return null;
                      return (
                        <button
                          key={relRef}
                          type="button"
                          onClick={() =>
                            onOpenPassage(
                              target.bookId,
                              target.chapter,
                              target.verse
                            )
                          }
                          className="font-semibold text-[#1B365D] hover:text-[#9A6B2F] underline cursor-pointer"
                        >
                          {relRef}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Matching Structured Studies */}
      {matchedLessons.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
            Related Bible Studies ({matchedLessons.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedLessons.map((lesson) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson(lesson.id)}
                className="text-left p-5 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl hover:border-[#9A6B2F] transition-colors space-y-1.5 cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#9A6B2F]">
                  {lesson.studyCategory} · {lesson.scripturePassage}
                </p>
                <p className="font-serif text-lg font-semibold text-[#1C1917]">
                  {lesson.title}
                </p>
                <p className="text-xs sm:text-sm text-[#57534E] line-clamp-2">
                  {lesson.overview}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
