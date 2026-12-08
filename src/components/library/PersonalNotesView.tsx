import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Edit3,
  Lock,
  NotebookPen,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { BIBLE_BOOKS } from '../../data/bibleScriptureData';
import {
  BibleStudyLesson,
  LearningResource,
  PersonalLibraryNote,
  PersonalNoteCategory,
} from '../../types/platform';

interface PersonalNotesViewProps {
  ownerName: string;
  notes: PersonalLibraryNote[];
  resources: LearningResource[];
  lessons: BibleStudyLesson[];
  onSaveNote: (
    note: Omit<PersonalLibraryNote, 'id' | 'updatedAtLabel'> & { id?: string }
  ) => void;
  onDeleteNote: (noteId: string) => void;
  onReadResource: (resource: LearningResource) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenPassage: (bookId: string, chapter: number, verse: number) => void;
}

const NOTE_CATEGORIES: PersonalNoteCategory[] = [
  'Bible Study',
  'Devotional',
  'Sermon & Teaching',
  'Questions',
  'Prayer & Reflection',
  'General',
];

export function PersonalNotesView({
  ownerName,
  notes,
  resources,
  lessons,
  onSaveNote,
  onDeleteNote,
  onReadResource,
  onOpenLesson,
  onOpenPassage,
}: PersonalNotesViewProps) {
  const [filterCategory, setFilterCategory] = useState<
    'All' | PersonalNoteCategory
  >('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [showEditor, setShowEditor] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [categoryDraft, setCategoryDraft] =
    useState<PersonalNoteCategory>('Bible Study');
  const [contentDraft, setContentDraft] = useState('');
  const [linkTypeDraft, setLinkTypeDraft] = useState<
    'none' | 'verse' | 'article' | 'lesson'
  >('none');
  const [linkTargetIdDraft, setLinkTargetIdDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const scriptureOptions = useMemo(
    () =>
      BIBLE_BOOKS.flatMap((book) =>
        book.chapters.flatMap((ch) =>
          ch.verses.map((v) => ({
            id: `${book.id}:${ch.chapter}:${v.verse}`,
            label: `${book.name} ${ch.chapter}:${v.verse}`,
            bookId: book.id,
            chapter: ch.chapter,
            verse: v.verse,
          }))
        )
      ),
    []
  );

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      const matchesCat =
        filterCategory === 'All' || n.category === filterCategory;
      const matchesQ =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        (n.linkedTargetLabel && n.linkedTargetLabel.toLowerCase().includes(q));
      return matchesCat && matchesQ;
    });
  }, [notes, filterCategory, searchQuery]);

  const resetEditor = () => {
    setShowEditor(false);
    setEditingNoteId(null);
    setTitleDraft('');
    setCategoryDraft('Bible Study');
    setContentDraft('');
    setLinkTypeDraft('none');
    setLinkTargetIdDraft('');
  };

  const handleStartEdit = (note: PersonalLibraryNote) => {
    setEditingNoteId(note.id);
    setTitleDraft(note.title);
    setCategoryDraft(note.category);
    setContentDraft(note.content);
    setLinkTypeDraft(note.linkedTargetType || 'none');
    setLinkTargetIdDraft(note.linkedTargetId || '');
    setShowEditor(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedTitle = titleDraft.trim();
    const cleanedContent = contentDraft.trim();
    if (!cleanedTitle || !cleanedContent) return;

    let linkedTargetLabel: string | undefined;
    if (linkTypeDraft === 'verse' && linkTargetIdDraft) {
      linkedTargetLabel = scriptureOptions.find(
        (v) => v.id === linkTargetIdDraft
      )?.label;
    } else if (linkTypeDraft === 'article' && linkTargetIdDraft) {
      linkedTargetLabel = resources.find(
        (r) => r.id === linkTargetIdDraft
      )?.title;
    } else if (linkTypeDraft === 'lesson' && linkTargetIdDraft) {
      linkedTargetLabel = lessons.find((l) => l.id === linkTargetIdDraft)?.title;
    }

    onSaveNote({
      id: editingNoteId || undefined,
      title: cleanedTitle,
      category: categoryDraft,
      content: cleanedContent,
      linkedTargetType: linkTypeDraft,
      linkedTargetId: linkTypeDraft === 'none' ? undefined : linkTargetIdDraft,
      linkedTargetLabel,
    });

    resetEditor();
  };

  const handleOpenLink = (note: PersonalLibraryNote) => {
    if (!note.linkedTargetId || !note.linkedTargetType) return;
    if (note.linkedTargetType === 'article') {
      const art = resources.find((r) => r.id === note.linkedTargetId);
      if (art) onReadResource(art);
    } else if (note.linkedTargetType === 'lesson') {
      onOpenLesson(note.linkedTargetId);
    } else if (note.linkedTargetType === 'verse') {
      const [bookId, chStr, vStr] = note.linkedTargetId.split(':');
      if (bookId && chStr && vStr) {
        onOpenPassage(bookId, Number(chStr), Number(vStr));
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Privacy Banner + New Note Trigger */}
      <div className="bg-[#F2EDE4]/70 border border-[#E5DFD3] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Lock
            className="w-4 h-4 text-[#1B365D] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm text-[#57534E]">
            Personal notes belong privately to{' '}
            <strong className="text-[#1C1917]">{ownerName}</strong> and never appear publicly in community threads or profiles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showEditor) {
              resetEditor();
            } else {
              setShowEditor(true);
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showEditor ? 'Close Note Editor' : 'New Private Note'}</span>
        </button>
      </div>

      {/* Create / Edit Note Form */}
      {showEditor && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
            {editingNoteId ? 'Edit Personal Note' : 'Create Private Note'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1">
              <label
                htmlFor="note-title-input"
                className="block text-xs font-medium text-[#1C1917]"
              >
                Note Title
              </label>
              <input
                id="note-title-input"
                type="text"
                required
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                placeholder="e.g. Observations on Grace and Truth in John 1"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="note-category-select"
                className="block text-xs font-medium text-[#1C1917]"
              >
                Category
              </label>
              <select
                id="note-category-select"
                value={categoryDraft}
                onChange={(e) =>
                  setCategoryDraft(e.target.value as PersonalNoteCategory)
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              >
                {NOTE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="note-content-input"
              className="block text-xs font-medium text-[#1C1917]"
            >
              Note Content
            </label>
            <textarea
              id="note-content-input"
              rows={4}
              required
              value={contentDraft}
              onChange={(e) => setContentDraft(e.target.value)}
              placeholder="Write your reflections, cross-references, prayer points, or study questions..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            />
          </div>

          {/* Link to Bible Passage, Article, or Study */}
          <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="note-link-type"
                className="block text-xs font-medium text-[#1C1917]"
              >
                Link to Content (Optional)
              </label>
              <select
                id="note-link-type"
                value={linkTypeDraft}
                onChange={(e) => {
                  const nextType = e.target.value as
                    | 'none'
                    | 'verse'
                    | 'article'
                    | 'lesson';
                  setLinkTypeDraft(nextType);
                  setLinkTargetIdDraft('');
                }}
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
              >
                <option value="none">No linked passage or article</option>
                <option value="verse">Link to Bible Passage</option>
                <option value="article">Link to Article</option>
                <option value="lesson">Link to Bible Study Lesson</option>
              </select>
            </div>

            {linkTypeDraft !== 'none' && (
              <div className="space-y-1">
                <label
                  htmlFor="note-link-target"
                  className="block text-xs font-medium text-[#1C1917]"
                >
                  Select Target
                </label>
                <select
                  id="note-link-target"
                  value={linkTargetIdDraft}
                  onChange={(e) => setLinkTargetIdDraft(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                >
                  <option value="">Choose item...</option>
                  {linkTypeDraft === 'verse' &&
                    scriptureOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  {linkTypeDraft === 'article' &&
                    resources.map((art) => (
                      <option key={art.id} value={art.id}>
                        {art.title}
                      </option>
                    ))}
                  {linkTypeDraft === 'lesson' &&
                    lessons.map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>
                        {lesson.title}
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={resetEditor}
              className="px-4 py-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
            >
              {editingNoteId ? 'Update Private Note' : 'Save Private Note'}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...NOTE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                filterCategory === cat
                  ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                  : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search personal notes..."
            aria-label="Search personal notes"
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
          />
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-10 text-center space-y-3">
          <NotebookPen
            className="w-7 h-7 text-[#9A6B2F] mx-auto"
            aria-hidden="true"
          />
          <p className="font-serif text-xl font-semibold text-[#1C1917]">
            {notes.length === 0
              ? 'No private notes recorded yet'
              : 'No notes match this filter'}
          </p>
          <p className="text-sm text-[#57534E] max-w-md mx-auto">
            Create private study notes organized by category and link them directly to Scripture passages or articles.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#9A6B2F]">
                    {note.category}
                  </span>
                  <span className="text-[#57534E]">{note.updatedAtLabel}</span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                  {note.title}
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed whitespace-pre-line">
                  {note.content}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2">
                {note.linkedTargetLabel ? (
                  <button
                    type="button"
                    onClick={() => handleOpenLink(note)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] underline cursor-pointer truncate max-w-[230px]"
                  >
                    <span className="truncate">{note.linkedTargetLabel}</span>
                    <ArrowRight
                      className="w-3 h-3 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  <span className="text-xs text-[#57534E]">Unlinked note</span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(note)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#57534E] hover:text-[#1B365D] rounded hover:bg-[#F2EDE4] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  {confirmDeleteId === note.id ? (
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteNote(note.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-1 font-semibold text-red-700 bg-red-50 border border-red-200 rounded cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-1.5 py-1 text-[#57534E] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(note.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#57534E] hover:text-red-700 rounded hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
