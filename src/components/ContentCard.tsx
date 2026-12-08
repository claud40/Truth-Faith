import { ArrowRight, Bookmark, BookmarkCheck } from 'lucide-react';
import { LearningResource } from '../types/platform';
import { EditorialImage } from './EditorialImage';

interface ContentCardProps {
  resource: LearningResource;
  isSaved: boolean;
  onReadMore: (resource: LearningResource) => void;
  onToggleSave: (resourceId: string) => void;
  variant?: 'default' | 'featured';
}

export function ContentCard({
  resource,
  isSaved,
  onReadMore,
  onToggleSave,
  variant = 'default',
}: ContentCardProps) {
  if (variant === 'featured') {
    return (
      <article className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 bg-[#F2EDE4]">
          {resource.imageSrc ? (
            <EditorialImage
              src={resource.imageSrc}
              alt={resource.imageAlt || resource.title}
              fallbackTitle={resource.title}
              className="w-full h-full min-h-[220px] aspect-[4/3] lg:aspect-auto object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[220px] p-8 flex flex-col justify-between bg-[#F2EDE4]">
              <span className="text-xs font-semibold text-[#9A6B2F]">
                {resource.scriptureReference || resource.category}
              </span>
              <p className="font-serif italic text-2xl text-[#1B365D]">
                &ldquo;{resource.subtitle || resource.title}&rdquo;
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
              <span className="font-semibold text-[#9A6B2F]">Featured</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#1B365D]">
                {resource.category}
              </span>
              {resource.scriptureReference && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{resource.scriptureReference}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{resource.publishedDate}</span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight text-balance">
              {resource.title}
            </h3>

            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              {resource.summary}
            </p>

            {resource.tags.length > 0 && (
              <p className="text-xs text-[#57534E]">
                Topics: {resource.tags.slice(0, 4).join(' · ')}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-[#57534E]">
              <span className="font-semibold text-[#1C1917]">
                {resource.author}
              </span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span>{resource.readTime}</span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSave(resource.id)}
                aria-pressed={isSaved}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] ${
                  isSaved
                    ? 'bg-[#F2EDE4] border-[#9A6B2F]/50 text-[#1B365D]'
                    : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" aria-hidden="true" />
                    <span>Save to Library</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onReadMore(resource)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
              >
                <span>Read More</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-[#9A6B2F]/70">
      <div>
        {resource.imageSrc ? (
          <div className="overflow-hidden bg-[#F2EDE4]">
            <EditorialImage
              src={resource.imageSrc}
              alt={resource.imageAlt || resource.title}
              fallbackTitle={resource.title}
              className="w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        ) : (
          <div className="aspect-[4/3] bg-[#F2EDE4] border-b border-[#E5DFD3] p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-[#9A6B2F] font-semibold">
              <span>{resource.scriptureReference || resource.category}</span>
              <span>{resource.publishedDate}</span>
            </div>
            <p className="font-serif italic text-xl text-[#1B365D] leading-snug">
              &ldquo;{resource.subtitle || resource.title}&rdquo;
            </p>
          </div>
        )}

        <div className="p-6 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
            <span className="font-semibold text-[#1B365D]">
              {resource.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{resource.publishedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{resource.readTime}</span>
          </div>

          <h3 className="font-serif text-xl font-semibold text-[#1C1917] leading-snug">
            {resource.title}
          </h3>

          <p className="text-sm text-[#57534E] leading-relaxed">
            {resource.summary}
          </p>
        </div>
      </div>

      <div className="px-6 pb-5 pt-4 border-t border-[#E5DFD3]/70 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs text-[#57534E]">
          <span className="font-medium text-[#1C1917] truncate">
            {resource.author}
          </span>
          <span className="truncate">{resource.scriptureReference}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onReadMore(resource)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <span>Read More</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(resource.id)}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] ${
              isSaved
                ? 'bg-[#F2EDE4] border-[#9A6B2F]/50 text-[#1B365D]'
                : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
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
                <span>Save to Library</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
