import { ArrowLeft, BookOpen, Flag, HeartHandshake, ShieldCheck } from 'lucide-react';

interface CommunityGuidelinesPageProps {
  embedded?: boolean;
  onBack?: () => void;
  onNavigateToExplore?: () => void;
}

const CORE_PRINCIPLES = [
  {
    number: '01',
    title: 'Respectful and Gracious Communication',
    description:
      'Speak to one another with gentleness, patience, and humility. Disagreements should remain focused on ideas and Scripture rather than personal tone.',
    scripture: 'Ephesians 4:29 · Colossians 4:6',
  },
  {
    number: '02',
    title: 'No Harassment or Personal Attacks',
    description:
      'Insults, mocking, intimidation, targeted hostility, or repeated unwelcome contact toward any member are not permitted anywhere in the community.',
    scripture: '1 Thessalonians 5:11',
  },
  {
    number: '03',
    title: 'No Hate Speech or Demeaning Language',
    description:
      'Content that attacks, demeans, or promotes hatred against individuals or groups on the basis of race, ethnicity, nationality, sex, disability, or background has no place here.',
    scripture: 'James 3:9–10',
  },
  {
    number: '04',
    title: 'No Spam, Self-Promotion, or Misleading Content',
    description:
      'Do not flood discussions with repetitive links, commercial solicitations, deceptive headlines, or off-topic advertisements.',
    scripture: 'Proverbs 12:22',
  },
  {
    number: '05',
    title: 'Respect for Differing Opinions and Traditions',
    description:
      'Fellow believers and thoughtful seekers hold varying views on secondary Christian matters. Listen carefully, represent others fairly, and avoid caricatures.',
    scripture: 'Romans 14:1–5',
  },
  {
    number: '06',
    title: 'Responsible Sharing of Biblical Information',
    description:
      'Quote Bible verses in context, distinguish clearly between direct Scripture and personal interpretation, and avoid presenting speculation as settled biblical fact.',
    scripture: '2 Timothy 2:15',
  },
  {
    number: '07',
    title: 'No Impersonation or Fraudulent Accounts',
    description:
      'Do not misrepresent your identity, impersonate ministry leaders, pastors, or fellow members, or create misleading profiles.',
    scripture: 'Ephesians 4:25',
  },
];

export function CommunityGuidelinesPage({
  embedded = false,
  onBack,
  onNavigateToExplore,
}: CommunityGuidelinesPageProps) {
  return (
    <div
      className={
        embedded
          ? 'space-y-8'
          : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10'
      }
    >
      {!embedded && onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B365D] hover:text-[#9A6B2F] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>
      )}

      <header className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Community Standards</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
          Truth &amp; Faith Community Guidelines
        </h1>
        <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-3xl">
          Truth &amp; Faith exists to help Christians and curious learners discover biblical truth, ask sincere questions, share encouragement, and grow spiritually together. These shared commitments keep discussions hospitable, trustworthy, and edifying.
        </p>
      </header>

      {/* Constructive Theology Highlight */}
      <section className="bg-[#1B365D] text-[#FAF8F4] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D4A359]">
            <HeartHandshake className="w-4 h-4" aria-hidden="true" />
            <span>Our Tone in Practice</span>
          </div>
          <h2 className="font-serif text-2xl font-semibold">
            Constructive Theological Discussion Over Arguments
          </h2>
          <p className="text-sm text-[#FAF8F4]/85 leading-relaxed">
            Our goal is never to win debates at another person&rsquo;s expense. Ask honest questions, cite Scripture carefully, acknowledge complexity where faithful Christians differ, and keep every exchange aimed at mutual understanding and spiritual growth.
          </p>
        </div>
        <div className="bg-[#122643] border border-[#FAF8F4]/15 rounded-xl p-4 shrink-0 md:max-w-xs space-y-1.5">
          <p className="font-serif italic text-sm text-[#FAF8F4] leading-relaxed">
            &ldquo;Have nothing to do with foolish, ignorant controversies; you know that they breed quarrels. And the Lord&rsquo;s servant must not be quarrelsome but kind to everyone.&rdquo;
          </p>
          <p className="text-xs font-semibold text-[#D4A359]">
            2 Timothy 2:23–24
          </p>
        </div>
      </section>

      {/* Seven Core Guidelines */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#9A6B2F]" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            Core Community Principles
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CORE_PRINCIPLES.map((principle) => (
            <article
              key={principle.number}
              className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-serif text-lg font-semibold text-[#9A6B2F] tabular-nums">
                  {principle.number}
                </span>
                <span className="text-xs font-medium text-[#57534E]">
                  {principle.scripture}
                </span>
              </div>
              <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                {principle.title}
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                {principle.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Reporting & Moderation Note */}
      <section className="bg-[#F2EDE4]/70 border border-[#E5DFD3] rounded-xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B365D]">
            <Flag className="w-3.5 h-3.5 text-[#9A6B2F]" aria-hidden="true" />
            <span>Reporting &amp; Stewardship</span>
          </div>
          <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
            Help keep discussions safe and helpful
          </h2>
          <p className="text-sm text-[#57534E] leading-relaxed">
            Every post, comment, reply, and member profile includes a Report option. Moderators review concerns carefully and handle removals or guidance with fairness and transparency.
          </p>
        </div>

        {onNavigateToExplore && (
          <button
            type="button"
            onClick={onNavigateToExplore}
            className="px-4 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Explore Content
          </button>
        )}
      </section>
    </div>
  );
}
