import { Heart, Lightbulb, Sparkles, ThumbsUp } from 'lucide-react';
import { ReactionType } from '../types/platform';

interface ReactionBarProps {
  userReaction: ReactionType | null;
  reactionCounts: Record<ReactionType, number>;
  onSelectReaction: (reaction: ReactionType) => void;
  compact?: boolean;
}

const REACTION_OPTIONS: {
  type: ReactionType;
  label: string;
  icon: typeof ThumbsUp;
}[] = [
  { type: 'Like', label: 'Like', icon: ThumbsUp },
  { type: 'Love', label: 'Love', icon: Heart },
  { type: 'Insightful', label: 'Insightful', icon: Lightbulb },
  { type: 'Amen', label: 'Amen', icon: Sparkles },
];

export function ReactionBar({
  userReaction,
  reactionCounts,
  onSelectReaction,
  compact = false,
}: ReactionBarProps) {
  const totalReactions = REACTION_OPTIONS.reduce(
    (sum, item) => sum + (reactionCounts[item.type] || 0),
    0
  );

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {REACTION_OPTIONS.map((option) => {
        const Icon = option.icon;
        const active = userReaction === option.type;
        const count = reactionCounts[option.type] || 0;

        return (
          <button
            key={option.type}
            type="button"
            aria-pressed={active}
            onClick={() => onSelectReaction(option.type)}
            className={`inline-flex items-center gap-1.5 rounded-lg border transition-colors cursor-pointer ${
              compact ? 'px-2 py-1 text-xs' : 'px-2.5 py-1.5 text-xs'
            } font-medium ${
              active
                ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:border-[#9A6B2F]/60 hover:text-[#1C1917]'
            }`}
          >
            <Icon
              className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${
                active ? 'text-[#D4A359]' : ''
              }`}
              aria-hidden="true"
            />
            <span>{option.label}</span>
            {count > 0 && (
              <span
                className={`tabular-nums font-semibold ${
                  active ? 'text-[#FAF8F4]' : 'text-[#1C1917]'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}

      {totalReactions > 0 && (
        <span className="text-xs text-[#57534E] tabular-nums ml-1">
          {totalReactions} {totalReactions === 1 ? 'reaction' : 'reactions'}
        </span>
      )}
    </div>
  );
}
