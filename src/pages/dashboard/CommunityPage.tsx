import { FormEvent, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  Edit3,
  ExternalLink,
  Flag,
  Image as ImageIcon,
  Link as LinkIcon,
  MessageSquare,
  Plus,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { CommunityCommentThread } from '../../components/CommunityCommentThread';
import { EditorialImage } from '../../components/EditorialImage';
import { MemberProfileModal } from '../../components/MemberProfileModal';
import { ReactionBar } from '../../components/ReactionBar';
import { ReportModal, ReportTargetPayload } from '../../components/ReportModal';
import { UserAvatar } from '../../components/UserAvatar';
import { CURATED_FEATURED_IMAGES } from '../../data/platformContent';
import {
  CommunityCategory,
  CommunityMember,
  CommunityPost,
  CommunityPostType,
  LearningResource,
  ModerationReport,
  ReactionType,
  ReportReason,
  ReportStatus,
  ReportTargetType,
  UserProfile,
} from '../../types/platform';
import { CommunityGuidelinesPage } from '../CommunityGuidelinesPage';

export interface CommunityPostDraftPayload {
  id?: string;
  category: Exclude<CommunityCategory, 'All Topics'>;
  postType: CommunityPostType;
  title?: string;
  body: string;
  bibleVerseReference?: string;
  bibleVerseText?: string;
  imageSrc?: string;
  imageAlt?: string;
  linkedArticleId?: string;
  linkedArticleTitle?: string;
  linkedExternalUrl?: string;
}

interface CommunityPageProps {
  profile: UserProfile;
  posts: CommunityPost[];
  members: CommunityMember[];
  publishedArticles: LearningResource[];
  reports: ModerationReport[];
  savedPostIds?: string[];
  onSavePost: (payload: CommunityPostDraftPayload) => void;
  onDeletePost: (postId: string) => void;
  onToggleSavePost?: (postId: string) => void;
  onRecordPostViewed?: (post: CommunityPost) => void;
  onReactToPost: (postId: string, reaction: ReactionType) => void;
  onAddComment: (postId: string, body: string) => void;
  onAddReply: (postId: string, parentCommentId: string, body: string) => void;
  onEditComment: (postId: string, commentId: string, nextBody: string) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
  onReactToComment: (
    postId: string,
    commentId: string,
    reaction: ReactionType
  ) => void;
  onToggleFollow: (memberId: string) => void;
  onSubmitReport: (payload: {
    targetType: ReportTargetType;
    targetId: string;
    targetTitleOrSnippet: string;
    targetAuthorName: string;
    reason: ReportReason;
    details: string;
  }) => void;
  onResolveReport: (
    reportId: string,
    status: ReportStatus,
    moderatorNote: string,
    removeContent: boolean
  ) => void;
  onOpenArticle: (article: LearningResource) => void;
}

type CommunityTab = 'feed' | 'members' | 'guidelines' | 'moderation';
type FeedScope = 'all' | 'following';
type MemberFilter = 'all' | 'following' | 'followers';

const COMMUNITY_CATEGORIES: CommunityCategory[] = [
  'All Topics',
  'Bible Questions',
  'Bible Study',
  'Christian Living',
  'Prophecy',
  'Testimonies',
  'Prayer and Encouragement',
  'Christian History',
  'General Discussions',
];

const POST_TYPES: CommunityPostType[] = [
  'Discussion',
  'Bible Verse',
  'Testimony',
  'Biblical Question',
  'Article Link',
];

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function countAllComments(post: CommunityPost): number {
  return post.comments.reduce(
    (sum, comment) => sum + 1 + (comment.replies?.length || 0),
    0
  );
}

export function CommunityPage({
  profile,
  posts,
  members,
  publishedArticles,
  reports,
  savedPostIds = [],
  onSavePost,
  onDeletePost,
  onToggleSavePost,
  onRecordPostViewed,
  onReactToPost,
  onAddComment,
  onAddReply,
  onEditComment,
  onDeleteComment,
  onReactToComment,
  onToggleFollow,
  onSubmitReport,
  onResolveReport,
  onOpenArticle,
}: CommunityPageProps) {
  const [activeTab, setActiveTab] = useState<CommunityTab>('feed');
  const [feedScope, setFeedScope] = useState<FeedScope>('all');
  const [selectedCategory, setSelectedCategory] =
    useState<CommunityCategory>('All Topics');
  const [feedSearch, setFeedSearch] = useState('');

  // Composer state
  const [showComposer, setShowComposer] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postType, setPostType] = useState<CommunityPostType>('Discussion');
  const [postCategory, setPostCategory] =
    useState<Exclude<CommunityCategory, 'All Topics'>>('Bible Study');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [verseRef, setVerseRef] = useState('');
  const [verseText, setVerseText] = useState('');
  const [selectedImageSrc, setSelectedImageSrc] = useState('');
  const [linkedArticleId, setLinkedArticleId] = useState('');
  const [externalArticleUrl, setExternalArticleUrl] = useState('');
  const [composerError, setComposerError] = useState<string | null>(null);

  // Post thread / action state
  const [expandedPostIds, setExpandedPostIds] = useState<
    Record<string, boolean>
  >({
    'demo-post-1': true,
  });
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>(
    {}
  );
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(
    null
  );
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);

  // Members tab state
  const [memberFilter, setMemberFilter] = useState<MemberFilter>('all');
  const [memberSearch, setMemberSearch] = useState('');

  // Modals state
  const [activeMemberModalId, setActiveMemberModalId] = useState<string | null>(
    null
  );
  const [reportTarget, setReportTarget] = useState<ReportTargetPayload | null>(
    null
  );

  // Moderation notes
  const [moderatorNotes, setModeratorNotes] = useState<Record<string, string>>(
    {}
  );

  const memberAvatarMap = useMemo(() => {
    const map: Record<string, string | null | undefined> = {
      [profile.id]: profile.avatarUrl,
    };
    members.forEach((m) => {
      map[m.id] = m.avatarUrl;
    });
    return map;
  }, [members, profile.id, profile.avatarUrl]);

  const currentUserAsMember: CommunityMember = useMemo(
    () => ({
      id: profile.id,
      name: profile.name,
      roleLabel: profile.roleLabel,
      bio: profile.bio,
      avatarUrl: profile.avatarUrl,
      interests: profile.interests,
      isDemoSample: false,
    }),
    [profile]
  );

  const followersOfCurrentUser = useMemo(
    () => members.filter((m) => m.followsCurrentUser),
    [members]
  );

  const filteredPosts = useMemo(() => {
    const query = feedSearch.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesScope =
        feedScope === 'all' ||
        post.authorId === profile.id ||
        profile.followingIds.includes(post.authorId);
      const matchesCategory =
        selectedCategory === 'All Topics' || post.category === selectedCategory;
      const matchesQuery =
        !query ||
        (post.title && post.title.toLowerCase().includes(query)) ||
        post.body.toLowerCase().includes(query) ||
        post.authorName.toLowerCase().includes(query) ||
        (post.bibleVerseReference &&
          post.bibleVerseReference.toLowerCase().includes(query));
      return matchesScope && matchesCategory && matchesQuery;
    });
  }, [
    posts,
    feedScope,
    profile.id,
    profile.followingIds,
    selectedCategory,
    feedSearch,
  ]);

  const filteredMembers = useMemo(() => {
    const query = memberSearch.trim().toLowerCase();
    return members.filter((member) => {
      const isFollowing = profile.followingIds.includes(member.id);
      const isFollower = Boolean(member.followsCurrentUser);
      const matchesFilter =
        memberFilter === 'all' ||
        (memberFilter === 'following' && isFollowing) ||
        (memberFilter === 'followers' && isFollower);
      const matchesQuery =
        !query ||
        member.name.toLowerCase().includes(query) ||
        member.bio.toLowerCase().includes(query) ||
        member.interests.some((i) => i.toLowerCase().includes(query));
      return matchesFilter && matchesQuery;
    });
  }, [members, memberFilter, memberSearch, profile.followingIds]);

  const openReportsCount = reports.filter(
    (r) => r.status === 'Submitted' || r.status === 'Under Review'
  ).length;

  const resetComposer = () => {
    setEditingPostId(null);
    setPostType('Discussion');
    setPostCategory('Bible Study');
    setPostTitle('');
    setPostBody('');
    setVerseRef('');
    setVerseText('');
    setSelectedImageSrc('');
    setLinkedArticleId('');
    setExternalArticleUrl('');
    setComposerError(null);
    setShowComposer(false);
  };

  const handleStartEditPost = (post: CommunityPost) => {
    setEditingPostId(post.id);
    setPostType(post.postType);
    setPostCategory(post.category);
    setPostTitle(post.title || '');
    setPostBody(post.body);
    setVerseRef(post.bibleVerseReference || '');
    setVerseText(post.bibleVerseText || '');
    setSelectedImageSrc(post.imageSrc || '');
    setLinkedArticleId(post.linkedArticleId || '');
    setExternalArticleUrl(post.linkedExternalUrl || '');
    setComposerError(null);
    setShowComposer(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitPost = (e: FormEvent) => {
    e.preventDefault();
    const cleanedBody = postBody.trim();
    if (!cleanedBody) {
      setComposerError('Please enter your post message before publishing.');
      return;
    }

    const cleanedUrl = externalArticleUrl.trim();
    if (cleanedUrl && !isValidHttpUrl(cleanedUrl)) {
      setComposerError(
        'Please enter a valid web link starting with https:// or http://'
      );
      return;
    }

    const chosenImage = CURATED_FEATURED_IMAGES.find(
      (img) => img.src === selectedImageSrc
    );
    const chosenArticle = publishedArticles.find(
      (art) => art.id === linkedArticleId
    );

    onSavePost({
      id: editingPostId || undefined,
      category: postCategory,
      postType,
      title: postTitle.trim() || undefined,
      body: cleanedBody,
      bibleVerseReference: verseRef.trim() || undefined,
      bibleVerseText: verseText.trim() || undefined,
      imageSrc: selectedImageSrc || undefined,
      imageAlt: chosenImage?.label || undefined,
      linkedArticleId: chosenArticle?.id || undefined,
      linkedArticleTitle: chosenArticle?.title || undefined,
      linkedExternalUrl: cleanedUrl || undefined,
    });

    resetComposer();
  };

  const handleSubmitComment = (e: FormEvent, postId: string) => {
    e.preventDefault();
    const draft = (commentDrafts[postId] || '').trim();
    if (!draft) return;
    onAddComment(postId, draft);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    setExpandedPostIds((prev) => ({ ...prev, [postId]: true }));
  };

  const handleSharePost = async (post: CommunityPost) => {
    const shareText = `${post.title ? `${post.title} — ` : ''}${post.body.slice(
      0,
      140
    )} (Truth & Faith Community)`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(
          `${shareText} · ${window.location.href}`
        );
      }
    } catch {
      // Fallback gracefully if clipboard permission is restricted in iframe
    }
    setCopiedPostId(post.id);
    window.setTimeout(() => {
      setCopiedPostId((current) => (current === post.id ? null : current));
    }, 2500);
  };

  const handleOpenMemberProfile = (authorId: string) => {
    if (authorId === profile.id) {
      setActiveMemberModalId(profile.id);
      return;
    }
    const found = members.find((m) => m.id === authorId);
    if (found) {
      setActiveMemberModalId(found.id);
    }
  };

  const activeModalMember = useMemo(() => {
    if (!activeMemberModalId) return null;
    if (activeMemberModalId === profile.id) return currentUserAsMember;
    return members.find((m) => m.id === activeMemberModalId) || null;
  }, [activeMemberModalId, profile.id, currentUserAsMember, members]);

  const activeModalPosts = useMemo(() => {
    if (!activeModalMember) return [];
    return posts.filter((p) => p.authorId === activeModalMember.id);
  }, [activeModalMember, posts]);

  return (
    <div className="space-y-8">
      {/* Page Header & Role Preview Switcher */}
      <header className="space-y-4 pb-6 border-b border-[#E5DFD3]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
              Christian Community &amp; Discussions
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
              Share, question, and grow together
            </h1>
            <p className="text-sm sm:text-base text-[#57534E] max-w-2xl">
              Discuss Scripture, share testimonies, ask biblical questions, and connect with fellow learners under clear community guidelines.
            </p>
          </div>

          {/* Server-Verified Role Badge */}
          <div className="flex flex-wrap items-center gap-2 bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg px-3 py-2 self-start lg:self-auto">
            <span className="text-xs font-medium text-[#57534E]">Role:</span>
            <span className="text-xs font-semibold text-[#1B365D]">
              {profile.roleLabel}
            </span>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <nav
          aria-label="Community sections"
          className="flex flex-wrap items-center justify-between gap-3 pt-2"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('feed')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                activeTab === 'feed'
                  ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                  : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
              }`}
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Community Feed</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('members')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                activeTab === 'members'
                  ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                  : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
              }`}
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Members</span>
              <span
                className={`text-xs tabular-nums ${
                  activeTab === 'members' ? 'text-[#D4A359]' : 'text-[#57534E]'
                }`}
              >
                ({members.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guidelines')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                activeTab === 'guidelines'
                  ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                  : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Community Guidelines</span>
            </button>

            {(profile.role === 'editor' || profile.role === 'administrator') && (
              <button
                type="button"
                onClick={() => setActiveTab('moderation')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                  activeTab === 'moderation'
                    ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                    : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
                }`}
              >
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                <span>Moderation Queue</span>
                {openReportsCount > 0 && (
                  <span className="text-xs font-semibold tabular-nums text-[#D4A359]">
                    ({openReportsCount})
                  </span>
                )}
              </button>
            )}
          </div>

          {activeTab === 'feed' && (
            <button
              type="button"
              onClick={() => {
                if (showComposer) {
                  resetComposer();
                } else {
                  setShowComposer(true);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>
                {showComposer
                  ? editingPostId
                    ? 'Close Editor'
                    : 'Close Composer'
                  : 'Create Post'}
              </span>
            </button>
          )}
        </nav>
      </header>

      {/* TAB 1: COMMUNITY FEED */}
      {activeTab === 'feed' && (
        <div className="space-y-6">
          {/* Transparency Note */}
          <div className="bg-[#F2EDE4]/70 border border-[#E5DFD3] rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#57534E]">
            <span>
              Sample profiles and starter posts are clearly labeled. Reaction and follower totals reflect real interactions only.
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('guidelines')}
              className="font-semibold text-[#1B365D] hover:text-[#9A6B2F] underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              Read Community Guidelines
            </button>
          </div>

          {/* Create / Edit Post Form */}
          {showComposer && (
            <form
              onSubmit={handleSubmitPost}
              className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E5DFD3]">
                <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                  {editingPostId
                    ? 'Edit Your Community Post'
                    : 'Share with the Community'}
                </h2>
                <span className="text-xs text-[#57534E]">
                  Posting as <strong className="text-[#1C1917]">{profile.name}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="composer-post-type"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Post Type
                  </label>
                  <select
                    id="composer-post-type"
                    value={postType}
                    onChange={(e) =>
                      setPostType(e.target.value as CommunityPostType)
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  >
                    {POST_TYPES.map((typeOption) => (
                      <option key={typeOption} value={typeOption}>
                        {typeOption}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="composer-category"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Community Category
                  </label>
                  <select
                    id="composer-category"
                    value={postCategory}
                    onChange={(e) =>
                      setPostCategory(
                        e.target.value as Exclude<CommunityCategory, 'All Topics'>
                      )
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  >
                    {COMMUNITY_CATEGORIES.filter((c) => c !== 'All Topics').map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="composer-title"
                  className="block text-sm font-medium text-[#1C1917]"
                >
                  Headline or Question (Optional)
                </label>
                <input
                  id="composer-title"
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Give your reflection, testimony, or biblical question a clear title..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="composer-body"
                  className="block text-sm font-medium text-[#1C1917]"
                >
                  Message
                </label>
                <textarea
                  id="composer-body"
                  rows={4}
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  placeholder="Share thoughtful reflection, a testimony of faith, or a respectful question for discussion..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              {/* Optional Scripture Quote */}
              <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Attach Bible Verse (Optional)</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={verseRef}
                    onChange={(e) => setVerseRef(e.target.value)}
                    placeholder="Reference (e.g. Psalm 23:1–3)"
                    className="px-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                  <input
                    type="text"
                    value={verseText}
                    onChange={(e) => setVerseText(e.target.value)}
                    placeholder="Verse quotation (optional)"
                    className="sm:col-span-2 px-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
              </div>

              {/* Optional Image & Article Link */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-2">
                  <label
                    htmlFor="composer-image"
                    className="text-xs font-semibold uppercase tracking-wider text-[#1B365D] flex items-center gap-1.5"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#9A6B2F]" aria-hidden="true" />
                    <span>Attach Image (Optional)</span>
                  </label>
                  <select
                    id="composer-image"
                    value={selectedImageSrc}
                    onChange={(e) => setSelectedImageSrc(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  >
                    <option value="">No image attached</option>
                    {CURATED_FEATURED_IMAGES.map((img) => (
                      <option key={img.src} value={img.src}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-2">
                  <label
                    htmlFor="composer-article-link"
                    className="text-xs font-semibold uppercase tracking-wider text-[#1B365D] flex items-center gap-1.5"
                  >
                    <LinkIcon className="w-3.5 h-3.5 text-[#9A6B2F]" aria-hidden="true" />
                    <span>Link Christian Article (Optional)</span>
                  </label>
                  <select
                    id="composer-article-link"
                    value={linkedArticleId}
                    onChange={(e) => setLinkedArticleId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  >
                    <option value="">Select a Truth &amp; Faith article...</option>
                    {publishedArticles.map((art) => (
                      <option key={art.id} value={art.id}>
                        {art.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="url"
                    value={externalArticleUrl}
                    onChange={(e) => setExternalArticleUrl(e.target.value)}
                    placeholder="Or paste external https:// Christian article link"
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                  />
                </div>
              </div>

              {composerError && (
                <p className="text-xs font-medium text-red-700">{composerError}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E5DFD3]">
                <button
                  type="button"
                  onClick={resetComposer}
                  className="px-4 py-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                >
                  {editingPostId ? 'Save Post Changes' : 'Publish to Community'}
                </button>
              </div>
            </form>
          )}

          {/* Feed Filter Controls: Scope + Search + 8 Categories */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Feed view scope"
                className="inline-flex items-center gap-1.5 bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg p-1 self-start"
              >
                <button
                  type="button"
                  onClick={() => setFeedScope('all')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    feedScope === 'all'
                      ? 'bg-[#1B365D] text-[#FAF8F4]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  All Community
                </button>
                <button
                  type="button"
                  onClick={() => setFeedScope('following')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    feedScope === 'following'
                      ? 'bg-[#1B365D] text-[#FAF8F4]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Following ({profile.followingIds.length})
                </button>
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={feedSearch}
                  onChange={(e) => setFeedSearch(e.target.value)}
                  placeholder="Search posts or verses..."
                  aria-label="Search community posts"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {COMMUNITY_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                        : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Posts List */}
          <div className="space-y-6">
            {filteredPosts.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-10 text-center space-y-3">
                <p className="font-serif text-xl font-semibold text-[#1C1917]">
                  No community posts match this filter
                </p>
                <p className="text-sm text-[#57534E]">
                  {feedScope === 'following'
                    ? 'Try switching to All Community or following additional members in the Members tab.'
                    : 'Be the first to start a thoughtful discussion in this category.'}
                </p>
                <div className="flex justify-center gap-3 pt-1">
                  {feedScope === 'following' && (
                    <button
                      type="button"
                      onClick={() => setFeedScope('all')}
                      className="px-4 py-2 text-xs font-semibold bg-[#F2EDE4] text-[#1B365D] rounded-lg hover:bg-[#E5DFD3] cursor-pointer"
                    >
                      Show All Community
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowComposer(true)}
                    className="px-4 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                  >
                    Create Post
                  </button>
                </div>
              </div>
            ) : (
              filteredPosts.map((post) => {
                const isPostOwner = post.authorId === profile.id;
                const isFollowingAuthor = profile.followingIds.includes(
                  post.authorId
                );
                const authorAvatar = isPostOwner
                  ? profile.avatarUrl
                  : memberAvatarMap[post.authorId] ?? null;
                const linkedArticle = post.linkedArticleId
                  ? publishedArticles.find((a) => a.id === post.linkedArticleId)
                  : undefined;
                const totalComments = countAllComments(post);
                const threadExpanded = Boolean(expandedPostIds[post.id]);

                return (
                  <article
                    key={post.id}
                    className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4"
                  >
                    {/* Post Author & Meta Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => handleOpenMemberProfile(post.authorId)}
                          className="shrink-0 cursor-pointer"
                          aria-label={`View ${post.authorName} profile`}
                        >
                          <UserAvatar
                            name={post.authorName}
                            avatarUrl={authorAvatar}
                            size="md"
                          />
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenMemberProfile(post.authorId)
                              }
                              className="text-sm font-semibold text-[#1C1917] hover:text-[#1B365D] hover:underline cursor-pointer text-left"
                            >
                              {post.authorName}
                            </button>
                            {!isPostOwner && (
                              <button
                                type="button"
                                onClick={() => onToggleFollow(post.authorId)}
                                className="text-xs font-semibold text-[#9A6B2F] hover:text-[#1B365D] cursor-pointer"
                              >
                                {isFollowingAuthor ? '· Following' : '· Follow'}
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-[#57534E]">
                            {post.authorRole} · {post.createdAtLabel}
                            {post.edited ? ' · Edited' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[#1B365D]">
                          {post.category}
                        </span>
                        <span className="text-[#57534E]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-medium text-[#9A6B2F]">
                          {post.postType}
                        </span>

                        {isPostOwner && (
                          <div className="flex items-center gap-1 ml-1 pl-2 border-l border-[#E5DFD3]">
                            <button
                              type="button"
                              onClick={() => handleStartEditPost(post)}
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#57534E] hover:text-[#1B365D] rounded hover:bg-[#F2EDE4] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>

                            {confirmDeletePostId === post.id ? (
                              <span className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeletePost(post.id);
                                    setConfirmDeletePostId(null);
                                  }}
                                  className="px-2 py-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded hover:bg-red-100 cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeletePostId(null)}
                                  className="px-1.5 py-1 text-xs text-[#57534E] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePostId(post.id)}
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#57534E] hover:text-red-700 rounded hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setReportTarget({
                              targetType: 'Post',
                              targetId: post.id,
                              targetTitleOrSnippet: post.title || post.body,
                              targetAuthorName: post.authorName,
                            })
                          }
                          aria-label="Report post"
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs text-[#57534E] hover:text-[#9A6B2F] rounded hover:bg-[#F2EDE4] cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Report</span>
                        </button>
                      </div>
                    </div>

                    {/* Post Body */}
                    <div className="space-y-3">
                      {post.title && (
                        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] leading-snug">
                          {post.title}
                        </h2>
                      )}
                      <p className="text-sm sm:text-base text-[#1C1917]/90 leading-relaxed whitespace-pre-line">
                        {post.body}
                      </p>

                      {/* Bible Verse Card (if attached) */}
                      {(post.bibleVerseReference || post.bibleVerseText) && (
                        <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-1.5">
                          {post.bibleVerseText && (
                            <p className="font-serif italic text-sm sm:text-base text-[#1C1917] leading-relaxed">
                              &ldquo;{post.bibleVerseText}&rdquo;
                            </p>
                          )}
                          {post.bibleVerseReference && (
                            <p className="text-xs font-semibold text-[#9A6B2F]">
                              Scripture · {post.bibleVerseReference}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Attached Image */}
                      {post.imageSrc && (
                        <div className="overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#F2EDE4]">
                          <EditorialImage
                            src={post.imageSrc}
                            alt={post.imageAlt || post.title || 'Community post image'}
                            fallbackTitle={post.title || post.category}
                            className="w-full max-h-80 object-cover"
                          />
                        </div>
                      )}

                      {/* Linked Truth & Faith Article */}
                      {linkedArticle && (
                        <button
                          type="button"
                          onClick={() => onOpenArticle(linkedArticle)}
                          className="w-full text-left p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-xs font-semibold text-[#9A6B2F]">
                              Linked Article · {linkedArticle.category}
                            </p>
                            <p className="font-serif text-base font-semibold text-[#1C1917] truncate">
                              {linkedArticle.title}
                            </p>
                            <p className="text-xs text-[#57534E] truncate">
                              By {linkedArticle.author} · {linkedArticle.readTime}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#1B365D] whitespace-nowrap shrink-0">
                            Read Article →
                          </span>
                        </button>
                      )}

                      {/* Linked Safe External Article */}
                      {post.linkedExternalUrl &&
                        isValidHttpUrl(post.linkedExternalUrl) && (
                          <a
                            href={post.linkedExternalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#1B365D] transition-colors flex items-center justify-between gap-3 text-xs sm:text-sm text-[#1B365D]"
                          >
                            <span className="truncate font-medium">
                              Shared Resource: {post.linkedExternalUrl}
                            </span>
                            <ExternalLink
                              className="w-4 h-4 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                    </div>

                    {/* Reactions & Action Bar */}
                    <div className="pt-3 border-t border-[#E5DFD3] space-y-3">
                      <ReactionBar
                        userReaction={post.userReaction}
                        reactionCounts={post.reactionCounts}
                        onSelectReaction={(reaction) =>
                          onReactToPost(post.id, reaction)
                        }
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const willExpand = !expandedPostIds[post.id];
                            setExpandedPostIds((prev) => ({
                              ...prev,
                              [post.id]: willExpand,
                            }));
                            if (willExpand && onRecordPostViewed) {
                              onRecordPostViewed(post);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors cursor-pointer"
                        >
                          <MessageSquare
                            className="w-4 h-4"
                            aria-hidden="true"
                          />
                          <span>
                            {totalComments}{' '}
                            {totalComments === 1 ? 'Comment' : 'Comments'}
                          </span>
                          <span className="text-[#57534E] font-normal">
                            · {threadExpanded ? 'Hide discussion' : 'View discussion'}
                          </span>
                        </button>

                        <div className="flex flex-wrap items-center gap-2">
                          {onToggleSavePost && (
                            <button
                              type="button"
                              onClick={() => onToggleSavePost(post.id)}
                              aria-pressed={savedPostIds.includes(post.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                savedPostIds.includes(post.id)
                                  ? 'bg-[#F2EDE4] border-[#9A6B2F]/60 text-[#1B365D]'
                                  : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#1C1917] hover:bg-[#F2EDE4]'
                              }`}
                            >
                              {savedPostIds.includes(post.id) ? (
                                <>
                                  <BookmarkCheck
                                    className="w-3.5 h-3.5 text-[#9A6B2F]"
                                    aria-hidden="true"
                                  />
                                  <span>Saved</span>
                                </>
                              ) : (
                                <>
                                  <Bookmark
                                    className="w-3.5 h-3.5 text-[#57534E]"
                                    aria-hidden="true"
                                  />
                                  <span>Save</span>
                                </>
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleSharePost(post)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {copiedPostId === post.id ? (
                              <>
                                <Check
                                  className="w-3.5 h-3.5 text-[#1B365D]"
                                  aria-hidden="true"
                                />
                                <span>Link Copied</span>
                              </>
                            ) : (
                              <>
                                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Share</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Comments & Discussion Thread */}
                    {threadExpanded && (
                      <div className="pt-4 border-t border-[#E5DFD3] space-y-4">
                        <CommunityCommentThread
                          postId={post.id}
                          comments={post.comments}
                          currentUserId={profile.id}
                          currentUserAvatarUrl={profile.avatarUrl}
                          memberAvatarMap={memberAvatarMap}
                          onOpenMemberProfile={(authorId) =>
                            handleOpenMemberProfile(authorId)
                          }
                          onAddReply={onAddReply}
                          onEditComment={onEditComment}
                          onDeleteComment={onDeleteComment}
                          onReactToComment={onReactToComment}
                          onReportTarget={setReportTarget}
                        />

                        <form
                          onSubmit={(e) => handleSubmitComment(e, post.id)}
                          className="flex flex-col sm:flex-row gap-2.5"
                        >
                          <input
                            type="text"
                            value={commentDrafts[post.id] || ''}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            placeholder="Write a respectful comment or Scripture note..."
                            className="flex-1 px-3.5 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 text-xs sm:text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Add Comment
                          </button>
                        </form>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MEMBERS DISCOVERY */}
      {activeTab === 'members' && (
        <div className="space-y-6">
          {/* Connections Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                Following
              </p>
              <p className="font-serif text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
                {profile.followingIds.length}
              </p>
              <p className="text-xs text-[#57534E] mt-1">
                Members shown in your Following feed
              </p>
            </div>
            <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                Followers
              </p>
              <p className="font-serif text-3xl font-semibold text-[#1C1917] tabular-nums mt-1">
                {followersOfCurrentUser.length}
              </p>
              <p className="text-xs text-[#57534E] mt-1">
                Sample members following your profile
              </p>
            </div>
            <div className="bg-[#F2EDE4]/70 border border-[#E5DFD3] rounded-xl p-5 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#1B365D]">
                Public Discussion Model
              </p>
              <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                Follow members to track their community posts and public studies. Direct private messaging is intentionally disabled.
              </p>
            </div>
          </div>

          {/* Member Filter & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: `All Members (${members.length})` },
                  {
                    id: 'following',
                    label: `Following (${profile.followingIds.length})`,
                  },
                  {
                    id: 'followers',
                    label: `Followers (${followersOfCurrentUser.length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMemberFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    memberFilter === tab.id
                      ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                      : 'bg-[#FFFFFF] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search members or interests..."
                aria-label="Search community members"
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              />
            </div>
          </div>

          {/* Member Directory Grid */}
          {filteredMembers.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-8 text-center space-y-2">
              <p className="font-serif text-lg font-semibold text-[#1C1917]">
                No members match this view
              </p>
              <p className="text-sm text-[#57534E]">
                Adjust your filter or search query to discover fellow learners.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredMembers.map((member) => {
                const isFollowing = profile.followingIds.includes(member.id);
                const memberPostCount = posts.filter(
                  (p) => p.authorId === member.id
                ).length;

                return (
                  <article
                    key={member.id}
                    className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5">
                          <UserAvatar
                            name={member.name}
                            avatarUrl={member.avatarUrl}
                            size="md"
                          />
                          <div>
                            <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
                              {member.name}
                            </h2>
                            <p className="text-xs font-medium text-[#9A6B2F]">
                              {member.roleLabel}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setReportTarget({
                              targetType: 'Profile',
                              targetId: member.id,
                              targetTitleOrSnippet:
                                member.bio || member.roleLabel,
                              targetAuthorName: member.name,
                            })
                          }
                          aria-label={`Report ${member.name}`}
                          className="p-1.5 text-[#57534E] hover:text-[#9A6B2F] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                        >
                          <Flag className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="text-sm text-[#57534E] leading-relaxed">
                        {member.bio}
                      </p>

                      <p className="text-xs text-[#57534E]">
                        <span className="font-semibold text-[#1B365D]">
                          Topics:
                        </span>{' '}
                        {member.interests.join(' · ')}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#57534E] tabular-nums">
                        {memberPostCount}{' '}
                        {memberPostCount === 1 ? 'post' : 'posts'}
                        {member.followsCurrentUser ? ' · Follows you' : ''}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveMemberModalId(member.id)}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                        >
                          View Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFollow(member.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                            isFollowing
                              ? 'bg-[#F2EDE4] border-[#E5DFD3] text-[#1B365D] hover:bg-[#E5DFD3]'
                              : 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4] hover:bg-[#122643]'
                          }`}
                        >
                          {isFollowing ? (
                            <>
                              <UserCheck
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                              <span>Following</span>
                            </>
                          ) : (
                            <>
                              <UserPlus
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                              <span>Follow</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GUIDELINES */}
      {activeTab === 'guidelines' && <CommunityGuidelinesPage embedded />}

      {/* TAB 4: MODERATION QUEUE (Editor / Administrator) */}
      {activeTab === 'moderation' &&
        (profile.role === 'editor' || profile.role === 'administrator') && (
          <div className="space-y-6">
            <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                <span>Administrator Moderation Queue</span>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                Review Reported Community Content
              </h2>
              <p className="text-sm text-[#57534E]">
                Inspect member reports, record moderation notes, dismiss invalid flags, or remove posts and comments that violate Community Guidelines.
              </p>
            </div>

            {reports.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-10 text-center space-y-2">
                <p className="font-serif text-xl font-semibold text-[#1C1917]">
                  No reports submitted yet
                </p>
                <p className="text-sm text-[#57534E]">
                  Use the Report button on any post, comment, or member profile in the Community tabs to test moderation workflows.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map((report) => {
                  const isFinalized =
                    report.status === 'Resolved - Content Removed' ||
                    report.status === 'Dismissed';
                  const noteValue =
                    moderatorNotes[report.id] ?? report.moderatorNote ?? '';

                  return (
                    <article
                      key={report.id}
                      className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-[#1B365D]">
                              {report.targetType} Report
                            </span>
                            <span className="text-[#57534E]" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-semibold text-[#9A6B2F]">
                              Reason: {report.reason}
                            </span>
                            <span className="text-[#57534E]" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-[#57534E]">
                              {report.createdAtLabel}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-[#1C1917]">
                            Reported author:{' '}
                            <span className="font-semibold">
                              {report.targetAuthorName}
                            </span>{' '}
                            <span className="text-xs text-[#57534E]">
                              (Submitted by {report.reporterName})
                            </span>
                          </p>
                        </div>

                        <span className="px-2.5 py-1 text-xs font-semibold rounded border border-[#E5DFD3] bg-[#FAF8F4] text-[#1B365D]">
                          {report.status}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] space-y-1">
                        <p className="text-xs font-semibold text-[#57534E]">
                          Reported Content Snippet
                        </p>
                        <p className="text-sm text-[#1C1917] italic">
                          &ldquo;{report.targetTitleOrSnippet}&rdquo;
                        </p>
                        {report.details && (
                          <p className="text-xs text-[#57534E] pt-1">
                            Reporter note: {report.details}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor={`mod-note-${report.id}`}
                          className="block text-xs font-medium text-[#1C1917]"
                        >
                          Moderator Note
                        </label>
                        <input
                          id={`mod-note-${report.id}`}
                          type="text"
                          value={noteValue}
                          disabled={isFinalized}
                          onChange={(e) =>
                            setModeratorNotes((prev) => ({
                              ...prev,
                              [report.id]: e.target.value,
                            }))
                          }
                          placeholder="Add an explanation or outcome note for the notification log..."
                          className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                        />
                      </div>

                      {!isFinalized && (
                        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                          {report.status === 'Submitted' && (
                            <button
                              type="button"
                              onClick={() =>
                                onResolveReport(
                                  report.id,
                                  'Under Review',
                                  noteValue,
                                  false
                                )
                              }
                              className="px-3.5 py-2 text-xs font-semibold bg-[#FAF8F4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                            >
                              Mark Under Review
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              onResolveReport(
                                report.id,
                                'Dismissed',
                                noteValue ||
                                  'Reviewed and found consistent with guidelines.',
                                false
                              )
                            }
                            className="px-3.5 py-2 text-xs font-semibold bg-[#F2EDE4] text-[#1C1917] rounded-lg hover:bg-[#E5DFD3] cursor-pointer"
                          >
                            Dismiss Report
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onResolveReport(
                                report.id,
                                'Resolved - Content Removed',
                                noteValue ||
                                  'Content removed for violating Truth & Faith Community Guidelines.',
                                report.targetType !== 'Profile'
                              )
                            }
                            className="px-3.5 py-2 text-xs font-semibold bg-red-700 text-[#FAF8F4] rounded-lg hover:bg-red-800 cursor-pointer"
                          >
                            {report.targetType === 'Profile'
                              ? 'Resolve Warning'
                              : 'Remove Content & Resolve'}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

      {/* Public Member Profile Modal */}
      <MemberProfileModal
        member={activeModalMember}
        isCurrentUser={activeModalMember?.id === profile.id}
        isFollowing={
          activeModalMember
            ? profile.followingIds.includes(activeModalMember.id)
            : false
        }
        followerCount={
          activeModalMember?.id === profile.id
            ? followersOfCurrentUser.length
            : activeModalMember &&
                profile.followingIds.includes(activeModalMember.id)
              ? 1
              : 0
        }
        followingCount={
          activeModalMember?.id === profile.id
            ? profile.followingIds.length
            : activeModalMember?.followsCurrentUser
              ? 1
              : 0
        }
        memberPosts={activeModalPosts}
        onClose={() => setActiveMemberModalId(null)}
        onToggleFollow={onToggleFollow}
        onReportProfile={(payload) => setReportTarget(payload)}
      />

      {/* Report Content / Profile Modal */}
      <ReportModal
        target={reportTarget}
        onClose={() => setReportTarget(null)}
        onSubmitReport={onSubmitReport}
      />
    </div>
  );
}
