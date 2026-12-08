import { PageRoute } from '../types/platform';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#122643] text-[#FAF8F4] border-t border-[#1B365D]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6 border-b border-[#FAF8F4]/15">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A359] rounded-lg cursor-pointer"
            >
              <BrandLogo variant="light" showWordmark size="sm" />
            </button>
            <p className="text-xs font-medium text-[#D4A359]">
              Discover. Share. Learn. Grow in Faith.
            </p>
            <p className="text-xs text-[#FAF8F4]/75 leading-relaxed max-w-sm">
              A welcoming Christian platform dedicated to biblical truth, thoughtful learning, and spiritual growth in community.
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-3 space-y-2">
            <h2 className="text-xs font-semibold text-[#FAF8F4] font-sans">
              Platform
            </h2>
            <ul className="space-y-1.5 text-xs text-[#FAF8F4]/75">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  Explore Content
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('signin')}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('signup')}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  Sign Up
                </button>
              </li>
            </ul>
          </div>

          {/* Organization & Legal */}
          <div className="md:col-span-4 space-y-2">
            <h2 className="text-xs font-semibold text-[#FAF8F4] font-sans">
              Ministry &amp; Information
            </h2>
            <ul className="space-y-1.5 text-xs text-[#FAF8F4]/75">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('guidelines')}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  Community Guidelines
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#FAF8F4]/65">
          <p>&copy; {currentYear} Truth &amp; Faith. All rights reserved.</p>
          <p className="italic font-serif text-xs text-[#FAF8F4]/75">
            &ldquo;Your word is a lamp to my feet and a light to my path.&rdquo; — Psalm 119:105
          </p>
        </div>
      </div>
    </footer>
  );
}
