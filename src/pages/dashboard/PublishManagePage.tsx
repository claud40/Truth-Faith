import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  FolderPlus,
  Lock,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { RichTextEditor } from '../../components/RichTextEditor';
import { CURATED_FEATURED_IMAGES } from '../../data/platformContent';
import {
  LearningResource,
  PublicationStatus,
  UserProfile,
} from '../../types/platform';

interface PublishManagePageProps {
  profile: UserProfile;
  articles: LearningResource[];
  categories: string[];
  onSaveArticle: (article: LearningResource) => void;
  onReviewArticle: (
    articleId: string,
    nextStatus: Extract<
      PublicationStatus,
      'Published' | 'Needs Revision' | 'Rejected'
    >,
    reviewNotes?: string
  ) => void;
  onPreviewArticle: (article: LearningResource) => void;
  onAddCategory: (categoryName: string) => void;
}

type StudioTab = 'my-content' | 'editor' | 'editorial';

function getStatusTextStyle(status: PublicationStatus): string {
  switch (status) {
    case 'Published':
      return 'text-[#14532D] bg-[#F0FDF4] border-[#BBF7D0]';
    case 'Pending Review':
      return 'text-[#1B365D] bg-[#F2EDE4] border-[#E5DFD3]';
    case 'Needs Revision':
      return 'text-[#78350F] bg-[#FFFBEB] border-[#FDE68A]';
    case 'Rejected':
      return 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]';
    default:
      return 'text-[#57534E] bg-[#FAF8F4] border-[#E5DFD3]';
  }
}

