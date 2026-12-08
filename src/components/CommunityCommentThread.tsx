import { FormEvent, useState } from 'react';
import { CornerDownRight, Edit3, Flag, Trash2 } from 'lucide-react';
import {
  CommunityComment,
  ReactionType,
} from '../types/platform';
import { ReactionBar } from './ReactionBar';
import { ReportTargetPayload } from './ReportModal';
import { UserAvatar } from './UserAvatar';

interface CommunityCommentThreadProps {
  postId: string;
  comments: CommunityComment[];
  currentUserId: string;
  currentUserAvatarUrl: string | null;
  memberAvatarMap: Record<string, string | null | undefined>;
  onOpenMemberProfile: (authorId: string, authorName: string) => void;
  onAddReply: (postId: string, parentCommentId: string, body: string) => void;
  onEditComment: (postId: string, commentId: string, nextBody: string) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
  onReactToComment: (
    postId: string,
    commentId: string,
    reaction: ReactionType
  ) => void;
  onReportTarget: (payload: ReportTargetPayload) => void;
}

interface SingleCommentProps {
  postId: string;
  comment: CommunityComment;
  isReply?: boolean;
  currentUserId: string;
  currentUserAvatarUrl: string | null;
  memberAvatarMap: Record<string, string | null | undefined>;
  onOpenMemberProfile: (authorId: string, authorName: string) => void;
  onAddReply: (postId: string, parentCommentId: string, body: string) => void;
  onEditComment: (postId: string, commentId: string, nextBody: string) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
  onReactToComment: (
    postId: string,
    commentId: string,
    reaction: ReactionType
  ) => void;
  onReportTarget: (payload: ReportTargetPayload) => void;
}

function SingleCommentRow({
  postId,
  comment,
  isReply = false,
  currentUserId,
  currentUserAvatarUrl,
  memberAvatarMap,
  onOpenMemberProfile,
  onAddReply,
  onEditComment,
  onDeleteComment,
  onReactToComment,
  onReportTarget,
}: SingleCommentProps) {
  const isOwner = comment.authorId === currentUserId;
  const avatarUrl = isOwner
    ? currentUserAvatarUrl
    : memberAvatarMap[comment.authorId] ?? null;

  const [isReplying, setIsReplying] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(comment.body);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = editDraft.trim();
    if (!trimmed) return;
    onEditComment(postId, comment.id, trimmed);
    setIsEditing(false);
  };

  const handleSubmitReply = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = replyDraft.trim();
    if (!trimmed) return;
    onAddReply(postId, comment.id, trimmed);
    setReplyDraft('');
    setIsReplying(false);
  };

  return (
    <div className="space-y-3">
      <div
        className={`rounded-lg border border-[#E5DFD3] p-3.5 space-y-2.5 ${
          isReply ? 'bg-[#FFFFFF]' : 'bg-[#FAF8F4]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() =>
                onOpenMemberProfile(comment.authorId, comment.authorName)
              }
              className="flex items-center gap-2 text-left group cursor-pointer"
            >
              <UserAvatar name={comment.authorName} avatarUrl={avatarUrl} size="sm" />
              <span className="text-xs font-semibold text-[#1C1917] group-hover:text-[#1B365D] group-hover:underline">
                {comment.authorName}
              </span>
            </button>
            <span className="text-xs text-[#57534E]">
              · {comment.createdAtLabel}
              {comment.edited ? ' (edited)' : ''}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isOwner && !isEditing && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditDraft(comment.body);
                    setIsEditing(true);
                  }}
                  aria-label="Edit comment"
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs text-[#57534E] hover:text-[#1B365D] rounded hover:bg-[#F2EDE4] transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                {confirmDelete ? (
                  <span className="inline-flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => onDeleteComment(postId, comment.id)}
                      className="px-2 py-1 font-semibold text-red-700 bg-red-50 border border-red-200 rounded hover:bg-red-100 cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2 py-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    aria-label="Delete comment"
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs text-[#57534E] hover:text-red-700 rounded hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() =>
                onReportTarget({
                  targetType: 'Comment',
                  targetId: comment.id,
                  targetTitleOrSnippet: comment.body,
                  targetAuthorName: comment.authorName,
                })
              }
              aria-label="Report comment"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-[#57534E] hover:text-[#9A6B2F] rounded hover:bg-[#F2EDE4] transition-colors cursor-pointer"
            >
              <Flag className="w-3 h-3" aria-hidden="true" />
              <span>Report</span>
            </button>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="space-y-2">
            <textarea
              rows={2}
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-2.5 py-1 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        ) : (
          <p className="text-xs sm:text-sm text-[#1C1917] leading-relaxed whitespace-pre-line">
            {comment.body}
          </p>
        )}

        <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
          <ReactionBar
            compact
            userReaction={comment.userReaction}
            reactionCounts={comment.reactionCounts}
            onSelectReaction={(reaction) =>
              onReactToComment(postId, comment.id, reaction)
            }
          />

          {!isReply && (
            <button
              type="button"
              onClick={() => setIsReplying((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors cursor-pointer"
            >
              <CornerDownRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isReplying ? 'Cancel Reply' : 'Reply'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Reply Composer */}
      {isReplying && (
        <form
          onSubmit={handleSubmitReply}
          className="ml-5 pl-4 border-l border-[#E5DFD3] flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={replyDraft}
            onChange={(e) => setReplyDraft(e.target.value)}
            placeholder={`Reply to ${comment.authorName}...`}
            className="flex-1 px-3 py-2 text-xs sm:text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
          />
          <button
            type="submit"
            className="px-3.5 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Post Reply
          </button>
        </form>
      )}

      {/* Nested Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="ml-5 pl-4 border-l border-[#E5DFD3] space-y-2.5">
          {comment.replies.map((reply) => (
            <SingleCommentRow
              key={reply.id}
              postId={postId}
              comment={reply}
              isReply={true}
              currentUserId={currentUserId}
              currentUserAvatarUrl={currentUserAvatarUrl}
              memberAvatarMap={memberAvatarMap}
              onOpenMemberProfile={onOpenMemberProfile}
              onAddReply={onAddReply}
              onEditComment={onEditComment}
              onDeleteComment={onDeleteComment}
              onReactToComment={onReactToComment}
              onReportTarget={onReportTarget}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommunityCommentThread({
  postId,
  comments,
  currentUserId,
  currentUserAvatarUrl,
  memberAvatarMap,
  onOpenMemberProfile,
  onAddReply,
  onEditComment,
  onDeleteComment,
  onReactToComment,
  onReportTarget,
}: CommunityCommentThreadProps) {
  if (comments.length === 0) return null;

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <SingleCommentRow
          key={comment.id}
          postId={postId}
          comment={comment}
          currentUserId={currentUserId}
          currentUserAvatarUrl={currentUserAvatarUrl}
          memberAvatarMap={memberAvatarMap}
          onOpenMemberProfile={onOpenMemberProfile}
          onAddReply={onAddReply}
          onEditComment={onEditComment}
          onDeleteComment={onDeleteComment}
          onReactToComment={onReactToComment}
          onReportTarget={onReportTarget}
        />
      ))}
    </div>
  );
}
