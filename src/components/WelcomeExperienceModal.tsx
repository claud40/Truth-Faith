import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  MailCheck,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { AVAILABLE_INTERESTS } from '../data/dashboardData';
import { apiClient } from '../services/apiClient';
import { DashboardRoute, UserProfile } from '../types/platform';

interface WelcomeExperienceModalProps {
  profile: UserProfile;
  onComplete: (
    updatedUser: UserProfile,
    targetRoute?: DashboardRoute
  ) => void;
}

export function WelcomeExperienceModal({
  profile,
  onComplete,
}: WelcomeExperienceModalProps) {
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    profile.interests.length > 0
      ? profile.interests
      : ['Bible Studies', 'Devotionals']
  );
  const [saving, setSaving] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    );
  };

  const handleFinish = async (targetRoute?: DashboardRoute) => {
    setSaving(true);
    try {
      const res = await apiClient.completeWelcome(selectedInterests);
      onComplete(res.user, targetRoute);
    } catch {
      onComplete(
        {
          ...profile,
          interests: selectedInterests,
          welcomeCompleted: true,
        },
        targetRoute
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResend = async () => {
    try {
      const res = await apiClient.resendVerification();
      setResendMessage(res.message);
    } catch {
      setResendMessage('Unable to resend verification link right now.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#122643]/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[#FFFFFF] border border-[#E5DFD3] rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 my-8">
        <div className="space-y-2 pb-4 border-b border-[#E5DFD3]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Welcome to Truth &amp; Faith
          </p>
          <h2
            id="welcome-modal-title"
            className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]"
          >
            Grace and peace to you, {profile.name}
          </h2>
          <p className="text-sm text-[#57534E]">
            Your account (<code className="font-mono">@{profile.username}</code>) is ready as a{' '}
            <strong className="text-[#1B365D]">{profile.roleLabel}</strong>. Take a moment to tailor your study workspace.
          </p>
        </div>

        {/* Email Verification Status Card */}
        <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            {profile.emailVerified ? (
              <CheckCircle2
                className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : (
              <MailCheck
                className="w-5 h-5 text-[#9A6B2F] shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#1C1917]">
                {profile.emailVerified
                  ? 'Email Address Verified'
                  : 'Email Verification Pending'}
              </p>
              <p className="text-xs text-[#57534E]">
                {profile.emailVerified
                  ? `${profile.email} is verified.`
                  : `A verification link has been issued for ${profile.email}.`}
              </p>
              {resendMessage && (
                <p className="text-xs font-medium text-[#1B365D] pt-1">
                  {resendMessage}
                </p>
              )}
            </div>
          </div>

          {!profile.emailVerified && (
            <button
              type="button"
              onClick={handleResend}
              className="self-start sm:self-center px-3 py-1.5 text-xs font-semibold bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Resend Link
            </button>
          )}
        </div>

        {/* Interests Selection */}
        <div className="space-y-2.5">
          <p className="text-sm font-semibold text-[#1C1917]">
            1. What topics would you like to explore first?
          </p>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_INTERESTS.map((interest) => {
              const selected = selectedInterests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                      : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Destination Cards */}
        <div className="space-y-2.5">
          <p className="text-sm font-semibold text-[#1C1917]">
            2. Choose where to begin
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleFinish('bible-study')}
              className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] text-left space-y-1 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#1C1917]">Bible Study</p>
              <p className="text-xs text-[#57534E]">Read Scripture &amp; lessons</p>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleFinish('discover')}
              className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] text-left space-y-1 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#1B365D]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#1C1917]">Discover</p>
              <p className="text-xs text-[#57534E]">Browse Christian articles</p>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleFinish('community')}
              className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] text-left space-y-1 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#1C1917]">Community</p>
              <p className="text-xs text-[#57534E]">Join faith discussions</p>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#57534E]">
            <ShieldCheck className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
            <span>Your notes &amp; collections remain private by default</span>
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleFinish('dashboard-home')}
            className="px-5 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Enter My Dashboard'}
          </button>
        </div>
      </div>
    </div>
  );
}
