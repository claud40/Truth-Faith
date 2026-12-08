import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Library,
  Search,
} from 'lucide-react';
import { BibleReaderView } from '../../components/bible/BibleReaderView';
import { ScriptureSearchView } from '../../components/bible/ScriptureSearchView';
import { StudyLibraryView } from '../../components/bible/StudyLibraryView';
import { StudyProgressView } from '../../components/bible/StudyProgressView';
import { TopicalStudiesView } from '../../components/bible/TopicalStudiesView';
import { BIBLE_BOOKS, TOPICAL_STUDIES } from '../../data/bibleScriptureData';
import {
  BibleStudyLesson,
  HighlightColor,
  PersonalStudyState,
  PlatformSettings,
  ReaderTextSize,
} from '../../types/platform';

export interface BibleStudyJumpTarget {
  tab: 'reader' | 'studies';
  bookId?: string;
  chapter?: number;
  verse?: number | null;
  nonce: number;
}

interface BibleStudyPageProps {
  ownerName: string;
  lessons: BibleStudyLesson[];
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  savedLessonIds: string[];
  completedLessonIds: string[];
  lessonNotes: Record<string, string>;
  personalStudy: PersonalStudyState;
  readingSettings?: PlatformSettings['reading'];
  externalJump?: BibleStudyJumpTarget | null;
  onToggleSaveLesson: (lessonId: string) => void;
  onToggleCompleteLesson: (lessonId: string) => void;
  onUpdateLessonNote: (lessonId: string, note: string) => void;
  onUpdateReaderLocation: (
    bookId: string,
    chapter: number,
    verse?: number | null
  ) => void;
  onToggleVerseBookmark: (payload: {
    verseKey: string;
    reference: string;
    bookId: string;
    chapter: number;
    verse: number;
    text: string;
  }) => void;
  onSetVerseHighlight: (
    verseKey: string,
    color: HighlightColor | null
  ) => void;
  onSaveVerseNote: (verseKey: string, note: string) => void;
  onChangeTextSize: (size: ReaderTextSize) => void;
}

type BibleStudyTab =
  | 'reader'
  | 'studies'
  | 'topics'
  | 'search'
  | 'progress';

