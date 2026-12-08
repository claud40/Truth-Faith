import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE, PURPOSE_PILLARS } from '../data/platformContent';
import { LearningResource, PageRoute } from '../types/platform';
import { EditorialImage } from '../components/EditorialImage';

interface HomePageProps {
  resources: LearningResource[];
  onNavigate: (page: PageRoute) => void;
  onSelectResource: (resource: LearningResource) => void;
}

export function HomePage({
  resources,
  onNavigate,
  onSelectResource,
}: HomePageProps) {
  const published = resources.filter((r) => r.status === 'Published');
  const featuredResources = published.slice(0, 3);
  const additionalStudies = published.slice(3, 6);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative min-h-[540px] lg:min-h-[620px] flex items-center overflow-hidden bg-[#122643]">
        <EditorialImage
          src={HERO_IMAGE.src}
          alt={HERO_IMAGE.alt}
          fallbackTitle="Truth & Faith"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#122643]/95 via-[#122643]/80 to-[#122643]/45"
        />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <p className="text-sm font-medium tracking-wide text-[#D4A359]">
              Discover. Share. Learn. Grow in Faith.
            </p>
            <h1
              className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#FAF8F4] leading-[1.1] tracking-tight text-balance"
              style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.75rem)' }}
            >
              Truth &amp; Faith
            </h1>
            <p className="text-base sm:text-lg text-[#FAF8F4]/90 leading-relaxed max-w-xl">
              A welcoming Christian platform where believers and curious learners come together to explore Scripture, share grounded teachings, and grow steadily in spiritual maturity.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('signup')}
                className="px-6 py-3 min-h-[44px] text-sm sm:text-base font-semibold bg-[#D4A359] text-[#122643] rounded-lg hover:bg-[#e0b26c] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#122643] focus-visible:ring-[#D4A359]"
              >
                Sign Up Free
              </button>
              <button
                type="button"
                onClick={() => onNavigate('signin')}
                className="px-6 py-3 min-h-[44px] text-sm sm:text-base font-medium text-[#FAF8F4] border border-[#FAF8F4]/50 rounded-lg hover:bg-[#FAF8F4]/10 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#122643] focus-visible:ring-[#FAF8F4]"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="inline-flex items-center gap-1.5 px-2 py-2.5 text-sm font-medium text-[#FAF8F4]/90 hover:text-[#D4A359] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                <span>Browse Studies</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Purpose Section */}
      <section className="py-16 sm:py-24 border-b border-[#E5DFD3] bg-[#FAF8F4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
                Our Purpose
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight text-balance">
                A thoughtful home for biblical learning and fellowship
              </h2>
              <p className="text-base text-[#57534E] leading-relaxed">
                Truth &amp; Faith exists to make trustworthy Christian teaching accessible, clear, and welcoming—whether you are opening the Bible for the first time or preparing a study for your local congregation.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  <span>Read our vision and mission</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {PURPOSE_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <span className="block font-serif text-sm font-semibold text-[#9A6B2F] tabular-nums">
                      {pillar.number}.
                    </span>
                    <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#57534E] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                  <p className="pt-3 border-t border-[#E5DFD3]/70 text-xs font-medium text-[#1B365D]">
                    Scripture Anchor · {pillar.scriptureAnchor}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Preview of Christian Content & Learning Opportunities */}
      <section className="py-16 sm:py-24 bg-[#F2EDE4]/55 border-b border-[#E5DFD3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DFD3]">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
                Content &amp; Learning Preview
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight text-balance">
                Featured studies, devotionals, and guides
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              <span>Explore all content</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {featuredResources.map((item) => (
              <article
                key={item.id}
                className="group bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-[#9A6B2F]/60"
              >
                <div>
                  {item.imageSrc && (
                    <div className="overflow-hidden bg-[#F2EDE4]">
                      <EditorialImage
                        src={item.imageSrc}
                        alt={item.imageAlt || item.title}
                        fallbackTitle={item.title}
                        className="w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}
                  <div className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                      <span className="font-semibold text-[#1B365D]">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.scriptureReference}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.readTime}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#1C1917] leading-snug">
                      {item.title}
                    </h3>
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

          {additionalStudies.length > 0 && (
            <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
              {additionalStudies.map((study) => (
                <div
                  key={study.id}
                  className="p-5 sm:px-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF8F4] transition-colors"
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                      <span className="font-semibold text-[#9A6B2F]">
                        {study.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{study.scriptureReference}</span>
                      <span aria-hidden="true">·</span>
                      <span>{study.readTime}</span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                      {study.title}
                    </h3>
                    <p className="text-sm text-[#57534E]">{study.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectResource(study)}
                    className="self-start sm:self-center px-4 py-2 text-sm font-medium text-[#1B365D] border border-[#E5DFD3] rounded-lg hover:bg-[#F2EDE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
                  >
                    Read Article
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Invitation Band */}
      <section className="py-16 sm:py-20 bg-[#FAF8F4]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Join the Community
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight text-balance">
            Begin your journey of faithful discovery
          </h2>
          <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-2xl mx-auto">
            Create a free account to organize saved studies, contribute Christian articles, and participate in learning discussions—or explore our open library right away.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className="px-6 py-3 min-h-[44px] text-sm sm:text-base font-medium bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B365D]"
            >
              Create Free Account
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="px-6 py-3 min-h-[44px] text-sm sm:text-base font-medium text-[#1C1917] border border-[#E5DFD3] bg-[#FFFFFF] rounded-lg hover:bg-[#F2EDE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
            >
              Explore Library
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
