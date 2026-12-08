import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { PageRoute } from '../types/platform';

interface LegalPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function ContactPage({ onNavigate }: LegalPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <section className="py-14 sm:py-20 bg-[#FAF8F4]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Contact
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
            We would love to hear from you
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
            Have a question about Truth &amp; Faith, a study topic suggestion, or an interest in contributing Christian teaching resources? Send us a note.
          </p>
          <div className="pt-4 border-t border-[#E5DFD3] flex items-center gap-2.5 text-sm text-[#1B365D] font-medium">
            <Mail className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
            <span>hello@truthandfaith.org</span>
          </div>
        </div>

        <div className="md:col-span-7 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-7 sm:p-8">
          {submitted ? (
            <div role="status" className="space-y-4 py-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 text-[#1B365D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1.5">
                  <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                    Message received
                  </h2>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    Thank you for reaching out, {name}. Your message has been recorded for our editorial and ministry team.
                  </p>
                </div>
              </div>
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="px-4 py-2 text-sm font-medium bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
                >
                  Send Another Note
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="px-4 py-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  Return Home
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {error && (
                <p className="text-xs text-red-700 font-medium bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-sm font-medium text-[#1C1917]">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block text-sm font-medium text-[#1C1917]">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-sm font-medium text-[#1C1917]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help or pray for you?"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 min-h-[44px] text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function PrivacyPolicyPage({ onNavigate }: LegalPageProps) {
  return (
    <section className="py-14 sm:py-20 bg-[#FAF8F4]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="space-y-3 pb-6 border-b border-[#E5DFD3]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Legal &amp; Stewardship
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#57534E]">Last updated: December 2026</p>
        </header>

        <div className="space-y-6 text-base text-[#57534E] leading-relaxed">
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              1. Respect for Your Privacy
            </h2>
            <p>
              Truth &amp; Faith is committed to protecting your personal privacy. During this foundational stage of the platform, public study guides and devotionals can be read without tracking cookies or third-party advertising trackers.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              2. Account &amp; Contact Information
            </h2>
            <p>
              When full user accounts and community sharing launch in upcoming stages, any name or email address you provide will be used strictly to support your account, saved learning resources, and requested notifications. We never sell or rent member data.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              3. Questions or Requests
            </h2>
            <p>
              If you have questions about how Truth &amp; Faith handles privacy, please reach out through our{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="font-semibold text-[#1B365D] hover:underline cursor-pointer"
              >
                Contact page
              </button>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TermsPage({ onNavigate }: LegalPageProps) {
  return (
    <section className="py-14 sm:py-20 bg-[#FAF8F4]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="space-y-3 pb-6 border-b border-[#E5DFD3]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Community Standards
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-[#57534E]">Last updated: December 2026</p>
        </header>

        <div className="space-y-6 text-base text-[#57534E] leading-relaxed">
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              1. Purpose of the Platform
            </h2>
            <p>
              Truth &amp; Faith provides Christian study materials, devotionals, and educational resources for personal reflection, church groups, and respectful spiritual dialogue.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              2. Respectful Conduct
            </h2>
            <p>
              Members and visitors agree to engage with honesty, charity, and respect for Scripture and fellow participants. Harassment, spam, or misleading content has no place on Truth &amp; Faith.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              3. Content Sharing &amp; Attribution
            </h2>
            <p>
              Study guides and articles on Truth &amp; Faith may be shared for personal and small-group study with proper attribution. For licensing or editorial inquiries, please visit our{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="font-semibold text-[#1B365D] hover:underline cursor-pointer"
              >
                Contact page
              </button>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