export function BibleStudyPage({
  ownerName,
  lessons,
  activeLessonId,
  onSelectLesson,
  savedLessonIds,
  completedLessonIds,
  lessonNotes,
  personalStudy,
  readingSettings,
  externalJump,
  onToggleSaveLesson,
  onToggleCompleteLesson,
  onUpdateLessonNote,
  onUpdateReaderLocation,
  onToggleVerseBookmark,
  onSetVerseHighlight,
  onSaveVerseNote,
  onChangeTextSize,
}: BibleStudyPageProps) {
  const rememberPos = readingSettings?.rememberLastPosition ?? true;
  const [activeTab, setActiveTab] = useState<BibleStudyTab>(
    externalJump?.tab || 'reader'
  );
  const [readerBookId, setReaderBookId] = useState<string>(
    externalJump?.bookId ||
      (rememberPos ? personalStudy.lastReaderLocation?.bookId : undefined) ||
      BIBLE_BOOKS[2].id
  );
  const [readerChapter, setReaderChapter] = useState<number>(
    externalJump?.chapter ||
      (rememberPos ? personalStudy.lastReaderLocation?.chapter : undefined) ||
      23
  );
  const [readerVerse, setReaderVerse] = useState<number | null>(
    externalJump?.verse ??
      (rememberPos ? personalStudy.lastReaderLocation?.verse : null) ??
      null
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    TOPICAL_STUDIES[0].id
  );
  const [searchSeedQuery, setSearchSeedQuery] = useState<string>('');

  useEffect(() => {
    if (!externalJump) return;
    setActiveTab(externalJump.tab);
    if (externalJump.tab === 'reader' && externalJump.bookId && externalJump.chapter) {
      setReaderBookId(externalJump.bookId);
      setReaderChapter(externalJump.chapter);
      setReaderVerse(externalJump.verse ?? null);
    }
  }, [externalJump]);

  const handleOpenPassage = (
    bookId: string,
    chapter: number,
    verse: number | null = null
  ) => {
    setReaderBookId(bookId);
    setReaderChapter(chapter);
    setReaderVerse(verse);
    onUpdateReaderLocation(bookId, chapter, verse);
    setActiveTab('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLesson = (lessonId: string) => {
    onSelectLesson(lessonId);
    setActiveTab('studies');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setActiveTab('topics');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSearch = (initialQuery = '') => {
    setSearchSeedQuery(initialQuery);
    setActiveTab('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabs: {
    id: BibleStudyTab;
    label: string;
    icon: typeof BookOpen;
  }[] = [
    { id: 'reader', label: 'Bible Reader', icon: BookOpen },
    { id: 'studies', label: 'Study Library', icon: Library },
    { id: 'topics', label: 'Topical Studies', icon: Compass },
    { id: 'search', label: 'Scripture Search', icon: Search },
    { id: 'progress', label: 'Progress & Notes', icon: BarChart3 },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-4 pb-6 border-b border-[#E5DFD3]">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Bible Study &amp; Scripture Learning
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
            Read Scripture, explore topics, and study deeply
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] max-w-3xl">
            Read verified Scripture passages across Old and New Testaments, explore biblical topics, search references, and keep private bookmarks, highlights, and notes.
          </p>
        </div>

        {/* Sub-navigation Tabs */}
        <nav
          aria-label="Bible Study sections"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          {tabs.map((tab) => {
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
              </button>
            );
          })}
        </nav>
      </header>

      {activeTab === 'reader' && (
        <BibleReaderView
          selectedBookId={readerBookId}
          selectedChapterNumber={readerChapter}
          selectedVerseNumber={readerVerse}
          personalStudy={personalStudy}
          readingPreferences={
            readingSettings
              ? {
                  lineSpacing: readingSettings.lineSpacing,
                  readingTheme: readingSettings.readingTheme,
                  preferredTranslationId: readingSettings.preferredTranslationId,
                  defaultDistractionFree: readingSettings.defaultDistractionFree,
                }
              : undefined
          }
          onSelectLocation={(bookId, chapter, verse) => {
            setReaderBookId(bookId);
            setReaderChapter(chapter);
            setReaderVerse(verse ?? null);
            onUpdateReaderLocation(bookId, chapter, verse);
          }}
          onToggleBookmark={onToggleVerseBookmark}
          onSetHighlight={onSetVerseHighlight}
          onSaveVerseNote={onSaveVerseNote}
          onChangeTextSize={onChangeTextSize}
          onOpenSearch={handleOpenSearch}
        />
      )}

      {activeTab === 'studies' && (
        <StudyLibraryView
          lessons={lessons}
          activeLessonId={activeLessonId}
          savedLessonIds={savedLessonIds}
          completedLessonIds={completedLessonIds}
          inProgressLessonIds={personalStudy.inProgressLessonIds}
          lessonNotes={lessonNotes}
          readerTextSize={personalStudy.readerTextSize}
          onSelectLesson={onSelectLesson}
          onToggleSaveLesson={onToggleSaveLesson}
          onToggleCompleteLesson={onToggleCompleteLesson}
          onUpdateLessonNote={onUpdateLessonNote}
          onChangeTextSize={onChangeTextSize}
          onOpenPassage={(bookId, chapter, verse) =>
            handleOpenPassage(bookId, chapter, verse ?? null)
          }
        />
      )}

      {activeTab === 'topics' && (
        <TopicalStudiesView
          selectedTopicId={selectedTopicId}
          lessons={lessons}
          onSelectTopic={setSelectedTopicId}
          onOpenPassage={(bookId, chapter, verse) =>
            handleOpenPassage(bookId, chapter, verse)
          }
          onOpenLesson={handleOpenLesson}
        />
      )}

      {activeTab === 'search' && (
        <ScriptureSearchView
          initialQuery={searchSeedQuery}
          lessons={lessons}
          onOpenPassage={(bookId, chapter, verse) =>
            handleOpenPassage(bookId, chapter, verse)
          }
          onOpenTopic={handleOpenTopic}
          onOpenLesson={handleOpenLesson}
        />
      )}

      {activeTab === 'progress' && (
        <StudyProgressView
          ownerName={ownerName}
          lessons={lessons}
          savedLessonIds={savedLessonIds}
          completedLessonIds={completedLessonIds}
          lessonNotes={lessonNotes}
          personalStudy={personalStudy}
          onOpenLesson={handleOpenLesson}
          onOpenPassage={(bookId, chapter, verse) =>
            handleOpenPassage(bookId, chapter, verse)
          }
          onRemoveBookmark={(verseKey) => {
            const existing = personalStudy.bookmarks.find(
              (b) => b.verseKey === verseKey
            );
            if (existing) {
              onToggleVerseBookmark(existing);
            }
          }}
          onClearHighlight={(verseKey) =>
            onSetVerseHighlight(verseKey, null)
          }
        />
      )}
    </div>
  );
}
