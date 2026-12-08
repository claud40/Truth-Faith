import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Highlighter,
  Maximize2,
  Minimize2,
  NotebookPen,
  Search,
  Type,
} from 'lucide-react';
import {
  BIBLE_BOOKS,
  BIBLE_TRANSLATIONS,
} from '../../data/bibleScriptureData';
import {
  BibleBook,
  BibleReadingTheme,
  HighlightColor,
  PersonalStudyState,
  ReaderTextSize,
  ReadingLineSpacing,
  Testament,
} from '../../types/platform';

interface BibleReaderViewProps {
  selectedBookId: string;
  selectedChapterNumber: number;
  selectedVerseNumber: number | null;
  personalStudy: PersonalStudyState;
  readingPreferences?: {
    lineSpacing: ReadingLineSpacing;
    readingTheme: BibleReadingTheme;
    preferredTranslationId: string;
    defaultDistractionFree: boolean;
  };
  onSelectLocation: (
    bookId: string,
    chapterNumber: number,
    verseNumber?: number | null
  ) => void;
  onToggleBookmark: (payload: {
    verseKey: string;
    reference: string;
    bookId: string;
    chapter: number;
    verse: number;
    text: string;
  }) => void;
  onSetHighlight: (verseKey: string, color: HighlightColor | null) => void;
  onSaveVerseNote: (verseKey: string, note: string) => void;
  onChangeTextSize: (size: ReaderTextSize) => void;
  onOpenSearch: (initialQuery?: string) => void;
}

const TEXT_SIZE_CLASSES: Record<ReaderTextSize, string> = {
  sm: 'text-sm sm:text-base',
  md: 'text-base sm:text-lg',
  lg: 'text-lg sm:text-xl',
  xl: 'text-xl sm:text-2xl',
};

const LINE_SPACING_CLASSES: Record<ReadingLineSpacing, string> = {
  compact: 'leading-normal',
  comfortable: 'leading-relaxed',
  spacious: 'leading-loose',
};

const READING_THEME_CANVAS: Record<BibleReadingTheme, string> = {
  'classic-ivory': 'bg-[#FFFFFF] border-[#E5DFD3]',
  'warm-parchment': 'bg-[#F5EFE2] border-[#DFD5C3]',
  'night-sanctuary': 'bg-[#182234] border-[#2C3A52]',
};

const HIGHLIGHT_STYLES: Record<HighlightColor, string> = {
  gold: 'bg-[#D4A359]/20 border-[#D4A359]/60',
  blue: 'bg-[#1B365D]/10 border-[#1B365D]/40',
  sage: 'bg-[#5E7C64]/15 border-[#5E7C64]/45',
};

export function makeVerseKey(
  bookId: string,
  chapter: number,
  verse: number
): string {
  return `${bookId}:${chapter}:${verse}`;
}

export function resolveReferenceTarget(reference: string): {
  bookId: string;
  chapter: number;
  verse: number;
} | null {
  const match = reference
    .trim()
    .match(/^([1-3]?\s*[A-Za-z]+)\s+(\d+)(?::(\d+))?/);
  if (!match) return null;

  const bookQuery = match[1].toLowerCase().replace(/\s+/g, ' ').trim();
  const chapterNum = Number(match[2]);
  const verseNum = match[3] ? Number(match[3]) : 1;

  const matchedBook = BIBLE_BOOKS.find(
    (b) =>
      b.name.toLowerCase() === bookQuery ||
      b.id.replace('-', ' ') === bookQuery ||
      (bookQuery === 'psalm' && b.id === 'psalms')
  );
  if (!matchedBook) return null;

  const matchedChapter = matchedBook.chapters.find(
    (c) => c.chapter === chapterNum
  );
  if (!matchedChapter) return null;

  const matchedVerse =
    matchedChapter.verses.find((v) => v.verse === verseNum) ??
    matchedChapter.verses[0];

  return {
    bookId: matchedBook.id,
    chapter: matchedChapter.chapter,
    verse: matchedVerse?.verse ?? 1,
  };
}

