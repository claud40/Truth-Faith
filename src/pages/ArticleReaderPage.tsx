import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  MessageSquare,
  Send,
  Share2,
} from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage';
import { RichContentRenderer } from '../components/RichContentRenderer';
import { LearningResource } from '../types/platform';

interface ArticleReaderPageProps {
  article: LearningResource;
  allPublishedArticles: LearningResource[];
  isSaved: boolean;
  isRead?: boolean;
  isAuthenticated: boolean;
  isPreviewMode?: boolean;
  backLabel: string;
  onBack: () => void;
  onToggleSave: (articleId: string) => void;
  onToggleRead?: (articleId: string) => void;
  onSelectArticle: (article: LearningResource) => void;
  onAddComment?: (articleId: string, body: string) => void;
  onRequireSignIn?: () => void;
}

export function ArticleReaderPage({
  article,
  allPublishedArticles,
  isSaved,
  isRead = false,
  isAuthenticated,
  isPreviewMode = false,
  backLabel,
  onBack,
  onToggleSave,
  onToggleRead,
  onSelectArticle,
  onAddComment,
  onRequireSignIn,
}: ArticleReaderPageProps) {
  const [shareCopied, setShareCopied] = useState(false);
  const [commentText, setCommentText] = useState('');

  const relatedArticles = allPublishedArticles
    .filter((candidate) => candidate.id !== article.id)
    .sort((a, b) => {
      const aScore =
        (a.category === article.category ? 2 : 0) +
        a.tags.filter((t) => article.tags.includes(t)).length;
      const bScore =
        (b.category === article.category ? 2 : 0) +
        b.tags.filter((t) => article.tags.includes(t)).length;
      return bScore - aScore;
    })
    .slice(0, 3);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#article-${article.id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${article.title} — Truth & Faith`,
          text: article.summary,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2400);
    } catch {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2400);
    }
  };

  const handleCommentSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = commentText.trim();
    if (!cleaned || !onAddComment) return;
    onAddComment(article.id, cleaned);
    setCommentText('');
  };

  const comments = article.comments ?? [];

  return (
    <div className="bg-[#FAF8F4] min-h-[80vh] py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Preview Status Ribbon (when previewing Draft / Pending) */}
        {isPreviewMode && (
          <div className="bg-[#1B365D] text-[#FAF8F4] rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-medium">
              Preview Mode · Status: <span className="text-[#D4A359] font-semibold">{article.status}</span>
            </p>
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-semibold text-[#D4A359] hover:underline cursor-pointer"
            >
              Return to Editor
            </button>
          </div>
        )}

        {/* Top Back & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] hover:text-[#1B365D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAuthenticated && onToggleRead && !isPreviewMode && (
              <button
                type="button"
                onClick={() => onToggleRead(article.id)}
                aria-pressed={isRead}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isRead
                    ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                    : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 ${isRead ? 'text-[#D4A359]' : ''}`}
                  aria-hidden="true"
                />
                <span>{isRead ? 'Read' : 'Mark as Read'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleSave(article.id)}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'bg-[#F2EDE4] border-[#9A6B2F]/60 text-[#1B365D]'
                  : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
                  <span>Saved in My Library</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  <span>Save to My Library</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium bg-[#FFFFFF] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {shareCopied ? (
                <>
                  <Check className="w-4 h-4 text-[#1B365D]" aria-hidden="true" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Article Container */}
        <article className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl px-6 sm:px-12 py-8 sm:py-12 space-y-8">
          {/* Article Header */}
          <header className="space-y-4 pb-6 border-b border-[#E5DFD3]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
              <span className="font-semibold text-[#1B365D]">
                {article.category}
              </span>
              {article.scriptureReference && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9A6B2F] font-semibold">
                    {article.scriptureReference}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{article.publishedDate}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readTime}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#1C1917] leading-[1.15] text-balance">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="text-base sm:text-xl text-[#57534E] leading-relaxed">
                {article.subtitle}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs text-[#57534E]">
              <div>
                <span className="font-semibold text-[#1C1917]">
                  {article.author}
                </span>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span>{article.authorRole}</span>
              </div>

              {article.tags.length > 0 && (
                <div className="text-xs text-[#57534E]">
                  Tags: {article.tags.join(' · ')}
                </div>
              )}
            </div>
          </header>

          {/* Featured Image */}
          {article.imageSrc && (
            <figure>
              <EditorialImage
                src={article.imageSrc}
                alt={article.imageAlt || article.title}
                fallbackTitle={article.title}
                className="w-full aspect-[16/10] object-cover rounded-lg border border-[#E5DFD3]"
              />
              {article.imageCaption && (
                <figcaption className="mt-2.5 text-xs font-serif italic text-[#57534E]">
                  {article.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          {/* Formatted Rich Article Body */}
          <div className="pt-2">
            <RichContentRenderer content={article.richContent} enableDropCap />
          </div>

          {/* Reflection Questions */}
          {article.reflectionPrompts.length > 0 && (
            <section className="pt-8 border-t border-[#E5DFD3] space-y-4">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917]">
                Questions for Reflection
              </h2>
              <ol className="space-y-3 text-sm sm:text-base text-[#57534E] leading-relaxed max-w-prose">
                {article.reflectionPrompts.map((prompt, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="font-serif font-semibold text-[#9A6B2F] tabular-nums shrink-0">
                      0{index + 1}.
                    </span>
                    <span>{prompt}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </article>

        {/* Comments Section */}
        <section
          aria-label="Article Comments"
          className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5DFD3]">
            <div className="flex items-center gap-2">
              <MessageSquare
                className="w-5 h-5 text-[#9A6B2F]"
                aria-hidden="true"
              />
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                Reader Reflections ({comments.length})
              </h2>
            </div>
            <span className="text-xs text-[#57534E]">
              Sample community preview
            </span>
          </div>

          {comments.length === 0 ? (
            <p className="text-sm text-[#57534E] italic">
              No reflections shared on this article yet. Be the first to share a thoughtful takeaway.
            </p>
          ) : (
            <div className="space-y-3">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1C1917]">
                      {comment.authorName}
                    </span>
                    <span className="text-[#57534E]">
                      {comment.authorRole} · {comment.createdAtLabel}
                    </span>
                  </div>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    {comment.body}
                  </p>
                </div>
              ))}
            </div>
          )}

          {isAuthenticated && onAddComment ? (
            <form onSubmit={handleCommentSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share a respectful reflection or question..."
                aria-label="Share a reflection"
                className="flex-1 px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] placeholder:text-[#57534E]/65 focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Post Comment</span>
              </button>
            </form>
          ) : (
            <div className="bg-[#F2EDE4]/70 border border-[#E5DFD3] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#57534E]">
                Sign in to contribute your reflection to this discussion.
              </p>
              {onRequireSignIn && (
                <button
                  type="button"
                  onClick={onRequireSignIn}
                  className="self-start sm:self-auto px-4 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In to Comment
                </button>
              )}
            </div>
          )}
        </section>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section aria-label="Related Articles" className="space-y-4 pt-2">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Related Reading
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedArticles.map((related) => (
                <button
                  key={related.id}
                  type="button"
                  onClick={() => onSelectArticle(related)}
                  className="text-left bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5 flex flex-col justify-between space-y-4 hover:border-[#9A6B2F]/70 transition-colors cursor-pointer"
                >
                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-[#1B365D]">
                      {related.category}
                    </span>
                    <h3 className="font-serif text-lg font-semibold text-[#1C1917] leading-snug">
                      {related.title}
                    </h3>
                    <p className="text-xs text-[#57534E] line-clamp-2">
                      {related.summary}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A6B2F]">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
