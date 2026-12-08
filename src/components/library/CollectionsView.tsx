import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Edit3,
  FolderOpen,
  FolderPlus,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  BibleStudyLesson,
  CommunityPost,
  LearningResource,
  PersonalCollection,
  VerseBookmark,
} from '../../types/platform';

interface CollectionsViewProps {
  collections: PersonalCollection[];
  savedResources: LearningResource[];
  savedLessons: BibleStudyLesson[];
  bookmarkedVerses: VerseBookmark[];
  savedPosts: CommunityPost[];
  onCreateCollection: (name: string, description?: string) => void;
  onRenameCollection: (collectionId: string, nextName: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  onToggleCollectionItem: (collectionId: string, itemKey: string) => void;
  onReadResource: (resource: LearningResource) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenPassage: (bookId: string, chapter: number, verse: number) => void;
  onOpenCommunity: () => void;
}

const SUGGESTED_COLLECTION_NAMES = [
  'Important Bible Studies',
  'Prophecy Studies',
  'Personal Devotionals',
  'Christian Living',
  'Topics to Study Later',
];

export function CollectionsView({
  collections,
  savedResources,
  savedLessons,
  bookmarkedVerses,
  savedPosts,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
  onToggleCollectionItem,
  onReadResource,
  onOpenLesson,
  onOpenPassage,
  onOpenCommunity,
}: CollectionsViewProps) {
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(
    collections[0]?.id || ''
  );
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDesc, setNewCollectionDesc] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showAddPicker, setShowAddPicker] = useState(false);

  const activeCollection = useMemo(() => {
    if (collections.length === 0) return null;
    return (
      collections.find((c) => c.id === selectedCollectionId) ?? collections[0]
    );
  }, [collections, selectedCollectionId]);

  const allSavableItems = useMemo(() => {
    const entries: {
      itemKey: string;
      kindLabel: string;
      title: string;
      subtitle: string;
      onOpen: () => void;
    }[] = [];

    savedResources.forEach((art) => {
      entries.push({
        itemKey: `article:${art.id}`,
        kindLabel: 'Saved Article',
        title: art.title,
        subtitle: `${art.category} · ${art.author}`,
        onOpen: () => onReadResource(art),
      });
    });

    savedLessons.forEach((lesson) => {
      entries.push({
        itemKey: `lesson:${lesson.id}`,
        kindLabel: 'Bible Study',
        title: lesson.title,
        subtitle: `${lesson.studyCategory} · ${lesson.scripturePassage}`,
        onOpen: () => onOpenLesson(lesson.id),
      });
    });

    bookmarkedVerses.forEach((bm) => {
      entries.push({
        itemKey: `verse:${bm.verseKey}`,
        kindLabel: 'Bookmarked Verse',
        title: bm.reference,
        subtitle: bm.text,
        onOpen: () => onOpenPassage(bm.bookId, bm.chapter, bm.verse),
      });
    });

    savedPosts.forEach((post) => {
      entries.push({
        itemKey: `post:${post.id}`,
        kindLabel: 'Community Post',
        title: post.title || `${post.category} Discussion`,
        subtitle: `${post.authorName} · ${post.body.slice(0, 90)}`,
        onOpen: onOpenCommunity,
      });
    });

    return entries;
  }, [
    savedResources,
    savedLessons,
    bookmarkedVerses,
    savedPosts,
    onReadResource,
    onOpenLesson,
    onOpenPassage,
    onOpenCommunity,
  ]);

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newCollectionName.trim();
    if (!trimmed) return;
    onCreateCollection(trimmed, newCollectionDesc.trim() || undefined);
    setNewCollectionName('');
    setNewCollectionDesc('');
  };

  const handleRenameSubmit = (e: FormEvent, collectionId: string) => {
    e.preventDefault();
    const trimmed = renameDraft.trim();
    if (!trimmed) return;
    onRenameCollection(collectionId, trimmed);
    setRenamingId(null);
  };

  const activeCollectionItems = useMemo(() => {
    if (!activeCollection) return [];
    return activeCollection.itemKeys
      .map((key) => allSavableItems.find((item) => item.itemKey === key))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [activeCollection, allSavableItems]);

  return (
    <div className="space-y-8">
      {/* Create Collection Panel */}
      <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-semibold text-[#1C1917] flex items-center gap-2">
            <FolderPlus
              className="w-4 h-4 text-[#9A6B2F]"
              aria-hidden="true"
            />
            <span>Create a Personal Study Collection</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E]">
            Organize saved articles, Bible studies, bookmarked verses, and community discussions into topic folders. Deleting a collection never deletes your original saved items.
          </p>
        </div>

        <form
          onSubmit={handleCreateSubmit}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-5 space-y-1">
            <label
              htmlFor="new-collection-name"
              className="block text-xs font-medium text-[#1C1917]"
            >
              Collection Name
            </label>
            <input
              id="new-collection-name"
              type="text"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              placeholder="e.g. Important Bible Studies"
              className="w-full px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            />
          </div>
          <div className="md:col-span-5 space-y-1">
            <label
              htmlFor="new-collection-desc"
              className="block text-xs font-medium text-[#1C1917]"
            >
              Description (Optional)
            </label>
            <input
              id="new-collection-desc"
              type="text"
              value={newCollectionDesc}
              onChange={(e) => setNewCollectionDesc(e.target.value)}
              placeholder="Short study focus note..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full px-4 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
            >
              Create
            </button>
          </div>
        </form>

        {/* Suggested Quick Templates */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[#57534E]">Quick-create examples:</span>
          {SUGGESTED_COLLECTION_NAMES.filter(
            (name) =>
              !collections.some(
                (c) => c.name.toLowerCase() === name.toLowerCase()
              )
          ).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onCreateCollection(preset)}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF8F4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] font-medium cursor-pointer"
            >
              <Plus className="w-3 h-3" aria-hidden="true" />
              <span>{preset}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Collections List + Selected Collection Browser */}
      {collections.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-10 text-center space-y-2">
          <FolderOpen
            className="w-7 h-7 text-[#9A6B2F] mx-auto"
            aria-hidden="true"
          />
          <p className="font-serif text-xl font-semibold text-[#1C1917]">
            No personal collections created yet
          </p>
          <p className="text-sm text-[#57534E] max-w-md mx-auto">
            Create a collection above or click one of the quick examples to start grouping your saved Christian resources.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Collection Folders */}
          <aside className="lg:col-span-4 space-y-2.5">
            {collections.map((col) => {
              const isSelected = activeCollection?.id === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => {
                    setSelectedCollectionId(col.id);
                    setRenamingId(null);
                    setConfirmDeleteId(null);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                      : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#1C1917] hover:border-[#9A6B2F]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-base font-semibold truncate">
                      {col.name}
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums shrink-0 ${
                        isSelected ? 'text-[#D4A359]' : 'text-[#9A6B2F]'
                      }`}
                    >
                      {col.itemKeys.length}{' '}
                      {col.itemKeys.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  {col.description && (
                    <p
                      className={`text-xs mt-1 line-clamp-2 ${
                        isSelected ? 'text-[#FAF8F4]/75' : 'text-[#57534E]'
                      }`}
                    >
                      {col.description}
                    </p>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Right: Active Collection Details */}
          {activeCollection && (
            <section className="lg:col-span-8 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5DFD3]">
                {renamingId === activeCollection.id ? (
                  <form
                    onSubmit={(e) =>
                      handleRenameSubmit(e, activeCollection.id)
                    }
                    className="flex flex-wrap items-center gap-2 flex-1"
                  >
                    <input
                      type="text"
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      className="flex-1 min-w-[200px] px-3 py-1.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg cursor-pointer"
                    >
                      Save Name
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenamingId(null)}
                      className="px-2.5 py-1.5 text-xs text-[#57534E] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="space-y-1">
                    <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                      {activeCollection.name}
                    </h3>
                    {activeCollection.description && (
                      <p className="text-sm text-[#57534E]">
                        {activeCollection.description}
                      </p>
                    )}
                    <p className="text-xs text-[#57534E]">
                      Created {activeCollection.createdAtLabel} ·{' '}
                      {activeCollectionItems.length} saved{' '}
                      {activeCollectionItems.length === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddPicker((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {showAddPicker ? 'Done Adding' : 'Add Saved Items'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(activeCollection.id);
                      setRenameDraft(activeCollection.name);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Rename</span>
                  </button>

                  {confirmDeleteId === activeCollection.id ? (
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCollection(activeCollection.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1.5 font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer"
                      >
                        Delete Folder
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 text-[#57534E] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(activeCollection.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#E5DFD3] text-[#57534E] hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Picker to Add/Remove Saved Materials */}
              {showAddPicker && (
                <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                    Select Saved Content to Include in &ldquo;
                    {activeCollection.name}&rdquo;
                  </p>
                  {allSavableItems.length === 0 ? (
                    <p className="text-xs text-[#57534E]">
                      Save an article, Bible study, verse, or community post first so you can organize it into this collection.
                    </p>
                  ) : (
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                      {allSavableItems.map((item) => {
                        const included = activeCollection.itemKeys.includes(
                          item.itemKey
                        );
                        return (
                          <button
                            key={item.itemKey}
                            type="button"
                            onClick={() =>
                              onToggleCollectionItem(
                                activeCollection.id,
                                item.itemKey
                              )
                            }
                            className={`w-full text-left p-2.5 rounded-lg border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                              included
                                ? 'bg-[#F2EDE4] border-[#9A6B2F]/60'
                                : 'bg-[#FFFFFF] border-[#E5DFD3] hover:bg-[#FAF8F4]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold text-[#9A6B2F]">
                                {item.kindLabel}
                              </p>
                              <p className="text-xs font-semibold text-[#1C1917] truncate">
                                {item.title}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-semibold shrink-0 inline-flex items-center gap-1 ${
                                included ? 'text-[#1B365D]' : 'text-[#57534E]'
                              }`}
                            >
                              {included ? (
                                <>
                                  <Check
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>In Collection</span>
                                </>
                              ) : (
                                '+ Add'
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Collection Contents */}
              {activeCollectionItems.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <p className="text-sm text-[#57534E]">
                    This collection has no items yet. Click &ldquo;Add Saved Items&rdquo; above or assign items from your Saved tab.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#E5DFD3]">
                  {activeCollectionItems.map((item) => (
                    <div
                      key={item.itemKey}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-semibold text-[#9A6B2F]">
                          {item.kindLabel}
                        </p>
                        <p className="font-serif text-base font-semibold text-[#1C1917] truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#57534E] line-clamp-1">
                          {item.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onToggleCollectionItem(
                              activeCollection.id,
                              item.itemKey
                            )
                          }
                          className="px-2.5 py-1.5 text-xs text-[#57534E] hover:text-red-700 border border-[#E5DFD3] rounded-lg hover:bg-red-50 cursor-pointer"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={item.onOpen}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#F2EDE4] text-[#1B365D] rounded-lg hover:bg-[#E5DFD3] cursor-pointer"
                        >
                          <span>Open</span>
                          <ArrowRight
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
