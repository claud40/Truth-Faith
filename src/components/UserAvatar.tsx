interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserAvatar({ name, avatarUrl, size = 'md' }: UserAvatarProps) {
  const sizeClass =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
        ? 'w-14 h-14 text-lg'
        : size === 'xl'
          ? 'w-20 h-20 text-2xl'
          : 'w-10 h-10 text-sm';

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`${name} profile avatar`}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full object-cover border border-[#E5DFD3] shrink-0 bg-[#F2EDE4]`}
      />
    );
  }

  return (
    <span
      aria-label={`${name} initials`}
      className={`${sizeClass} rounded-full bg-[#1B365D] text-[#FAF8F4] font-serif font-semibold inline-flex items-center justify-center shrink-0 select-none border border-[#1B365D]`}
    >
      {getInitials(name)}
    </span>
  );
}
