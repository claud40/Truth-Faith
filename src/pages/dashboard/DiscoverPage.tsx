import { useMemo, useState } from 'react';
import { BookOpen, Calendar, Search, X } from 'lucide-react';
import { ContentCard } from '../../components/ContentCard';
import { LearningResource, UserProfile } from '../../types/platform';

interface DiscoverPageProps {
  resources: LearningResource[];
  categories: string[];
  profile: UserProfile;
  savedResourceIds: string[];
  onToggleSaveResource: (id: string) => void;
  onReadResource: (resource: LearningResource) => void;
}

type BrowseSortMode = 'latest' | 'popular' | 'recommended';
type DateFilter = 'all' | '30d' | '90d' | '2026';

export function DiscoverPage({
  resources,
  categories,
  profile,
  savedResourceIds,
  onToggleSaveResource,
  onReadResource,
}: DiscoverPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [browseMode, setBrowseMode] = useState<BrowseSortMode>('latest');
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
        item.tags.some((tag) => tag.toLowerCase().includes(query));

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
      if (browseMode === 'popular') {
        const aScore =
          (a.popularSample ? 3 : 0) +
          (savedResourceIds.includes(a.id) ? 2 : 0) +
          (a.comments?.length || 0);
        const bScore =
          (b.popularSample ? 3 : 0) +
          (savedResourceIds.includes(b.id) ? 2 : 0) +
          (b.comments?.length || 0);
        if (bScore !== aScore) return bScore - aScore;
      }

      if (browseMode === 'recommended') {
        const aMatch =
          profile.interests.includes(a.category) ||
          a.tags.some((tag) => profile.interests.includes(tag))
            ? 1
            : 0;
        const bMatch =
          profile.interests.includes(b.category) ||
          b.tags.some((tag) => profile.interests.includes(tag))
            ? 1
            : 0;
        if (bMatch !== aMatch) return bMatch - aMatch;
      }

      return b.publishedAt.localeCompare(a.publishedAt);
    });
  }, [
    publishedResources,
    selectedCategory,
    searchQuery,
    dateFilter,
    browseMode,
    savedResourceIds,
    profile.interests,
  ]);

  return (
    <div className="space-y-8">
      <header className="space-y-2 pb-6 border-b border-[#E5DFD3]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
          Discover
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
          Christian articles, teachings, and learning resources
        </h1>
        <p className="text-sm sm:text-base text-[#57534E] max-w-2xl">
          Search by title or keywords, filter by topic category and publication date, or browse latest, popular, and recommended studies.
        </p>
      </header>

      {/* Controls Bar: Browse Mode, Search, Date Filter */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Browse Mode Tabs */}
          <div
            role="tablist"
            aria-label="Browse content by feed"
            className="inline-flex items-center gap-1 p-1 bg-[#F2EDE4] border border-[#E5DFD3] rounded-lg self-start"
          >
            {(
              [
                { id: 'latest', label: 'Latest' },
                { id: 'popular', label: 'Popular' },
                { id: 'recommended', label: 'Recommended' },
              ] as { id: BrowseSortMode; label: string }[]
            ).map((tab) => {
              const active = browseMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setBrowseMode(tab.id)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1B365D] text-[#FAF8F4]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            {/* Date Filter */}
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

            {/* Keyword Search */}
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, tags, or Scripture..."
                aria-label="Search title, keywords, or Scripture"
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

        {/* Expandable Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter resources by category"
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
                    : 'bg-[#FFFFFF] border border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-[#57534E] tabular-nums">
        Showing {filteredResources.length} of {publishedResources.length} published resources
      </p>

      {filteredResources.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-12 text-center space-y-4">
          <BookOpen className="w-8 h-8 text-[#9A6B2F] mx-auto" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
            No published resources match these filters
          </h2>
          <p className="text-sm text-[#57534E] max-w-md mx-auto">
            Try resetting your category, date window, or keyword search to browse all published Truth &amp; Faith articles.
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
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((item) => (
            <ContentCard
              key={item.id}
              resource={item}
              isSaved={savedResourceIds.includes(item.id)}
              onReadMore={onReadResource}
              onToggleSave={onToggleSaveResource}
            />
          ))}
        </div>
      )}
    </div>
  );
}
