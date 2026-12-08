import { Flag, UserCheck, UserPlus, X } from 'lucide-react';
import { CommunityMember, CommunityPost } from '../types/platform';
import { UserAvatar } from './UserAvatar';
import { ReportTargetPayload } from './ReportModal';

interface MemberProfileModalProps {
  member: CommunityMember | null;
  isCurrentUser: boolean;
  isFollowing: boolean;
  followerCount: number;
  followingCount: number;
  memberPosts: CommunityPost[];
  onClose: () => void;
  onToggleFollow: (memberId: string) => void;
  onReportProfile: (payload: ReportTargetPayload) => void;
}

export function MemberProfileModal({
  member,
  isCurrentUser,
  isFollowing,
  followerCount,
  followingCount,
  memberPosts,
  onClose,
  onToggleFollow,
  onReportProfile,
}: MemberProfileModalProps) {
  if (!member) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-profile-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#122643]/55 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl shadow-xl">
        <div className="px-6 py-4 bg-[#FAF8F4] border-b border-[#E5DFD3] flex items-center justify-between gap-4 sticky top-0 z-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            {member.isDemoSample ? 'Sample Community Profile' : 'Member Profile'}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close member profile"
            className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
            <div className="flex items-start gap-4">
              <UserAvatar
                name={member.name}
                avatarUrl={member.avatarUrl}
                size="lg"
              />
              <div className="space-y-1">
                <h2
                  id="member-profile-heading"
                  className="font-serif text-2xl font-semibold text-[#1C1917]"
                >
                  {member.name}
                </h2>
                <p className="text-xs font-medium text-[#9A6B2F]">
                  {member.roleLabel}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#57534E] tabular-nums">
                  <span>
                    <strong className="text-[#1C1917]">{followerCount}</strong>{' '}
                    {followerCount === 1 ? 'Follower' : 'Followers'}
                  </span>
                  <span>
                    <strong className="text-[#1C1917]">{followingCount}</strong>{' '}
                    Following
                  </span>
                  <span>
                    <strong className="text-[#1C1917]">
                      {memberPosts.length}
                    </strong>{' '}
                    {memberPosts.length === 1 ? 'Post' : 'Posts'}
                  </span>
                </div>
              </div>
            </div>

            {!isCurrentUser && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFollow(member.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    isFollowing
                      ? 'bg-[#F2EDE4] border-[#E5DFD3] text-[#1B365D] hover:bg-[#E5DFD3]'
                      : 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4] hover:bg-[#122643]'
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Follow</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReportProfile({
                      targetType: 'Profile',
                      targetId: member.id,
                      targetTitleOrSnippet: member.bio || member.roleLabel,
                      targetAuthorName: member.name,
                    });
                  }}
                  title="Report Profile"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E5DFD3] text-[#57534E] rounded-lg hover:text-[#1C1917] hover:bg-[#F2EDE4] transition-colors cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Report</span>
                </button>
              </div>
            )}
          </div>

          {/* Bio & Interests */}
          <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-3">
            <p className="text-sm text-[#1C1917] leading-relaxed">
              {member.bio || 'No biography added yet.'}
            </p>
            {member.interests.length > 0 && (
              <p className="text-xs text-[#57534E]">
                <span className="font-semibold text-[#1B365D]">
                  Study Interests:
                </span>{' '}
                {member.interests.join(' · ')}
              </p>
            )}
          </div>

          {/* Member Posts */}
          <div className="space-y-3">
            <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
              Community Contributions
            </h3>
            {memberPosts.length === 0 ? (
              <p className="text-sm text-[#57534E]">
                No community posts shared yet.
              </p>
            ) : (
              <div className="space-y-3">
                {memberPosts.map((post) => (
                  <article
                    key={post.id}
                    className="p-4 rounded-lg border border-[#E5DFD3] bg-[#FFFFFF] space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                      <span className="font-semibold text-[#1B365D]">
                        {post.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{post.postType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.createdAtLabel}</span>
                    </div>
                    {post.title && (
                      <h4 className="font-serif text-base font-semibold text-[#1C1917]">
                        {post.title}
                      </h4>
                    )}
                    <p className="text-sm text-[#57534E] line-clamp-3">
                      {post.body}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
