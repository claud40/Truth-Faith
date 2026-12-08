interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({
  variant = 'dark',
  showWordmark = true,
  size = 'md',
}: BrandLogoProps) {
  const dimensions =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-2xl'
        : 'text-xl';

  const bgFill = variant === 'light' ? '#FAF8F4' : '#1B365D';
  const crossStroke = variant === 'light' ? '#9A6B2F' : '#D4A359';
  const pagePrimaryStroke = variant === 'light' ? '#1B365D' : '#FAF8F4';
  const wordmarkColor = variant === 'light' ? 'text-[#FAF8F4]' : 'text-[#1C1917]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${dimensions} shrink-0`}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill={bgFill} />
        <path
          d="M32 14V50M22 25H42"
          stroke={crossStroke}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M16 42C21.5 39.5 26.8 39.5 32 42C37.2 39.5 42.5 39.5 48 42"
          stroke={pagePrimaryStroke}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M16 48C21.5 45.5 26.8 45.5 32 48C37.2 45.5 42.5 45.5 48 48"
          stroke={crossStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.88"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-serif font-semibold tracking-tight ${textSize} ${wordmarkColor} whitespace-nowrap shrink-0`}
        >
          Truth &amp; Faith
        </span>
      )}
    </span>
  );
}
