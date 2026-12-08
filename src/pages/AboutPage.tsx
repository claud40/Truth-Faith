import { ArrowRight } from 'lucide-react';
import { ABOUT_IMAGE } from '../data/platformContent';
import { PageRoute } from '../types/platform';
import { EditorialImage } from '../components/EditorialImage';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const CORE_VALUES = [
  {
    number: '01',
    title: 'Rooted in Scripture',
    body: 'Every study guide, essay, and teaching on Truth & Faith seeks clarity from the text of the Bible—honoring its historical context and pointing consistently to Jesus Christ.',
  },
  {
    number: '02',
    title: 'Welcoming to Seekers and Believers',
    body: 'Whether you have walked with Christ for decades or are asking foundational questions about Christian faith for the first time, our tone remains patient, clear, and hospitable.',
  },
  {
    number: '03',
    title: 'Thoughtful, Unhurried Learning',
    body: 'We resist noisy slogans and shallow shortcuts. Good spiritual formation takes steady reading, honest reflection, and room to ask deeper questions.',
  },
  {
    number: '04',
    title: 'Built for Shared Growth',
    body: 'Faith is lived together. As Truth & Faith grows into a full community platform, every feature is designed to help Christians encourage, teach, and learn alongside one another.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-[#FAF8F4]">
      {/* Header */}
      <section className="border-b border-[#E5DFD3] bg-[#F2EDE4]/50 py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
              About Truth &amp; Faith
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1C1917] leading-tight text-balance">
              Helping people discover biblical truth and grow together in faith
            </h1>
            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-2xl">
              Truth &amp; Faith was founded with a straightforward conviction: trustworthy Christian teaching and warm spiritual community should be easy to find, read, and share.
            </p>
          </div>
          <figure className="lg:col-span-5">
            <EditorialImage
              src={ABOUT_IMAGE.src}
              alt={ABOUT_IMAGE.alt}
              fallbackTitle="Truth & Faith Study Library"
              className="w-full aspect-[4/3] object-cover rounded-xl border border-[#E5DFD3]"
            />
            <figcaption className="mt-2.5 text-xs font-serif italic text-[#57534E]">
              {ABOUT_IMAGE.caption}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 sm:py-20 border-b border-[#E5DFD3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-8 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
              Our Vision
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              A flourishing Christian learning community
            </h2>
            <p className="text-base text-[#57534E] leading-relaxed">
              We envision a calm, dependable digital gathering place where believers around the world can read Scripture deeply, share reliable teaching resources, and invite neighbors and friends to explore the Christian faith with confidence.
            </p>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-8 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
              Our Mission
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Discover. Share. Learn. Grow in Faith.
            </h2>
            <p className="text-base text-[#57534E] leading-relaxed">
              Our mission is to curate and support accessible Bible studies, devotionals, and practical discipleship guides—building clear pathways from initial curiosity to mature, everyday Christian living.
            </p>
          </div>
        </div>
      </section>

      {/* Core Convictions */}
      <section className="py-16 sm:py-20 border-b border-[#E5DFD3] bg-[#F2EDE4]/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
              What Guides Us
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
              Foundational commitments
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CORE_VALUES.map((value) => (
              <div
                key={value.number}
                className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-7 space-y-3"
              >
                <span className="block font-serif text-sm font-semibold text-[#9A6B2F] tabular-nums">
                  {value.number}.
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                  {value.title}
                </h3>
                <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                  {value.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-[#1B365D] text-[#FAF8F4] rounded-xl p-8 sm:p-10">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
              Explore our growing library of studies
            </h2>
            <p className="text-sm sm:text-base text-[#FAF8F4]/80">
              Read featured Bible studies or create an account to be ready as new community sharing features open.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#D4A359] text-[#122643] rounded-lg hover:bg-[#e0b26c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Content</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
