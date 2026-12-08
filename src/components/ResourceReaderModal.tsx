import { useEffect } from 'react';
import { X, BookOpen, Bookmark, BookmarkCheck } from 'lucide-react';
import { LearningResource } from '../types/platform';
import { EditorialImage } from './EditorialImage';
import { RichContentRenderer } from './RichContentRenderer';

interface ResourceReaderModalProps {
  resource: LearningResource | null;
  onClose: () => void;
  isSaved?: boolean;
  onToggleSave?: (resourceId: string) => void;
}

export function ResourceReaderModal({
  resource,
  onClose,
  isSaved = false,
  onToggleSave,
}: ResourceReaderModalProps) {
  useEffect(() => {
    if (!resource) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resource, onClose]);

  if (!resource) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-reader-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 sm:px-8 py-4 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E5DFD3]">
          <div className="flex items-center gap-2 text-xs text-[#57534E] truncate">
            <BookOpen className="w-4 h-4 text-[#9A6B2F] shrink-0" aria-hidden="true" />
            <span className="font-medium text-[#1B365D] truncate">{resource.category}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">{resource.scriptureReference}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">{resource.readTime}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(resource.id)}
                aria-pressed={isSaved}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] ${
                  isSaved
                    ? 'bg-[#F2EDE4] border-[#9A6B2F]/50 text-[#1B365D]'
                    : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5 text-[#9A6B2F]" aria-hidden="true" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
              aria-label="Close reading view"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <article className="px-6 sm:px-10 py-8 sm:py-10">
          <header className="space-y-4 pb-6 border-b border-[#E5DFD3]">
            <h2
              id="resource-reader-title"
              className="font-serif text-2xl sm:text-4xl font-semibold text-[#1C1917] leading-tight text-balance"
            >
              {resource.title}
            </h2>
            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed">
              {resource.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] pt-1">
              <span className="font-semibold text-[#1C1917]">{resource.author}</span>
              <span aria-hidden="true">·</span>
              <span>{resource.authorRole}</span>
              <span aria-hidden="true">·</span>
              <span>{resource.publishedDate}</span>
            </div>
          </header>

          {resource.imageSrc && (
            <figure className="my-8">
              <EditorialImage
                src={resource.imageSrc}
                alt={resource.imageAlt || resource.title}
                fallbackTitle={resource.title}
                className="w-full aspect-[4/3] object-cover rounded-lg border border-[#E5DFD3]"
              />
              {resource.imageCaption && (
                <figcaption className="mt-2.5 text-xs font-serif italic text-[#57534E]">
                  {resource.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          <div className="mt-8">
            <RichContentRenderer content={resource.richContent} enableDropCap />
          </div>

          {/* Reflection Questions */}
          <section className="mt-10 pt-8 border-t border-[#E5DFD3]">
            <h3 className="font-serif text-xl font-semibold text-[#1C1917] mb-4">
              Questions for Reflection &amp; Discussion
            </h3>
            <ol className="space-y-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
              {resource.reflectionPrompts.map((prompt, index) => (
                <li key={index} className="flex gap-3">
                  <span className="font-serif font-semibold text-[#9A6B2F] tabular-nums shrink-0">
                    0{index + 1}.
                  </span>
                  <span>{prompt}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-10 pt-6 border-t border-[#E5DFD3] flex items-center justify-between gap-4">
            {onToggleSave ? (
              <button
                type="button"
                onClick={() => onToggleSave(resource.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[#E5DFD3] bg-[#FFFFFF] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] transition-colors cursor-pointer"
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
                    <span>Saved in Library</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" aria-hidden="true" />
                    <span>Save to Library</span>
                  </>
                )}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
            >
              Done Reading
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
