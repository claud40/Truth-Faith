import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Camera,
  CheckCircle2,
  MailCheck,
  Trash2,
} from 'lucide-react';
import { UserAvatar } from '../../components/UserAvatar';
import { AVAILABLE_INTERESTS } from '../../data/dashboardData';
import { ApiError, apiClient } from '../../services/apiClient';
import { COUNTRY_OPTIONS } from '../../services/authFoundation';
import {
  BibleStudyLesson,
  CommunityMember,
  DashboardRoute,
  LearningResource,
  UserProfile,
} from '../../types/platform';

interface ProfilePageProps {
  profile: UserProfile;
  communityMembers: CommunityMember[];
  onUpdateProfile: (nextProfile: UserProfile) => void;
  onToggleFollow: (memberId: string) => void;
  savedResources: LearningResource[];
  savedLessons: BibleStudyLesson[];
  onReadResource: (resource: LearningResource) => void;
  onOpenLesson: (lessonId: string) => void;
  onNavigate: (route: DashboardRoute) => void;
}

export function ProfilePage({
  profile,
  communityMembers,
  onUpdateProfile,
  onToggleFollow,
  savedResources,
  savedLessons,
  onReadResource,
  onOpenLesson,
  onNavigate,
}: ProfilePageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [countryDraft, setCountryDraft] = useState(profile.country || 'United States');
  const [bioDraft, setBioDraft] = useState(profile.bio);
  const [interestsDraft, setInterestsDraft] = useState<string[]>(
    profile.interests
  );
  const [preferencesDraft, setPreferencesDraft] = useState(profile.preferences);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setAvatarError('Please select a valid PNG, JPEG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Please choose an image smaller than 2 MB.');
      return;
    }
    setAvatarError(null);
    setUploadingAvatar(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (typeof reader.result === 'string') {
          const res = await apiClient.uploadAvatar(reader.result);
          onUpdateProfile(res.user);
        }
      } catch (err) {
        setAvatarError(
          err instanceof ApiError ? err.message : 'Unable to upload profile picture.'
        );
      } finally {
        setUploadingAvatar(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = async () => {
    setAvatarError(null);
    setUploadingAvatar(true);
    try {
      const res = await apiClient.removeAvatar();
      onUpdateProfile(res.user);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setAvatarError(
        err instanceof ApiError ? err.message : 'Unable to remove profile picture.'
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleResendVerify = async () => {
    try {
      const res = await apiClient.resendVerification();
      setVerifyNotice(res.message);
    } catch {
      setVerifyNotice('Unable to send verification email.');
    }
  };

  const toggleInterest = (interest: string) => {
    setInterestsDraft((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    );
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = nameDraft.trim() || profile.name;
    onUpdateProfile({
      ...profile,
      name: cleanedName,
      country: countryDraft,
      bio: bioDraft.trim(),
      interests: interestsDraft,
      preferences: preferencesDraft,
    });
    setSaveSuccess(true);
    window.setTimeout(() => setSaveSuccess(false), 3000);
  };

  const totalSaved = savedResources.length + savedLessons.length;

  return (
    <div className="space-y-8">
      <header className="space-y-2 pb-6 border-b border-[#E5DFD3]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
          Profile &amp; Preferences
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
          Personal details and study preferences
        </h1>
        <p className="text-sm sm:text-base text-[#57534E]">
          Update your profile photo, biography, content interests, and account notification preferences.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-8 space-y-6 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 sm:p-8"
        >
          {/* Profile Photo Section */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#E5DFD3]">
            <UserAvatar
              name={nameDraft || profile.name}
              avatarUrl={profile.avatarUrl}
              size="xl"
            />
            <div className="space-y-2.5 flex-1">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                    {profile.name}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border ${
                      profile.emailVerified
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F]'
                    }`}
                  >
                    <MailCheck className="w-3 h-3" aria-hidden="true" />
                    <span>
                      {profile.emailVerified ? 'Verified Email' : 'Verification Pending'}
                    </span>
                  </span>
                </div>
                <p className="text-xs text-[#57534E]">
                  @{profile.username} · {profile.email} · {profile.roleLabel}
                </p>
                {!profile.emailVerified && (
                  <button
                    type="button"
                    onClick={handleResendVerify}
                    className="mt-1 text-xs font-semibold text-[#1B365D] hover:underline cursor-pointer"
                  >
                    Resend email verification link
                  </button>
                )}
                {verifyNotice && (
                  <p className="text-xs text-[#1B365D] font-medium mt-1">
                    {verifyNotice}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarUpload}
                  className="sr-only"
                  id="profile-avatar-upload"
                />
                <label
                  htmlFor="profile-avatar-upload"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#F2EDE4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#E5DFD3]/70 transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {uploadingAvatar
                      ? 'Uploading...'
                      : profile.avatarUrl
                        ? 'Change Photo'
                        : 'Upload Photo'}
                  </span>
                </label>

                {profile.avatarUrl && (
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#57534E] hover:text-red-700 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              {avatarError && (
                <p className="text-xs text-red-700 font-medium">{avatarError}</p>
              )}
            </div>
          </div>

          {/* Name, Country & Bio */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-[#1C1917]"
                >
                  Display Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-country"
                  className="block text-sm font-medium text-[#1C1917]"
                >
                  Country
                </label>
                <select
                  id="profile-country"
                  value={countryDraft}
                  onChange={(e) => setCountryDraft(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                >
                  {COUNTRY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-bio"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Short Biography
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                placeholder="Share a short note about what you are studying or hoping to learn..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              />
            </div>
          </div>

          {/* Preferred Content Interests */}
          <div className="pt-4 border-t border-[#E5DFD3] space-y-3">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                Preferred Content Interests
              </h3>
              <p className="text-xs text-[#57534E]">
                Choose topics you would like prioritized on your Dashboard recommendations.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_INTERESTS.map((interest) => {
                const selected = interestsDraft.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleInterest(interest)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                        : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Basic Account Preferences */}
          <div className="pt-4 border-t border-[#E5DFD3] space-y-4">
            <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
              Account Preferences
            </h3>

            <div className="space-y-3">
              <label className="flex items-start justify-between gap-4 p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-[#1C1917]">
                    Weekly Study Digest
                  </span>
                  <span className="block text-xs text-[#57534E]">
                    Receive a calm weekly summary of featured Bible studies and devotionals.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={preferencesDraft.weeklyDigest}
                  onChange={(e) =>
                    setPreferencesDraft((prev) => ({
                      ...prev,
                      weeklyDigest: e.target.checked,
                    }))
                  }
                  className="mt-1 w-4 h-4 rounded border-[#E5DFD3] text-[#1B365D] focus:ring-[#1B365D]"
                />
              </label>

              <label className="flex items-start justify-between gap-4 p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-[#1C1917]">
                    Reading &amp; Lesson Reminders
                  </span>
                  <span className="block text-xs text-[#57534E]">
                    Show gentle reminders inside Notifications for unfinished study lessons.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={preferencesDraft.studyReminders}
                  onChange={(e) =>
                    setPreferencesDraft((prev) => ({
                      ...prev,
                      studyReminders: e.target.checked,
                    }))
                  }
                  className="mt-1 w-4 h-4 rounded border-[#E5DFD3] text-[#1B365D] focus:ring-[#1B365D]"
                />
              </label>

              <label className="flex items-start justify-between gap-4 p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-[#1C1917]">
                    Community Discussion Replies
                  </span>
                  <span className="block text-xs text-[#57534E]">
                    Notify me when fellow learners reply to discussions I follow.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={preferencesDraft.communityReplies}
                  onChange={(e) =>
                    setPreferencesDraft((prev) => ({
                      ...prev,
                      communityReplies: e.target.checked,
                    }))
                  }
                  className="mt-1 w-4 h-4 rounded border-[#E5DFD3] text-[#1B365D] focus:ring-[#1B365D]"
                />
              </label>

              <div className="p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="profile-visibility"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Profile Visibility
                  </label>
                  <span className="block text-xs text-[#57534E]">
                    Control who can view your bio inside community discussions.
                  </span>
                </div>
                <select
                  id="profile-visibility"
                  value={preferencesDraft.profileVisibility}
                  onChange={(e) =>
                    setPreferencesDraft((prev) => ({
                      ...prev,
                      profileVisibility: e.target.value as
                        | 'Members Only'
                        | 'Private',
                    }))
                  }
                  className="px-3 py-2 text-xs sm:text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                >
                  <option value="Members Only">Members Only</option>
                  <option value="Private">Private</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-4">
            <div>
              {saveSuccess && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B365D]">
                  <CheckCircle2 className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
                  <span>Profile and preferences saved</span>
                </span>
              )}
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>

        {/* Right Column: Community Connections & Saved Content */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Community Connections */}
          <section className="space-y-4 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5DFD3]">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                Community Connections
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('community')}
                className="text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] cursor-pointer"
              >
                Explore Members
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3]">
                <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums">
                  {profile.followingIds.length}
                </p>
                <p className="text-xs text-[#57534E]">Following</p>
              </div>
              <div className="p-3 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3]">
                <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums">
                  {communityMembers.filter((m) => m.followsCurrentUser).length}
                </p>
                <p className="text-xs text-[#57534E]">Followers</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                Members You Follow
              </p>
              {profile.followingIds.length === 0 ? (
                <p className="text-xs text-[#57534E]">
                  You are not following any community members yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {communityMembers
                    .filter((m) => profile.followingIds.includes(m.id))
                    .map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1C1917] truncate">
                            {member.name}
                          </p>
                          <p className="text-[11px] text-[#57534E] truncate">
                            {member.roleLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleFollow(member.id)}
                          className="px-2.5 py-1 text-xs font-medium text-[#57534E] hover:text-[#1C1917] border border-[#E5DFD3] bg-[#FFFFFF] rounded cursor-pointer shrink-0"
                        >
                          Unfollow
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </section>

          {/* Saved Content Overview */}
          <section className="space-y-5 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5DFD3]">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                Saved Content
              </h2>
              <span className="text-xs font-semibold text-[#9A6B2F] tabular-nums">
                {totalSaved} items
              </span>
            </div>

            {totalSaved === 0 ? (
              <div className="py-6 text-center space-y-3">
                <Bookmark
                  className="w-6 h-6 text-[#9A6B2F] mx-auto"
                  aria-hidden="true"
                />
                <p className="text-sm text-[#57534E]">
                  No saved studies or articles yet.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('discover')}
                  className="px-4 py-2 text-xs font-semibold bg-[#F2EDE4] text-[#1B365D] rounded-lg hover:bg-[#E5DFD3] cursor-pointer"
                >
                  Discover Content
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {savedLessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onOpenLesson(lesson.id)}
                    className="w-full text-left p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F]/60 transition-colors cursor-pointer"
                  >
                    <span className="block text-xs font-semibold text-[#9A6B2F]">
                      Bible Study · {lesson.scripturePassage}
                    </span>
                    <span className="block font-serif text-sm font-semibold text-[#1C1917] mt-0.5">
                      {lesson.title}
                    </span>
                  </button>
                ))}

                {savedResources.map((resource) => (
                  <button
                    key={resource.id}
                    type="button"
                    onClick={() => onReadResource(resource)}
                    className="w-full text-left p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F]/60 transition-colors cursor-pointer"
                  >
                    <span className="block text-xs font-semibold text-[#1B365D]">
                      {resource.category} · {resource.scriptureReference}
                    </span>
                    <span className="block font-serif text-sm font-semibold text-[#1C1917] mt-0.5">
                      {resource.title}
                    </span>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => onNavigate('library')}
                  className="w-full pt-2 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors cursor-pointer"
                >
                  <span>Manage in My Library</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
