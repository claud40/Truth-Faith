import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Calendar, Search, X } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage';
import { LearningResource } from '../types/platform';

interface ExplorePageProps {
  resources: LearningResource[];
  categories: string[];
  onSelectResource: (resource: LearningResource) => void;
}

type DateFilter = 'all' | '30d' | '90d' | '2026';
type SortMode = 'latest' | 'popular';

export function ExplorePage({
  resources,
  categories,
  onSelectResource,
}: ExplorePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('latest');
  const [searchQuery, setSearchQuery] = useState('');

  const publishedResources = useMemo(
    () => resources.filter((item) => item.status === 'Published'),
    [resources]
  );

  const filteredResources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const referenceNow = new Date('2026-12-08').getTime();

    const filtered = publishedResources.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.scriptureReference.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query) ||
        item.tags.some((t) => t.toLowerCase().includes(query));

      let matchesDate = true;
      if (dateFilter !== 'all') {
        const itemTime = new Date(item.publishedAt).getTime();
        const diffDays = (referenceNow - itemTime) / (1000 * 60 * 60 * 24);
        if (dateFilter === '30d') {
          matchesDate = diffDays <= 30;
        } else if (dateFilter === '90d') {
          matchesDate = diffDays <= 90;
        } else if (dateFilter === '2026') {
          matchesDate = item.publishedAt.startsWith('2026');
        }
      }

      return matchesCategory && matchesQuery && matchesDate;
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === 'popular') {
        const aScore = (a.popularSample ? 2 : 0) + (a.comments?.length || 0);
        const bScore = (b.popularSample ? 2 : 0) + (b.comments?.length || 0);
        if (bScore !== aScore) return bScore - aScore;
      }
      return b.publishedAt.localeCompare(a.publishedAt);
    });
  }, [publishedResources, selectedCategory, searchQuery, dateFilter, sortMode]);

  return (
    <div className="bg-[#FAF8F4] min-h-[75vh]">
      {/* Page Header */}
      <section className="border-b border-[#E5DFD3] bg-[#F2EDE4]/50 py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Explore Library
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1C1917] leading-tight text-balance max-w-3xl">
            Discover Bible studies, devotionals, and Christian teaching
          </h1>
          <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-2xl">
            Read thoughtful Scripture reflections, historical essays, apologetics, and practical teachings curated to encourage spiritual growth.
          </p>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="border-b border-[#E5DFD3] bg-[#FAF8F4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Sort published articles"
              className="inline-flex items-center gap-1 p-1 bg-[#F2EDE4] border border-[#E5DFD3] rounded-lg self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={sortMode === 'latest'}
                onClick={() => setSortMode('latest')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  sortMode === 'latest'
                    ? 'bg-[#1B365D] text-[#FAF8F4]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Latest
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sortMode === 'popular'}
                onClick={() => setSortMode('popular')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  sortMode === 'popular'
                    ? 'bg-[#1B365D] text-[#FAF8F4]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Popular
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="relative">
                <Calendar
                  className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value as DateFilter)}
                  aria-label="Filter by publication date"
                  className="w-full sm:w-44 pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                >
                  <option value="all">All Dates</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                  <option value="2026">Published in 2026</option>
                </select>
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, topic, or Scripture..."
                  aria-label="Search title, topic, or Scripture"
                  className="w-full pl-10 pr-9 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] placeholder:text-[#57534E]/70 focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917] p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter content by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {['All', ...categories].map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] ${
                    isActive
                      ? 'bg-[#1B365D] text-[#FAF8F4]'
                      : 'bg-[#F2EDE4]/70 text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between text-xs text-[#57534E]">
            <p className="tabular-nums">
              Showing {filteredResources.length} of {publishedResources.length} published resources
            </p>
          </div>

          {filteredResources.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-12 text-center space-y-4">
              <BookOpen className="w-8 h-8 text-[#9A6B2F] mx-auto" aria-hidden="true" />
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                No matching articles found
              </h2>
              <p className="text-sm text-[#57534E] max-w-md mx-auto">
                Try clearing your search term, date filter, or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setDateFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-sm font-medium bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredResources.map((item) => (
                <article
                  key={item.id}
                  className="group bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-[#9A6B2F]/70"
                >
                  <div>
                    {item.imageSrc ? (
                      <div className="overflow-hidden bg-[#F2EDE4]">
                        <EditorialImage
                          src={item.imageSrc}
                          alt={item.imageAlt || item.title}
                          fallbackTitle={item.title}
                          className="w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[4/3] bg-[#F2EDE4] border-b border-[#E5DFD3] p-6 flex flex-col justify-between">
                        <div className="flex items-center justify-between text-xs text-[#9A6B2F] font-semibold">
                          <span>{item.scriptureReference || item.category}</span>
                          <span>{item.publishedDate}</span>
                        </div>
                        <p className="font-serif italic text-xl text-[#1B365D] leading-snug">
                          &ldquo;{item.subtitle || item.title}&rdquo;
                        </p>
                      </div>
                    )}

                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                        <span className="font-semibold text-[#1B365D]">
                          {item.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.publishedDate}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.readTime}</span>
                      </div>
                      <h2 className="font-serif text-xl font-semibold text-[#1C1917] leading-snug">
                        {item.title}
                      </h2>
                      <p className="text-sm text-[#57534E] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#E5DFD3]/60 flex items-center justify-between gap-4">
                    <span className="text-xs text-[#57534E] truncate">
                      {item.author}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectResource(item)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