export function PublishManagePage({
  profile,
  articles,
  categories,
  onSaveArticle,
  onReviewArticle,
  onPreviewArticle,
  onAddCategory,
}: PublishManagePageProps) {
  const isOrdinaryMember =
    profile.role === 'registered_user' || profile.role === 'guest';
  const isEditorOrAdmin =
    profile.role === 'editor' || profile.role === 'administrator';
  const canManageCategories = profile.role === 'administrator';

  const [activeTab, setActiveTab] = useState<StudioTab>('my-content');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Publishing Form State
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Bible Studies');
  const [scriptureReference, setScriptureReference] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [authorName, setAuthorName] = useState(profile.name);
  const [authorRole, setAuthorRole] = useState(profile.roleLabel);
  const [featuredImageSrc, setFeaturedImageSrc] = useState(
    CURATED_FEATURED_IMAGES[0].src
  );
  const [featuredImageCaption, setFeaturedImageCaption] = useState('');
  const [richContent, setRichContent] = useState('');
  const [desiredStatus, setDesiredStatus] =
    useState<PublicationStatus>('Draft');
  const [formError, setFormError] = useState<string | null>(null);
  const [formNotice, setFormNotice] = useState<string | null>(null);

  // Editorial Review & Categories State
  const [reviewFeedbackMap, setReviewFeedbackMap] = useState<
    Record<string, string>
  >({});
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryNotice, setCategoryNotice] = useState<string | null>(null);

  const myArticles = useMemo(
    () => articles.filter((a) => a.authorId === profile.id),
    [articles, profile.id]
  );

  const otherContributorsArticles = useMemo(
    () =>
      articles.filter(
        (a) => a.authorId !== profile.id && a.status === 'Published'
      ),
    [articles, profile.id]
  );

  const reviewQueueArticles = useMemo(
    () =>
      articles.filter(
        (a) =>
          a.status === 'Pending Review' ||
          a.status === 'Needs Revision' ||
          a.status === 'Rejected'
      ),
    [articles]
  );

  const pendingCount = articles.filter(
    (a) => a.status === 'Pending Review'
  ).length;

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setSummary('');
    setCategory(categories[0] || 'Bible Studies');
    setScriptureReference('');
    setTagsInput('');
    setAuthorName(profile.name);
    setAuthorRole(profile.roleLabel);
    setFeaturedImageSrc(CURATED_FEATURED_IMAGES[0].src);
    setFeaturedImageCaption('');
    setRichContent('');
    setDesiredStatus('Draft');
    setFormError(null);
  };

  const handleStartNew = () => {
    resetForm();
    setFormNotice(null);
    setActiveTab('editor');
  };

  const handleEditOwnArticle = (article: LearningResource) => {
    // Enforce strict ownership rule: ordinary users and contributors cannot edit another contributor's work
    if (article.authorId !== profile.id) {
      return;
    }
    setEditingId(article.id);
    setTitle(article.title);
    setSubtitle(article.subtitle);
    setSummary(article.summary);
    setCategory(article.category);
    setScriptureReference(article.scriptureReference);
    setTagsInput(article.tags.join(', '));
    setAuthorName(article.author);
    setAuthorRole(article.authorRole);
    setFeaturedImageSrc(article.imageSrc || '');
    setFeaturedImageCaption(article.imageCaption || '');
    setRichContent(article.richContent);
    setDesiredStatus(article.status);
    setFormError(null);
    setFormNotice(null);
    setActiveTab('editor');
  };

  const buildArticlePayload = (
    overrideStatus?: PublicationStatus
  ): LearningResource | null => {
    if (!title.trim() || !summary.trim() || !richContent.trim()) {
      setFormError(
        'Please complete the article title, short description, and main content.'
      );
      return null;
    }
    setFormError(null);

    const statusToSave = overrideStatus ?? desiredStatus;
    const todayIso = '2026-12-08';
    const wordCount = richContent.trim().split(/\s+/).length;
    const estMinutes = Math.max(2, Math.ceil(wordCount / 180));
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const existing = editingId
      ? articles.find((a) => a.id === editingId)
      : undefined;

    return {
      id: existing?.id || `article-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || summary.trim(),
      summary: summary.trim(),
      category,
      tags: parsedTags.length > 0 ? parsedTags : [category],
      authorId: profile.id,
      author: authorName.trim() || profile.name,
      authorRole: authorRole.trim() || profile.roleLabel,
      readTime: `${estMinutes} min read`,
      scriptureReference: scriptureReference.trim(),
      publishedDate:
        statusToSave === 'Published' ? 'December 2026' : statusToSave,
      publishedAt: existing?.publishedAt || todayIso,
      status: statusToSave,
      reviewNotes:
        statusToSave === 'Pending Review' ? undefined : existing?.reviewNotes,
      imageSrc: featuredImageSrc.trim() || undefined,
      imageAlt: featuredImageSrc.trim() ? title.trim() : undefined,
      imageCaption: featuredImageCaption.trim() || undefined,
      richContent,
      reflectionPrompts: existing?.reflectionPrompts || [],
      comments: existing?.comments || [],
    };
  };

  const handleSaveSubmission = (targetStatus: PublicationStatus) => {
    const payload = buildArticlePayload(targetStatus);
    if (!payload) return;
    onSaveArticle(payload);
    setEditingId(payload.id);
    setDesiredStatus(payload.status);
    setFormNotice(
      targetStatus === 'Draft'
        ? 'Draft saved to My Content.'
        : targetStatus === 'Pending Review'
          ? 'Submitted for editorial review.'
          : 'Article published to Discover and Explore.'
    );
    setActiveTab('my-content');
  };

  const handlePreviewDraft = () => {
    const payload = buildArticlePayload(desiredStatus);
    if (!payload) return;
    onPreviewArticle(payload);
  };

  const handleSubmitCategory = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newCategoryName.trim();
    if (!cleaned) return;
    if (
      categories.some((c) => c.toLowerCase() === cleaned.toLowerCase())
    ) {
      setCategoryNotice('That category already exists.');
      return;
    }
    onAddCategory(cleaned);
    setNewCategoryName('');
    setCategoryNotice(`Added "${cleaned}" to platform categories.`);
    window.setTimeout(() => setCategoryNotice(null), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header & Role Preview Switcher */}
      <header className="space-y-5 pb-6 border-b border-[#E5DFD3]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
              Content Publishing &amp; Editorial Management
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
              Write, manage, and review Christian content
            </h1>
            <p className="text-sm sm:text-base text-[#57534E]">
              Authorized contributors can compose formatted articles, save drafts, and submit teachings for editorial review.
            </p>
          </div>

          {!isOrdinaryMember && (
            <button
              type="button"
              onClick={handleStartNew}
              className="self-start lg:self-auto inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Write New Article</span>
            </button>
          )}
        </div>

        {/* Server-Verified RBAC Role Banner */}
        <div className="bg-[#F2EDE4]/70 border border-[#E5DFD3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#1C1917]">
            <ShieldCheck className="w-4 h-4 text-[#9A6B2F] shrink-0" aria-hidden="true" />
            <span>
              Verified Account Role:{' '}
              <strong className="text-[#1B365D]">{profile.roleLabel}</strong>
            </span>
          </div>
          <span className="text-xs text-[#57534E]">
            Permissions enforced by backend role-based access control
          </span>
        </div>
      </header>

      {/* Ordinary Member Permission Notice */}
      {isOrdinaryMember ? (
        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#F2EDE4] text-[#1B365D] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Contributor role required for publishing
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Registered User accounts can read published articles, join Community discussions, save studies to My Library, and manage personal notes. Only accounts assigned the <strong>Contributor</strong>, <strong>Editor</strong>, or <strong>Administrator</strong> role by an administrator can submit or review articles.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Studio Tabs */}
          <div
            role="tablist"
            aria-label="Publishing and management sections"
            className="flex flex-wrap items-center gap-2 border-b border-[#E5DFD3] pb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'my-content'}
              onClick={() => setActiveTab('my-content')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'my-content'
                  ? 'bg-[#1B365D] text-[#FAF8F4]'
                  : 'bg-[#FFFFFF] border border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              My Content ({myArticles.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'editor'}
              onClick={() => setActiveTab('editor')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-[#1B365D] text-[#FAF8F4]'
                  : 'bg-[#FFFFFF] border border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {editingId ? 'Edit Article' : 'Write Article'}
            </button>
            {isEditorOrAdmin && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'editorial'}
                onClick={() => setActiveTab('editorial')}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'editorial'
                    ? 'bg-[#1B365D] text-[#FAF8F4]'
                    : 'bg-[#FFFFFF] border border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Editorial Review ({pendingCount} pending)
              </button>
            )}
          </div>

          {formNotice && activeTab === 'my-content' && (
            <div
              role="status"
              className="bg-[#F2EDE4] border border-[#E5DFD3] rounded-lg px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#1B365D]"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
                <span>{formNotice}</span>
              </span>
              <button
                type="button"
                onClick={() => setFormNotice(null)}
                className="text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* TAB 1: MY CONTENT */}
          {activeTab === 'my-content' && (
            <div className="space-y-8">
              <section className="space-y-4">
                <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                  Your Drafts, Submissions &amp; Published Articles
                </h2>

                {myArticles.length === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-10 text-center space-y-4">
                    <FileText
                      className="w-8 h-8 text-[#9A6B2F] mx-auto"
                      aria-hidden="true"
                    />
                    <div className="space-y-1.5 max-w-md mx-auto">
                      <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                        You have not created any articles yet
                      </h3>
                      <p className="text-sm text-[#57534E]">
                        Start writing a study guide, devotional, or teaching to save as a draft or submit for review.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleStartNew}
                      className="px-4 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                    >
                      Write Your First Article
                    </button>
                  </div>
                ) : (
                  <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
                    {myArticles.map((article) => (
                      <div
                        key={article.id}
                        className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-2 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2.5 text-xs">
                            <span
                              className={`px-2.5 py-0.5 rounded border font-semibold ${getStatusTextStyle(
                                article.status
                              )}`}
                            >
                              {article.status}
                            </span>
                            <span className="font-semibold text-[#1B365D]">
                              {article.category}
                            </span>
                            <span aria-hidden="true" className="text-[#57534E]">
                              ·
                            </span>
                            <span className="text-[#57534E]">
                              {article.publishedAt}
                            </span>
                          </div>

                          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917]">
                            {article.title}
                          </h3>
                          <p className="text-sm text-[#57534E]">
                            {article.summary}
                          </p>

                          {article.reviewNotes && (
                            <p className="text-xs bg-[#FFFBEB] border border-[#FDE68A] text-[#78350F] rounded-lg px-3 py-2">
                              <strong>Editorial Note:</strong>{' '}
                              {article.reviewNotes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onPreviewArticle(article)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Preview</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditOwnArticle(article)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          {(article.status === 'Draft' ||
                            article.status === 'Needs Revision') && (
                            <button
                              type="button"
                              onClick={() => {
                                onSaveArticle({
                                  ...article,
                                  status: 'Pending Review',
                                  publishedDate: 'Pending Review',
                                });
                                setFormNotice(
                                  `"${article.title}" submitted for editorial review.`
                                );
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Submit for Review</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Read-only protection view for other contributors' articles */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
                    Other Contributors&apos; Published Articles (Read-Only)
                  </h2>
                  <span className="text-xs text-[#57534E]">
                    Editing restricted to article owner
                  </span>
                </div>
                <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
                  {otherContributorsArticles.slice(0, 4).map((article) => (
                    <div
                      key={article.id}
                      className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-base font-medium text-[#1C1917] truncate">
                          {article.title}
                        </p>
                        <p className="text-xs text-[#57534E]">
                          {article.author} · {article.category} ·{' '}
                          {article.publishedDate}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onPreviewArticle(article)}
                          className="px-3 py-1.5 text-xs font-medium text-[#1B365D] border border-[#E5DFD3] bg-[#FFFFFF] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                        >
                          Read
                        </button>
                        <span
                          className="inline-flex items-center gap-1 text-xs text-[#57534E] px-2.5 py-1.5"
                          title="Contributors cannot edit articles belonging to other authors"
                        >
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          <span>Locked</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: WRITE / EDIT ARTICLE */}
          {activeTab === 'editor' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveSubmission(desiredStatus);
              }}
              className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5DFD3]">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                    {editingId ? 'Edit Article' : 'Compose New Christian Content'}
                  </h2>
                  <p className="text-xs text-[#57534E]">
                    Save as a draft at any time, preview the full reading layout, or submit for editorial review.
                  </p>
                </div>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-medium text-[#57534E] hover:text-[#1B365D] cursor-pointer"
                  >
                    Start Fresh Draft
                  </button>
                )}
              </div>

              {formError && (
                <p className="text-xs sm:text-sm text-red-700 font-medium bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2 space-y-1.5">
                  <label
                    htmlFor="pub-title"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Content Title *
                  </label>
                  <input
                    id="pub-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Walking in Peace: Reflections on Philippians 4"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pub-subtitle"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Subtitle
                  </label>
                  <input
                    id="pub-subtitle"
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="A concise secondary line for readers"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pub-scripture"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Scripture Reference
                  </label>
                  <input
                    id="pub-scripture"
                    type="text"
                    value={scriptureReference}
                    onChange={(e) => setScriptureReference(e.target.value)}
                    placeholder="e.g. Philippians 4:4–9"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label
                    htmlFor="pub-summary"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Short Description *
                  </label>
                  <textarea
                    id="pub-summary"
                    rows={2}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Summarize the key message and purpose of this article in 1–2 sentences..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pub-category"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Content Category
                  </label>
                  <select
                    id="pub-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pub-tags"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Relevant Tags (comma-separated)
                  </label>
                  <input
                    id="pub-tags"
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="e.g. Peace, Prayer, Philippians"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pub-image"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Featured Image
                  </label>
                  <select
                    id="pub-image"
                    value={featuredImageSrc}
                    onChange={(e) => setFeaturedImageSrc(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  >
                    <option value="">No Featured Image (Typographic Cover)</option>
                    {CURATED_FEATURED_IMAGES.map((img) => (
                      <option key={img.src} value={img.src}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pub-image-caption"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Image Caption (Optional)
                  </label>
                  <input
                    id="pub-image-caption"
                    type="text"
                    value={featuredImageCaption}
                    onChange={(e) => setFeaturedImageCaption(e.target.value)}
                    placeholder="e.g. Morning light over open Scripture"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pub-author"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Author Name
                  </label>
                  <input
                    id="pub-author"
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pub-author-role"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Author Description / Role
                  </label>
                  <input
                    id="pub-author-role"
                    type="text"
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
              </div>

              {/* Rich Text Editor */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-[#1C1917]">
                  Main Article Content *
                </label>
                <RichTextEditor
                  value={richContent}
                  onChange={setRichContent}
                  availableImages={CURATED_FEATURED_IMAGES}
                />
              </div>

              {/* Action Row */}
              <div className="pt-4 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePreviewDraft}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] transition-colors cursor-pointer"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>Preview Article</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSaveSubmission('Draft')}
                    className="px-4 py-2.5 text-sm font-medium bg-[#F2EDE4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#E5DFD3]/70 transition-colors cursor-pointer"
                  >
                    Save Draft
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveSubmission('Pending Review')}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Submit for Review</span>
                  </button>

                  {isEditorOrAdmin && (
                    <button
                      type="button"
                      onClick={() => handleSaveSubmission('Published')}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-[#9A6B2F] text-[#FAF8F4] rounded-lg hover:bg-[#7f5724] transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Publish Directly</span>
                    </button>
                  )}
                </div>
              </div>
            </form>
          )}

          {/* TAB 3: EDITORIAL REVIEW & CATEGORIES (Editor / Administrator) */}
          {activeTab === 'editorial' && isEditorOrAdmin && (
            <div className="space-y-8">
              {/* Review Queue */}
              <section className="space-y-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                    Editorial Review Queue
                  </h2>
                  <p className="text-sm text-[#57534E]">
                    Approve submissions to publish them immediately to Discover and Explore, return them with revision notes, or decline.
                  </p>
                </div>

                {reviewQueueArticles.length === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-10 text-center space-y-2">
                    <CheckCircle2
                      className="w-8 h-8 text-[#9A6B2F] mx-auto"
                      aria-hidden="true"
                    />
                    <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                      Review queue is clear
                    </h3>
                    <p className="text-sm text-[#57534E]">
                      All submitted articles have been reviewed.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviewQueueArticles.map((submission) => (
                      <div
                        key={submission.id}
                        className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`px-2.5 py-0.5 rounded border font-semibold ${getStatusTextStyle(
                                  submission.status
                                )}`}
                              >
                                {submission.status}
                              </span>
                              <span className="font-semibold text-[#1B365D]">
                                {submission.category}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#57534E]">
                                By {submission.author}
                              </span>
                            </div>
                            <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                              {submission.title}
                            </h3>
                            <p className="text-sm text-[#57534E]">
                              {submission.summary}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onPreviewArticle(submission)}
                            className="self-start inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] shrink-0 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Inspect Full Article</span>
                          </button>
                        </div>

                        <div className="pt-3 border-t border-[#E5DFD3] flex flex-col md:flex-row md:items-center gap-3">
                          <input
                            type="text"
                            value={
                              reviewFeedbackMap[submission.id] ??
                              submission.reviewNotes ??
                              ''
                            }
                            onChange={(e) =>
                              setReviewFeedbackMap((prev) => ({
                                ...prev,
                                [submission.id]: e.target.value,
                              }))
                            }
                            placeholder="Optional editorial feedback for contributor..."
                            aria-label={`Editorial note for ${submission.title}`}
                            className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                          />

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                onReviewArticle(
                                  submission.id,
                                  'Published',
                                  reviewFeedbackMap[submission.id]
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Approve &amp; Publish</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onReviewArticle(
                                  submission.id,
                                  'Needs Revision',
                                  reviewFeedbackMap[submission.id] ||
                                    'Please expand Scripture context and clarity before resubmitting.'
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#FFFBEB] border border-[#FDE68A] text-[#78350F] rounded-lg hover:bg-[#FEF3C7] cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Return for Revision</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onReviewArticle(
                                  submission.id,
                                  'Rejected',
                                  reviewFeedbackMap[submission.id] ||
                                    'Submission declined by editorial review.'
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-lg hover:bg-[#FEE2E2] cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Expandable Category Management (Administrator only) */}
              {canManageCategories && (
              <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 sm:p-8 space-y-5">
                <div className="space-y-1">
                  <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                    Manage Content Categories
                  </h2>
                  <p className="text-sm text-[#57534E]">
                    Introduce additional Christian content categories. New categories appear immediately across Discover, Explore, and Publishing forms.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmitCategory}
                  className="flex flex-col sm:flex-row gap-3 max-w-lg"
                >
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g. Missions & Outreach"
                    aria-label="New category name"
                    className="flex-1 px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4" aria-hidden="true" />
                    <span>Add Category</span>
                  </button>
                </form>

                {categoryNotice && (
                  <p className="text-xs font-medium text-[#1B365D]">
                    {categoryNotice}
                  </p>
                )}

                <div className="pt-2 border-t border-[#E5DFD3]">
                  <p className="text-xs font-semibold text-[#57534E] mb-2">
                    Active Categories ({categories.length}):
                  </p>
                  <p className="text-sm text-[#1C1917] leading-relaxed">
                    {categories.join(' · ')}
                  </p>
                </div>
              </section>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