export function BibleReaderView({
  selectedBookId,
  selectedChapterNumber,
  selectedVerseNumber,
  personalStudy,
  readingPreferences,
  onSelectLocation,
  onToggleBookmark,
  onSetHighlight,
  onSaveVerseNote,
  onChangeTextSize,
  onOpenSearch,
}: BibleReaderViewProps) {
  const [testamentFilter, setTestamentFilter] = useState<'All' | Testament>(
    'All'
  );
  const [translationId, setTranslationId] = useState<string>(
    readingPreferences?.preferredTranslationId || 'kjv'
  );
  const [distractionFree, setDistractionFree] = useState(
    Boolean(readingPreferences?.defaultDistractionFree)
  );
  const [quickReferenceInput, setQuickReferenceInput] = useState('');
  const [quickRefNotice, setQuickRefNotice] = useState<string | null>(null);
  const [activeNoteVerseKey, setActiveNoteVerseKey] = useState<string | null>(
    null
  );
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedToast, setNoteSavedToast] = useState<string | null>(null);

  const visibleBooks = useMemo(() => {
    if (testamentFilter === 'All') return BIBLE_BOOKS;
    return BIBLE_BOOKS.filter((b) => b.testament === testamentFilter);
  }, [testamentFilter]);

  const activeBook: BibleBook = useMemo(() => {
    return (
      BIBLE_BOOKS.find((b) => b.id === selectedBookId) ?? BIBLE_BOOKS[0]
    );
  }, [selectedBookId]);

  const activeChapter = useMemo(() => {
    return (
      activeBook.chapters.find((c) => c.chapter === selectedChapterNumber) ??
      activeBook.chapters[0]
    );
  }, [activeBook, selectedChapterNumber]);

  // Flat list of all chapters for clean Previous / Next chapter navigation
  const allChapterSequence = useMemo(
    () =>
      BIBLE_BOOKS.flatMap((book) =>
        book.chapters.map((ch) => ({
          bookId: book.id,
          bookName: book.name,
          chapter: ch.chapter,
        }))
      ),
    []
  );

  const currentSeqIndex = allChapterSequence.findIndex(
    (entry) =>
      entry.bookId === activeBook.id && entry.chapter === activeChapter.chapter
  );
  const prevEntry =
    currentSeqIndex > 0 ? allChapterSequence[currentSeqIndex - 1] : null;
  const nextEntry =
    currentSeqIndex >= 0 && currentSeqIndex < allChapterSequence.length - 1
      ? allChapterSequence[currentSeqIndex + 1]
      : null;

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

  useEffect(() => {
    if (!selectedVerseNumber) return;
    const el = document.getElementById(
      `bible-verse-${activeBook.id}-${activeChapter.chapter}-${selectedVerseNumber}`
    );
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeBook.id, activeChapter.chapter, selectedVerseNumber]);

  const activeTranslation =
    BIBLE_TRANSLATIONS.find((t) => t.id === translationId) ??
    BIBLE_TRANSLATIONS[0];

  const handleQuickJump = (e: React.FormEvent) => {
    e.preventDefault();
    const query = quickReferenceInput.trim();
    if (!query) return;
    const target = resolveReferenceTarget(query);
    if (target) {
      setQuickRefNotice(null);
      onSelectLocation(target.bookId, target.chapter, target.verse);
      setQuickReferenceInput('');
    } else {
      setQuickRefNotice(
        `No exact passage "${query}" in local library — opening full Scripture search.`
      );
      onOpenSearch(query);
    }
  };

  const handleOpenNoteEditor = (verseKey: string) => {
    if (activeNoteVerseKey === verseKey) {
      setActiveNoteVerseKey(null);
      return;
    }
    setActiveNoteVerseKey(verseKey);
    setNoteDraft(personalStudy.verseNotes[verseKey] || '');
  };

  const handleSaveNote = (verseKey: string) => {
    onSaveVerseNote(verseKey, noteDraft);
    setNoteSavedToast(verseKey);
    window.setTimeout(() => {
      setNoteSavedToast((curr) => (curr === verseKey ? null : curr));
    }, 2000);
  };

  const renderChapterContent = (isZenMode: boolean) => (
    <div
      className={
        isZenMode
          ? 'max-w-3xl mx-auto px-4 sm:px-8 py-8 space-y-8'
          : 'space-y-6'
      }
    >
      {/* Chapter Header & Controls */}
      <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
              {activeBook.testament} · {activeBook.categoryLabel} ·{' '}
              {activeTranslation.abbreviation}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              {activeChapter.passageRange}: {activeChapter.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Text Size Controls */}
            <div
              role="group"
              aria-label="Adjust Bible reading text size"
              className="inline-flex items-center gap-1 bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg p-1"
            >
              <Type
                className="w-3.5 h-3.5 text-[#57534E] ml-1.5 mr-1"
                aria-hidden="true"
              />
              {(
                [
                  { id: 'sm', label: 'S' },
                  { id: 'md', label: 'M' },
                  { id: 'lg', label: 'L' },
                  { id: 'xl', label: 'XL' },
                ] as const
              ).map((sizeOption) => (
                <button
                  key={sizeOption.id}
                  type="button"
                  onClick={() => onChangeTextSize(sizeOption.id)}
                  aria-pressed={personalStudy.readerTextSize === sizeOption.id}
                  className={`px-2 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                    personalStudy.readerTextSize === sizeOption.id
                      ? 'bg-[#1B365D] text-[#FAF8F4]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {sizeOption.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDistractionFree((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#FAF8F4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isZenMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Exit Distraction-Free</span>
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

        {/* Passage Context Note clearly distinguished from Scripture */}
        <div className="p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
            Passage Context Note · Explanatory Commentary
          </p>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            {activeChapter.contextNote}
          </p>
        </div>

        {/* Verse Navigation Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs font-medium text-[#57534E] mr-1">
            Jump to verse:
          </span>
          {activeChapter.verses.map((v) => {
            const isSelected = selectedVerseNumber === v.verse;
            return (
              <button
                key={v.verse}
                type="button"
                onClick={() =>
                  onSelectLocation(activeBook.id, activeChapter.chapter, v.verse)
                }
                className={`px-2 py-1 text-xs font-medium rounded border tabular-nums transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                    : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {v.verse}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scripture Verses Canvas */}
      <div
        className={`border rounded-xl p-5 sm:p-8 space-y-4 ${
          READING_THEME_CANVAS[
            readingPreferences?.readingTheme || 'classic-ivory'
          ]
        }`}
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5DFD3]">
          <span
            className={`text-xs font-semibold uppercase tracking-wider ${
              readingPreferences?.readingTheme === 'night-sanctuary'
                ? 'text-[#D4A359]'
                : 'text-[#1B365D]'
            }`}
          >
            Verified Scripture Text · {activeTranslation.name}
          </span>
          <span
            className={`text-xs tabular-nums ${
              readingPreferences?.readingTheme === 'night-sanctuary'
                ? 'text-[#E5DFD3]'
                : 'text-[#57534E]'
            }`}
          >
            {activeChapter.verses.length} verses shown
          </span>
        </div>

        <div className="space-y-3">
          {activeChapter.verses.map((v) => {
            const verseKey = makeVerseKey(
              activeBook.id,
              activeChapter.chapter,
              v.verse
            );
            const referenceLabel = `${activeBook.name} ${activeChapter.chapter}:${v.verse}`;
            const isSelected = selectedVerseNumber === v.verse;
            const isBookmarked = personalStudy.bookmarks.some(
              (b) => b.verseKey === verseKey
            );
            const highlightColor = personalStudy.highlights[verseKey];
            const privateNote = personalStudy.verseNotes[verseKey] || '';
            const isNoteOpen = activeNoteVerseKey === verseKey;
            const isNightCanvas =
              readingPreferences?.readingTheme === 'night-sanctuary';

            const containerTint = highlightColor
              ? HIGHLIGHT_STYLES[highlightColor]
              : isSelected
                ? isNightCanvas
                  ? 'bg-[#23314A] border-[#D4A359]/60'
                  : 'bg-[#F2EDE4]/70 border-[#9A6B2F]/60'
                : isNightCanvas
                  ? 'bg-[#182234] border-transparent hover:border-[#2C3A52]'
                  : 'bg-[#FFFFFF] border-transparent hover:border-[#E5DFD3] hover:bg-[#FAF8F4]/70';

            return (
              <div
                key={verseKey}
                id={`bible-verse-${activeBook.id}-${activeChapter.chapter}-${v.verse}`}
                className={`rounded-xl border p-3.5 sm:p-4 transition-colors space-y-3 ${containerTint}`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectLocation(
                        activeBook.id,
                        activeChapter.chapter,
                        isSelected ? null : v.verse
                      )
                    }
                    className={`font-mono text-xs font-semibold pt-1.5 shrink-0 tabular-nums cursor-pointer ${
                      isNightCanvas
                        ? 'text-[#D4A359] hover:text-[#FAF8F4]'
                        : 'text-[#9A6B2F] hover:text-[#1B365D]'
                    }`}
                    title={`Select ${referenceLabel}`}
                  >
                    {v.verse}
                  </button>

                  <p
                    className={`font-serif flex-1 ${
                      isNightCanvas ? 'text-[#FAF8F4]' : 'text-[#1C1917]'
                    } ${TEXT_SIZE_CLASSES[personalStudy.readerTextSize]} ${
                      LINE_SPACING_CLASSES[
                        readingPreferences?.lineSpacing || 'comfortable'
                      ]
                    }`}
                  >
                    {v.text}
                  </p>
                </div>

                {/* Verse Study Tools Row */}
                <div className="pl-6 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onToggleBookmark({
                          verseKey,
                          reference: referenceLabel,
                          bookId: activeBook.id,
                          chapter: activeChapter.chapter,
                          verse: v.verse,
                          text: v.text,
                        })
                      }
                      aria-pressed={isBookmarked}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                          : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck
                          className="w-3.5 h-3.5 text-[#D4A359]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                    </button>

                    {/* Highlight Color Picker */}
                    <div
                      role="group"
                      aria-label={`Highlight ${referenceLabel}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3]"
                    >
                      <Highlighter
                        className="w-3 h-3 text-[#57534E] mr-0.5"
                        aria-hidden="true"
                      />
                      {(
                        [
                          { id: 'gold', label: 'Gold', dotClass: 'bg-[#D4A359]' },
                          { id: 'blue', label: 'Blue', dotClass: 'bg-[#1B365D]' },
                          { id: 'sage', label: 'Sage', dotClass: 'bg-[#5E7C64]' },
                        ] as const
                      ).map((swatch) => {
                        const activeSwatch = highlightColor === swatch.id;
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() =>
                              onSetHighlight(
                                verseKey,
                                activeSwatch ? null : swatch.id
                              )
                            }
                            aria-label={`${
                              activeSwatch ? 'Remove' : 'Apply'
                            } ${swatch.label} highlight`}
                            aria-pressed={activeSwatch}
                            className={`w-4 h-4 rounded-full ${
                              swatch.dotClass
                            } cursor-pointer transition-transform ${
                              activeSwatch
                                ? 'ring-2 ring-offset-1 ring-[#1C1917] scale-110'
                                : 'opacity-70 hover:opacity-100'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenNoteEditor(verseKey)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                        privateNote.trim() || isNoteOpen
                          ? 'bg-[#F2EDE4] border-[#9A6B2F]/50 text-[#1B365D] font-semibold'
                          : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      <NotebookPen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {privateNote.trim() ? 'Private Note' : 'Add Note'}
                      </span>
                    </button>
                  </div>

                  {/* Related Passages Links */}
                  {v.relatedReferences && v.relatedReferences.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#57534E]">
                      <span>Related:</span>
                      {v.relatedReferences.map((relRef) => {
                        const target = resolveReferenceTarget(relRef);
                        if (!target) return null;
                        return (
                          <button
                            key={relRef}
                            type="button"
                            onClick={() =>
                              onSelectLocation(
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

                {/* Private Verse Note Editor */}
                {isNoteOpen && (
                  <div className="ml-6 p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={`note-${verseKey}`}
                        className="text-xs font-semibold text-[#1B365D]"
                      >
                        Private Reading Note for {referenceLabel} (Visible only to you)
                      </label>
                      {noteSavedToast === verseKey && (
                        <span className="text-xs font-medium text-[#9A6B2F]">
                          Saved privately
                        </span>
                      )}
                    </div>
                    <textarea
                      id={`note-${verseKey}`}
                      rows={2}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Write personal observations, cross-references, or reflections..."
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveNoteVerseKey(null)}
                        className="px-3 py-1.5 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveNote(verseKey)}
                        className="px-3.5 py-1.5 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                      >
                        Save Private Note
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Chapter Bottom Navigation */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <button
          type="button"
          disabled={!prevEntry}
          onClick={() =>
            prevEntry &&
            onSelectLocation(prevEntry.bookId, prevEntry.chapter, null)
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium bg-[#FFFFFF] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>
            {prevEntry
              ? `${prevEntry.bookName} ${prevEntry.chapter}`
              : 'Beginning'}
          </span>
        </button>

        <button
          type="button"
          disabled={!nextEntry}
          onClick={() =>
            nextEntry &&
            onSelectLocation(nextEntry.bookId, nextEntry.chapter, null)
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium bg-[#FFFFFF] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>
            {nextEntry
              ? `${nextEntry.bookName} ${nextEntry.chapter}`
              : 'End of Library'}
          </span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Reader Navigation & Passage Finder Bar */}
      <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          {/* Testament Filter */}
          <div className="lg:col-span-4 space-y-1.5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              Testament
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Old Testament', 'New Testament'] as const).map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setTestamentFilter(item);
                      const firstMatch =
                        item === 'All'
                          ? BIBLE_BOOKS[0]
                          : BIBLE_BOOKS.find((b) => b.testament === item);
                      if (
                        firstMatch &&
                        item !== 'All' &&
                        activeBook.testament !== item
                      ) {
                        onSelectLocation(
                          firstMatch.id,
                          firstMatch.chapters[0].chapter,
                          null
                        );
                      }
                    }}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      testamentFilter === item
                        ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                        : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {item === 'All' ? 'All Books' : item}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Book & Chapter Selectors */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="bible-book-select"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E]"
              >
                Book
              </label>
              <select
                id="bible-book-select"
                value={activeBook.id}
                onChange={(e) => {
                  const chosen =
                    BIBLE_BOOKS.find((b) => b.id === e.target.value) ??
                    BIBLE_BOOKS[0];
                  onSelectLocation(chosen.id, chosen.chapters[0].chapter, null);
                }}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              >
                {visibleBooks.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bible-chapter-select"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E]"
              >
                Chapter
              </label>
              <select
                id="bible-chapter-select"
                value={activeChapter.chapter}
                onChange={(e) =>
                  onSelectLocation(activeBook.id, Number(e.target.value), null)
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              >
                {activeBook.chapters.map((ch) => (
                  <option key={ch.chapter} value={ch.chapter}>
                    Chapter {ch.chapter}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Translation Selector (Expandable) */}
          <div className="lg:col-span-4 space-y-1.5">
            <label
              htmlFor="bible-translation-select"
              className="block text-xs font-semibold uppercase tracking-wider text-[#57534E]"
            >
              Translation
            </label>
            <select
              id="bible-translation-select"
              value={translationId}
              onChange={(e) => {
                const chosen = BIBLE_TRANSLATIONS.find(
                  (t) => t.id === e.target.value
                );
                if (chosen?.available) {
                  setTranslationId(chosen.id);
                }
              }}
              className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            >
              {BIBLE_TRANSLATIONS.map((tr) => (
                <option
                  key={tr.id}
                  value={tr.id}
                  disabled={!tr.available}
                >
                  {tr.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Passage Jump */}
        <form
          onSubmit={handleQuickJump}
          className="pt-3 border-t border-[#E5DFD3] flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={quickReferenceInput}
              onChange={(e) => setQuickReferenceInput(e.target.value)}
              placeholder='Go to passage (e.g. "Psalm 23:4", "John 3:16", "Isaiah 53") or search keyword...'
              aria-label="Go to passage or keyword"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs sm:text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Go to Passage
          </button>
          <button
            type="button"
            onClick={() => onOpenSearch('')}
            className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Full Scripture Search
          </button>
        </form>

        {quickRefNotice && (
          <p className="text-xs text-[#9A6B2F] font-medium">{quickRefNotice}</p>
        )}
      </section>

      {/* Main Split Reading Layout: Book Directory + Reading Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside
          aria-label="Scripture books directory"
          className="lg:col-span-3 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-[#E5DFD3]">
            <BookOpen className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
            <h3 className="font-serif text-base font-semibold text-[#1C1917]">
              Scripture Books
            </h3>
          </div>

          <div className="space-y-1.5">
            {visibleBooks.map((book) => {
              const isBookActive = book.id === activeBook.id;
              return (
                <div key={book.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectLocation(book.id, book.chapters[0].chapter, null)
                    }
                    className={`w-full text-left px-3 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                      isBookActive
                        ? 'bg-[#1B365D] text-[#FAF8F4]'
                        : 'text-[#1C1917] hover:bg-[#F2EDE4]'
                    }`}
                  >
                    <span>{book.name}</span>
                    <span
                      className={`text-xs tabular-nums ${
                        isBookActive ? 'text-[#D4A359]' : 'text-[#57534E]'
                      }`}
                    >
                      {book.chapters.length} ch
                    </span>
                  </button>

                  {isBookActive && book.chapters.length > 1 && (
                    <div className="pl-3 flex flex-wrap gap-1.5 py-1">
                      {book.chapters.map((ch) => (
                        <button
                          key={ch.chapter}
                          type="button"
                          onClick={() =>
                            onSelectLocation(book.id, ch.chapter, null)
                          }
                          className={`px-2.5 py-1 text-xs font-semibold rounded border tabular-nums cursor-pointer ${
                            ch.chapter === activeChapter.chapter
                              ? 'bg-[#F2EDE4] border-[#9A6B2F] text-[#1B365D]'
                              : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                          }`}
                        >
                          Ch. {ch.chapter}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        <div className="lg:col-span-9">{renderChapterContent(false)}</div>
      </div>

      {/* Distraction-Free Reading Overlay */}
      {distractionFree && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Distraction-free Scripture reading mode"
          className="fixed inset-0 z-50 bg-[#FAF8F4] overflow-y-auto"
        >
          <div className="sticky top-0 z-10 bg-[#FAF8F4]/95 backdrop-blur-xs border-b border-[#E5DFD3] px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setDistractionFree(false)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Bible Study Workspace</span>
            </button>
            <div className="flex items-center gap-2">
              {prevEntry && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectLocation(prevEntry.bookId, prevEntry.chapter, null)
                  }
                  className="p-2 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F2EDE4] cursor-pointer"
                  aria-label="Previous chapter"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              )}
              {nextEntry && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectLocation(nextEntry.bookId, nextEntry.chapter, null)
                  }
                  className="p-2 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F2EDE4] cursor-pointer"
                  aria-label="Next chapter"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {renderChapterContent(true)}
        </div>
      )}
    </div>
  );
}
