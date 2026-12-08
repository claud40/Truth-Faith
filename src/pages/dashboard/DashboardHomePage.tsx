import {
  ArrowRight,
  BookOpen,
  Compass,
  FileEdit,
  MessageSquare,
} from 'lucide-react';
import { ContentCard } from '../../components/ContentCard';
import { EditorialImage } from '../../components/EditorialImage';
import {
  BibleStudyLesson,
  CommunityPost,
  DashboardRoute,
  LearningResource,
  UserProfile,
} from '../../types/platform';

interface DashboardHomePageProps {
  profile: UserProfile;
  resources: LearningResource[];
  lessons: BibleStudyLesson[];
  discussions: CommunityPost[];
  savedResourceIds: string[];
  savedLessonIds: string[];
  onToggleSaveResource: (id: string) => void;
  onReadResource: (resource: LearningResource) => void;
  onOpenLesson: (lessonId: string) => void;
  onNavigate: (route: DashboardRoute) => void;
}

export function DashboardHomePage({
  profile,
  resources,
  lessons,
  discussions,
  savedResourceIds,
  savedLessonIds,
  onToggleSaveResource,
  onReadResource,
  onOpenLesson,
  onNavigate,
}: DashboardHomePageProps) {
  const publishedResources = resources.filter((r) => r.status === 'Published');
  const featuredResource =
    publishedResources.find((r) => r.featured) ?? publishedResources[0];
  const recentResources = publishedResources
    .filter((r) => r.id !== featuredResource?.id)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);

  const recommendedLessons = [...lessons]
    .sort((a, b) => {
      const aMatch = profile.interests.includes(a.topic) ? 1 : 0;
      const bMatch = profile.interests.includes(b.topic) ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  const previewDiscussions = discussions.slice(0, 3);

  const quickActions: {
    route: DashboardRoute;
    title: string;
    subtitle: string;
    icon: typeof Compass;
  }[] = [
    {
      route: 'discover',
      title: 'Discover Content',
      subtitle: `${publishedResources.length} published articles`,
      icon: Compass,
    },
    {
      route: 'bible-study',
      title: 'Bible Study',
      subtitle: 'Structured Scripture lessons',
      icon: BookOpen,
    },
    {
      route: 'publish',
      title: 'Publish & Manage',
      subtitle:
        profile.role === 'registered_user' || profile.role === 'guest'
          ? 'Contributor access info'
          : 'Write & manage articles',
      icon: FileEdit,
    },
    {
      route: 'community',
      title: 'Community',
      subtitle: `${savedResourceIds.length + savedLessonIds.length} saved · Discussions`,
      icon: MessageSquare,
    },
  ];

  return (
    <div className="space-y-10">
      {/* 1. Welcome Header */}
      <section className="bg-[#1B365D] text-[#FAF8F4] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#D4A359]">
            Truth &amp; Faith · Discover. Share. Learn. Grow in Faith.
          </p>
          <h1 className="font-serif text-2xl sm:text-4xl font-semibold leading-tight text-balance">
            Welcome back, {profile.name}
          </h1>
          <p className="text-sm sm:text-base text-[#FAF8F4]/85 leading-relaxed">
            Pick up your Bible study, explore newly published Christian teachings, or contribute an article for review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="px-4 py-2.5 text-sm font-semibold bg-[#D4A359] text-[#122643] rounded-lg hover:bg-[#e0b26c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Discover Articles
          </button>
          <button
            type="button"
            onClick={() => onNavigate('publish')}
            className="px-4 py-2.5 text-sm font-medium text-[#FAF8F4] border border-[#FAF8F4]/35 rounded-lg hover:bg-[#FAF8F4]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Publish &amp; Manage
          </button>
        </div>
      </section>

      {/* 2. Quick Access Strip */}
      <section aria-label="Quick Access" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.route}
              type="button"
              onClick={() => onNavigate(action.route)}
              className="group bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-4 text-left flex items-start gap-3.5 hover:border-[#9A6B2F]/70 hover:bg-[#F2EDE4]/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
            >
              <span className="w-10 h-10 rounded-lg bg-[#F2EDE4] text-[#1B365D] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#9A6B2F]" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-serif text-base font-semibold text-[#1C1917] group-hover:text-[#1B365D] transition-colors">
                  {action.title}
                </span>
                <span className="block text-xs text-[#57534E] mt-0.5 truncate">
                  {action.subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </section>

      {/* 3. Featured Christian Content */}
      {featuredResource && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Featured Christian Content
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <ContentCard
            resource={featuredResource}
            variant="featured"
            isSaved={savedResourceIds.includes(featuredResource.id)}
            onReadMore={onReadResource}
            onToggleSave={onToggleSaveResource}
          />
        </section>
      )}

      {/* 4. Recently Published Content */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Recently Published Content
            </h2>
            <p className="text-sm text-[#57534E]">
              Sample and approved articles prepared for study and reflection.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Explore Discover</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentResources.map((item) => (
            <ContentCard
              key={item.id}
              resource={item}
              isSaved={savedResourceIds.includes(item.id)}
              onReadMore={onReadResource}
              onToggleSave={onToggleSaveResource}
            />
          ))}
        </div>
      </section>

      {/* 5. Recommended Bible Studies & Popular Discussions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                Recommended Bible Studies
              </h2>
              <p className="text-sm text-[#57534E]">
                Selected around your interests:{' '}
                {profile.interests.length > 0
                  ? profile.interests.slice(0, 3).join(', ')
                  : 'All biblical topics'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('bible-study')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>All Lessons</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
            {recommendedLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-[#FAF8F4] transition-colors"
              >
                {lesson.imageSrc && (
                  <EditorialImage
                    src={lesson.imageSrc}
                    alt={lesson.imageAlt || lesson.title}
                    fallbackTitle={lesson.title}
                    className="w-full sm:w-24 aspect-[4/3] object-cover rounded-lg border border-[#E5DFD3] shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-semibold text-[#9A6B2F]">
                      {lesson.lessonNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.scripturePassage}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.duration}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-[#57534E] line-clamp-2">
                    {lesson.overview}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson.id)}
                  className="self-start sm:self-center px-3.5 py-2 text-xs font-semibold bg-[#F2EDE4] text-[#1B365D] rounded-lg hover:bg-[#E5DFD3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Lesson
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                Popular Discussions
              </h2>
              <p className="text-sm text-[#57534E]">
                Community preview threads
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Community</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
            {previewDiscussions.map((post) => {
              const replyCount = post.comments.reduce(
                (sum, c) => sum + 1 + (c.replies?.length || 0),
                0
              );
              const reactionTotal = Object.values(post.reactionCounts).reduce(
                (sum, count) => sum + count,
                0
              );

              return (
                <div key={post.id} className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#57534E]">
                    <span className="font-semibold text-[#1B365D]">
                      {post.category}
                    </span>
                    <span>{post.createdAtLabel}</span>
                  </div>
                  {post.title && (
                    <h3 className="font-serif text-base font-semibold text-[#1C1917] leading-snug">
                      {post.title}
                    </h3>
                  )}
                  <p className="text-xs text-[#57534E] line-clamp-2">
                    {post.body}
                  </p>
                  <div className="pt-1 flex items-center justify-between text-xs text-[#57534E]">
                    <span className="tabular-nums">
                      {replyCount} {replyCount === 1 ? 'comment' : 'comments'}
                      {reactionTotal > 0 ? ` · ${reactionTotal} reactions` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('community')}
                      className="font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors cursor-pointer"
                    >
                      Join Discussion
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
