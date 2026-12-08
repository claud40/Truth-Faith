import { FormEvent, useEffect, useState } from 'react';
import {
  Accessibility,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
  Info,
  LifeBuoy,
  Lock,
  Palette,
  RotateCcw,
  UserCog,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { AccountSecuritySection } from './AccountSecuritySection';
import { BIBLE_TRANSLATIONS } from '../../data/bibleScriptureData';
import { HELP_FAQ_ITEMS, SUPPORTED_LANGUAGES } from '../../data/settingsData';
import { DEFAULT_PLATFORM_SETTINGS } from '../../services/workspaceStore';
import {
  ActivityVisibilityOption,
  BibleReadingTheme,
  DashboardRoute,
  FollowerPolicyOption,
  GlobalFontSize,
  PageRoute,
  PlatformSettings,
  ReaderTextSize,
  ReadingComfortMode,
  ReadingLineSpacing,
  ThemeMode,
  UserProfile,
} from '../../types/platform';

interface SettingsPageProps {
  profile: UserProfile;
  settings: PlatformSettings;
  onSaveSettings: (nextSettings: PlatformSettings) => void;
  onUserUpdated: (user: UserProfile) => void;
  onExportPersonalData: () => void;
  onNavigateDashboard: (route: DashboardRoute) => void;
  onNavigatePublic: (page: PageRoute) => void;
}

type SettingsSectionId =
  | 'appearance'
  | 'language'
  | 'notifications'
  | 'reading'
  | 'privacy'
  | 'accessibility'
  | 'account'
  | 'help'
  | 'about';

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

function SettingsSwitchRow({
  id,
  label,
  description,
  checked,
  disabled = false,
  onChange,
}: ToggleRowProps) {
  return (
    <div
      className={`flex items-start justify-between gap-4 p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] ${
        disabled ? 'opacity-60' : ''
      }`}
    >
      <label htmlFor={id} className="space-y-0.5 cursor-pointer flex-1">
        <span className="block text-sm font-medium text-[#1C1917]">
          {label}
        </span>
        <span className="block text-xs text-[#57534E] leading-relaxed">
          {description}
        </span>
      </label>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer disabled:cursor-not-allowed ${
          checked
            ? 'bg-[#1B365D] border-[#1B365D]'
            : 'bg-[#E5DFD3] border-[#E5DFD3]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-[#FFFFFF] transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage({
  profile,
  settings,
  onSaveSettings,
  onUserUpdated,
  onExportPersonalData,
  onNavigateDashboard,
  onNavigatePublic,
}: SettingsPageProps) {
  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>('appearance');
  const [draft, setDraft] = useState<PlatformSettings>(settings);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Help & FAQ interactive states
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    HELP_FAQ_ITEMS[0].id
  );
  const [problemSummary, setProblemSummary] = useState('');
  const [problemDetails, setProblemDetails] = useState('');
  const [problemSubmitted, setProblemSubmitted] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const hasUnsavedChanges =
    JSON.stringify(draft) !== JSON.stringify(settings);

  const announceStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const handleSave = () => {
    onSaveSettings(draft);
    announceStatus('Settings saved and applied across your workspace.');
  };

  const handleResetDefaults = () => {
    setDraft(DEFAULT_PLATFORM_SETTINGS);
    onSaveSettings(DEFAULT_PLATFORM_SETTINGS);
    setConfirmReset(false);
    announceStatus('All settings restored to Truth & Faith defaults.');
  };

  const handleSubmitProblem = (e: FormEvent) => {
    e.preventDefault();
    if (!problemSummary.trim()) return;
    setProblemSummary('');
    setProblemDetails('');
    setProblemSubmitted(true);
    window.setTimeout(() => setProblemSubmitted(false), 4000);
  };

  const sections: {
    id: SettingsSectionId;
    label: string;
    icon: typeof Palette;
  }[] = [
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'language', label: 'Language', icon: Globe },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'reading', label: 'Reading Preferences', icon: BookOpen },
    { id: 'privacy', label: 'Privacy', icon: Lock },
    { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
    { id: 'account', label: 'Account Preferences', icon: UserCog },
    { id: 'help', label: 'Help & Support', icon: LifeBuoy },
    { id: 'about', label: 'About Truth & Faith', icon: Info },
  ];

  const supportsActionBar =
    activeSection !== 'help' &&
    activeSection !== 'about' &&
    activeSection !== 'account';

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#E5DFD3]">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Settings &amp; Preferences
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
            Customize your Truth &amp; Faith experience
          </h1>
          <p className="text-sm sm:text-base text-[#57534E]">
            Configure visual appearance, Scripture reading comfort, notifications, privacy controls, and accessibility preferences.
          </p>
        </div>

        {/* Live Save / Reset Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {confirmReset ? (
            <div className="inline-flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-3 py-2 font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-2 text-[#57534E] cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium bg-[#FFFFFF] border border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset to Default</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-[#D4A359]" aria-hidden="true" />
            <span>{hasUnsavedChanges ? 'Save Changes *' : 'Save Changes'}</span>
          </button>
        </div>
      </header>

      {/* Screen-Reader & Visual Feedback Banner */}
      <div
        role="status"
        aria-live={draft.accessibility.screenReaderHints ? 'polite' : 'off'}
      >
        {statusMessage && (
          <div className="bg-[#F2EDE4] border border-[#9A6B2F]/40 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium text-[#1B365D] flex items-center gap-2">
            <CheckCircle2
              className="w-4 h-4 text-[#9A6B2F] shrink-0"
              aria-hidden="true"
            />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      {/* Main Layout: Desktop Categorized Sidebar + Mobile Compact Selector + Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Mobile Compact Dropdown + Quick Tab Bar */}
        <div className="lg:hidden space-y-2">
          <label
            htmlFor="mobile-settings-section"
            className="block text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]"
          >
            Settings Category
          </label>
          <select
            id="mobile-settings-section"
            value={activeSection}
            onChange={(e) =>
              setActiveSection(e.target.value as SettingsSectionId)
            }
            className="w-full px-3.5 py-2.5 text-sm font-medium bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl text-[#1C1917]"
          >
            {sections.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.label}
              </option>
            ))}
          </select>
        </div>

        {/* Desktop Left Settings Navigation */}
        <aside
          aria-label="Settings Categories"
          className="hidden lg:block lg:col-span-3 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-2.5 space-y-1 sticky top-24"
        >
          {sections.map((sec) => {
            const Icon = sec.icon;
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-[#1B365D] text-[#FAF8F4]'
                    : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]/70'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#D4A359]' : 'text-[#9A6B2F]'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{sec.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Settings Panel */}
        <section className="lg:col-span-9 bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 sm:p-8 space-y-7">
          {/* 1. APPEARANCE SETTINGS */}
          {activeSection === 'appearance' && (
            <div className="space-y-6">
              <div className="space-y-1 pb-4 border-b border-[#E5DFD3]">
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Appearance Settings
                </h2>
                <p className="text-sm text-[#57534E]">
                  Choose your theme mode, global text size, and reading layout comfort across Truth &amp; Faith.
                </p>
              </div>

              {/* Theme Selector */}
              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-[#1C1917]">
                  Color Theme
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        id: 'light',
                        title: 'Light Mode',
                        note: 'Warm alabaster & sanctuary navy',
                      },
                      {
                        id: 'dark',
                        title: 'Dark Mode',
                        note: 'Deep slate night reading surfaces',
                      },
                      {
                        id: 'system',
                        title: 'System Default',
                        note: 'Follow your device OS preference',
                      },
                    ] as { id: ThemeMode; title: string; note: string }[]
                  ).map((opt) => {
                    const selected = draft.appearance.themeMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            appearance: {
                              ...prev.appearance,
                              themeMode: opt.id,
                            },
                          }))
                        }
                        aria-pressed={selected}
                        className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                            : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#1C1917] hover:border-[#9A6B2F]/60'
                        }`}
                      >
                        <p className="text-sm font-semibold">{opt.title}</p>
                        <p
                          className={`text-xs mt-1 ${
                            selected ? 'text-[#FAF8F4]/80' : 'text-[#57534E]'
                          }`}
                        >
                          {opt.note}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Global Font Size */}
              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-[#1C1917]">
                  Interface Font Size
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(
                    [
                      { id: 'sm', label: 'Small', detail: '15px base' },
                      { id: 'md', label: 'Medium', detail: '16px base' },
                      { id: 'lg', label: 'Large', detail: '17.5px base' },
                      { id: 'xl', label: 'Extra Large', detail: '19px base' },
                    ] as { id: GlobalFontSize; label: string; detail: string }[]
                  ).map((sizeOpt) => {
                    const selected = draft.appearance.fontSize === sizeOpt.id;
                    return (
                      <button
                        key={sizeOpt.id}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            appearance: {
                              ...prev.appearance,
                              fontSize: sizeOpt.id,
                            },
                          }))
                        }
                        aria-pressed={selected}
                        className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                            : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#1C1917] hover:border-[#9A6B2F]/60'
                        }`}
                      >
                        <p className="text-sm font-semibold">{sizeOpt.label}</p>
                        <p
                          className={`text-xs mt-0.5 tabular-nums ${
                            selected ? 'text-[#D4A359]' : 'text-[#57534E]'
                          }`}
                        >
                          {sizeOpt.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reading Comfort */}
              <div className="space-y-2.5">
                <label
                  htmlFor="reading-comfort-select"
                  className="block text-sm font-semibold text-[#1C1917]"
                >
                  Reading Comfort &amp; Text Spacing
                </label>
                <select
                  id="reading-comfort-select"
                  value={draft.appearance.readingComfort}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        readingComfort: e.target.value as ReadingComfortMode,
                      },
                    }))
                  }
                  className="w-full sm:w-80 px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                >
                  <option value="standard">
                    Standard — Balanced article and dashboard layout
                  </option>
                  <option value="relaxed">
                    Relaxed — Extra line height &amp; gentle letter spacing
                  </option>
                  <option value="focused">
                    Focused — Narrower reading column width
                  </option>
                </select>
              </div>
            </div>
          )}

          {/* 2. LANGUAGE SETTINGS */}
          {activeSection === 'language' && (
            <div className="space-y-6">
              <div className="space-y-1 pb-4 border-b border-[#E5DFD3]">
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Language Preferences
                </h2>
                <p className="text-sm text-[#57534E]">
                  Select your preferred study language. Only fully translated languages are marked as active; other selections save your preference for upcoming releases.
                </p>
              </div>

              <div className="space-y-3">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const selected =
                    draft.language.preferredLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          language: { preferredLanguage: lang.code },
                        }))
                      }
                      aria-pressed={selected}
                      className={`w-full p-4 rounded-xl border text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1B365D] border-[#1B365D] text-[#FAF8F4]'
                          : 'bg-[#FAF8F4] border-[#E5DFD3] text-[#1C1917] hover:border-[#9A6B2F]/60'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {lang.name} ({lang.nativeName})
                        </p>
                        <p
                          className={`text-xs mt-0.5 ${
                            selected ? 'text-[#FAF8F4]/80' : 'text-[#57534E]'
                          }`}
                        >
                          {lang.statusNote}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          selected
                            ? 'text-[#D4A359]'
                            : lang.fullyTranslated
                              ? 'text-[#1B365D]'
                              : 'text-[#57534E]'
                        }`}
                      >
                        {lang.fullyTranslated ? 'Active Interface' : 'In Progress'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. NOTIFICATION SETTINGS */}
          {activeSection === 'notifications' && (
            <div className="space-y-6">
              <div className="space-y-1 pb-4 border-b border-[#E5DFD3]">
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Notification Settings
                </h2>
                <p className="text-sm text-[#57534E]">
                  Choose which workspace notifications you receive inside Truth &amp; Faith.
                </p>
              </div>

              <SettingsSwitchRow
                id="notif-master"
                label="Enable All Notifications"
                description="Master control to turn all platform and community notifications on or off."
                checked={draft.notifications.allEnabled}
                onChange={(checked) =>
                  setDraft((prev) => ({
                    ...prev,
                    notifications: {
                      allEnabled: checked,
                      communityInteractions: checked,
                      commentsAndReplies: checked,
                      reactions: checked,
                      newFollowers: checked,
                      newBibleStudyMaterials: checked,
                      platformAnnouncements: checked,
                    },
                  }))
                }
              />

              <div className="space-y-3 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                  Individual Notification Categories
                </p>

                <SettingsSwitchRow
                  id="notif-community"
                  label="Community Interactions"
                  description="Updates when members respond in discussions you participate in."
                  checked={
                    draft.notifications.allEnabled &&
                    draft.notifications.communityInteractions
                  }
                  disabled={!draft.notifications.allEnabled}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      notifications: {
                        ...prev.notifications,
                        communityInteractions: checked,
                      },
                    }))
                  }
                />

                <SettingsSwitchRow
                  id="notif-comments"
                  label="Comments & Replies"
                  description="Notifications for direct replies to your posts and comments."
                  checked={
                    draft.notifications.allEnabled &&
                    draft.notifications.commentsAndReplies
                  }
                  disabled={!draft.notifications.allEnabled}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      notifications: {
                        ...prev.notifications,
                        commentsAndReplies: checked,
                      },
                    }))
                  }
                />

                <SettingsSwitchRow
                  id="notif-reactions"
                  label="Reactions"
                  description="Alerts when readers react (Like, Love, Insightful, Amen) to your posts."
                  checked={
                    draft.notifications.allEnabled &&
                    draft.notifications.reactions
                  }
                  disabled={!draft.notifications.allEnabled}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      notifications: {
                        ...prev.notifications,
                        reactions: checked,
                      },
                    }))
                  }
                />

                <SettingsSwitchRow
                  id="notif-followers"
                  label="New Followers"
                  description="Notice when community members start following your public profile."
                  checked={
                    draft.notifications.allEnabled &&
                    draft.notifications.newFollowers
                  }
                  disabled={!draft.notifications.allEnabled}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      notifications: {
                        ...prev.notifications,
                        newFollowers: checked,
                      },
                    }))
                  }
                />

                <SettingsSwitchRow
                  id="notif-studies"
                  label="New Bible Study Materials"
                  description="Alerts for newly published Bible studies, devotionals, and study reminders."
                  checked={
                    draft.notifications.allEnabled &&
                    draft.notifications.newBibleStudyMaterials
                  }
                  disabled={!draft.notifications.allEnabled}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      notifications: {
                        ...prev.notifications,
                        newBibleStudyMaterials: checked,
                      },
                    }))
                  }
                />

                <SettingsSwitchRow
                  id="notif-announcements"
                  label="Platform Announcements"
                  description="Important updates regarding Truth & Faith features and community guidelines."
                  checked={
                    draft.notifications.allEnabled &&
                    draft.notifications.platformAnnouncements
                  }
                  disabled={!draft.notifications.allEnabled}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      notifications: {
                        ...prev.notifications,
                        platformAnnouncements: checked,
                      },
                    }))
                  }
                />
              </div>
            </div>
          )}

          {/* 4. READING PREFERENCES */}
          {activeSection === 'reading' && (
            <div className="space-y-6">
              <div className="space-y-1 pb-4 border-b border-[#E5DFD3]">
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Bible Reading &amp; Learning Preferences
                </h2>
                <p className="text-sm text-[#57534E]">
                  Customize how Scripture chapters and study materials open inside Bible Study.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reading-text-size"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Default Bible Reading Text Size
                  </label>
                  <select
                    id="reading-text-size"
                    value={draft.reading.defaultBibleTextSize}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        reading: {
                          ...prev.reading,
                          defaultBibleTextSize: e.target
                            .value as ReaderTextSize,
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    <option value="sm">Small</option>
                    <option value="md">Medium (Default)</option>
                    <option value="lg">Large</option>
                    <option value="xl">Extra Large</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reading-line-spacing"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Scripture Line Spacing
                  </label>
                  <select
                    id="reading-line-spacing"
                    value={draft.reading.lineSpacing}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        reading: {
                          ...prev.reading,
                          lineSpacing: e.target.value as ReadingLineSpacing,
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    <option value="compact">Compact</option>
                    <option value="comfortable">Comfortable (Default)</option>
                    <option value="spacious">Spacious</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reading-theme"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Bible Canvas Reading Theme
                  </label>
                  <select
                    id="reading-theme"
                    value={draft.reading.readingTheme}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        reading: {
                          ...prev.reading,
                          readingTheme: e.target.value as BibleReadingTheme,
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    <option value="classic-ivory">Classic Ivory</option>
                    <option value="warm-parchment">Warm Parchment</option>
                    <option value="night-sanctuary">Night Sanctuary</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reading-translation"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Preferred Bible Translation
                  </label>
                  <select
                    id="reading-translation"
                    value={draft.reading.preferredTranslationId}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        reading: {
                          ...prev.reading,
                          preferredTranslationId: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    {BIBLE_TRANSLATIONS.map((tr) => (
                      <option
                        key={tr.id}
                        value={tr.id}
                        disabled={!tr.available}
                      >
                        {tr.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <SettingsSwitchRow
                  id="reading-distraction-free"
                  label="Open Bible Reader in Distraction-Free Mode"
                  description="Start Scripture reading sessions in a clean full-focus canvas when opening Bible Study."
                  checked={draft.reading.defaultDistractionFree}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      reading: {
                        ...prev.reading,
                        defaultDistractionFree: checked,
                      },
                    }))
                  }
                />

                <SettingsSwitchRow
                  id="reading-remember-position"
                  label="Remember Last Reading Position"
                  description="Automatically resume at the last chapter and verse you were studying."
                  checked={draft.reading.rememberLastPosition}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      reading: {
                        ...prev.reading,
                        rememberLastPosition: checked,
                      },
                    }))
                  }
                />
              </div>
            </div>
          )}

          {/* 5. PRIVACY SETTINGS */}
          {activeSection === 'privacy' && (
            <div className="space-y-6">
              <div className="space-y-1 pb-4 border-b border-[#E5DFD3]">
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Privacy Settings
                </h2>
                <p className="text-sm text-[#57534E]">
                  Manage how your profile and reading activity appear across community spaces. Controls apply to your local workspace and are structured for server enforcement once backend accounts are connected.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="privacy-profile-vis"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Profile Visibility
                  </label>
                  <select
                    id="privacy-profile-vis"
                    value={draft.privacy.profileVisibility}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        privacy: {
                          ...prev.privacy,
                          profileVisibility: e.target.value as
                            | 'Members Only'
                            | 'Private',
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    <option value="Members Only">Members Only</option>
                    <option value="Private">Private</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="privacy-activity-vis"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Who Can View Your Activity
                  </label>
                  <select
                    id="privacy-activity-vis"
                    value={draft.privacy.activityVisibility}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        privacy: {
                          ...prev.privacy,
                          activityVisibility: e.target
                            .value as ActivityVisibilityOption,
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    <option value="Community Members">Community Members</option>
                    <option value="Followers Only">Followers Only</option>
                    <option value="Private">Private (Only You)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="privacy-followers"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Who Can Follow You
                  </label>
                  <select
                    id="privacy-followers"
                    value={draft.privacy.allowFollowers}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        privacy: {
                          ...prev.privacy,
                          allowFollowers: e.target
                            .value as FollowerPolicyOption,
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    <option value="Everyone">Everyone in Community</option>
                    <option value="No New Followers">No New Followers</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="privacy-saved-vis"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Visibility of Saved Content
                  </label>
                  <select
                    id="privacy-saved-vis"
                    value={draft.privacy.savedContentVisibility}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        privacy: {
                          ...prev.privacy,
                          savedContentVisibility: e.target.value as
                            | 'Private'
                            | 'Followers Only',
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    <option value="Private">Private (Recommended)</option>
                    <option value="Followers Only">
                      Followers Only (Publicly shared items only)
                    </option>
                  </select>
                </div>
              </div>

              <SettingsSwitchRow
                id="privacy-personal-info"
                label="Display Personal Biography & Interests on Public Member Card"
                description="Show your short study biography and selected topics when members view your profile."
                checked={draft.privacy.showPersonalInfo}
                onChange={(checked) =>
                  setDraft((prev) => ({
                    ...prev,
                    privacy: {
                      ...prev.privacy,
                      showPersonalInfo: checked,
                    },
                  }))
                }
              />

              <div className="p-4 rounded-xl bg-[#F2EDE4]/70 border border-[#E5DFD3] flex items-start gap-3">
                <Lock
                  className="w-4 h-4 text-[#1B365D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                  <strong className="text-[#1C1917]">
                    Private Notes &amp; Personal Collections stay private by default:
                  </strong>{' '}
                  Your personal Bible notes, lesson notes, library notes, and collections are never exposed publicly regardless of community visibility choices.
                </p>
              </div>
            </div>
          )}

          {/* 6. ACCESSIBILITY SETTINGS */}
          {activeSection === 'accessibility' && (
            <div className="space-y-6">
              <div className="space-y-1 pb-4 border-b border-[#E5DFD3]">
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Accessibility Settings
                </h2>
                <p className="text-sm text-[#57534E]">
                  Adjust contrast, motion, focus visibility, text scale, and screen-reader announcements.
                </p>
              </div>

              <div className="space-y-3">
                <SettingsSwitchRow
                  id="a11y-high-contrast"
                  label="High Contrast Mode"
                  description="Increase border and text contrast across cards, controls, and inputs."
                  checked={draft.accessibility.highContrast}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      accessibility: {
                        ...prev.accessibility,
                        highContrast: checked,
                      },
                    }))
                  }
                />

                <SettingsSwitchRow
                  id="a11y-reduced-motion"
                  label="Reduced Motion"
                  description="Minimize transitions and scrolling animations throughout the platform."
                  checked={draft.accessibility.reducedMotion}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      accessibility: {
                        ...prev.accessibility,
                        reducedMotion: checked,
                      },
                    }))
                  }
                />

                <SettingsSwitchRow
                  id="a11y-clear-focus"
                  label="Clear Focus Indicators"
                  description="Show prominent high-visibility focus outlines when navigating via keyboard."
                  checked={draft.accessibility.clearFocusIndicators}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      accessibility: {
                        ...prev.accessibility,
                        clearFocusIndicators: checked,
                      },
                    }))
                  }
                />

                <SettingsSwitchRow
                  id="a11y-screen-reader"
                  label="Screen-Reader Live Announcements"
                  description="Announce settings updates and interactive status messages politely for assistive tools."
                  checked={draft.accessibility.screenReaderHints}
                  onChange={(checked) =>
                    setDraft((prev) => ({
                      ...prev,
                      accessibility: {
                        ...prev.accessibility,
                        screenReaderHints: checked,
                      },
                    }))
                  }
                />
              </div>

              <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="a11y-font-size"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Adjustable Interface Text Size
                  </label>
                  <p className="text-xs text-[#57534E]">
                    Synchronized with Appearance font scaling across all pages.
                  </p>
                </div>
                <select
                  id="a11y-font-size"
                  value={draft.appearance.fontSize}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        fontSize: e.target.value as GlobalFontSize,
                      },
                    }))
                  }
                  className="px-3.5 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                >
                  <option value="sm">Small (15px)</option>
                  <option value="md">Medium (16px)</option>
                  <option value="lg">Large (17.5px)</option>
                  <option value="xl">Extra Large (19px)</option>
                </select>
              </div>
            </div>
          )}

          {/* 7. ACCOUNT PREFERENCES & SECURITY */}
          {activeSection === 'account' && (
            <AccountSecuritySection
              profile={profile}
              onUserUpdated={onUserUpdated}
              onExportPersonalData={onExportPersonalData}
              onNavigateDashboard={onNavigateDashboard}
            />
          )}

          {/* 8. HELP & SUPPORT */}
          {activeSection === 'help' && (
            <div className="space-y-6">
              <div className="space-y-1 pb-4 border-b border-[#E5DFD3]">
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Help &amp; Support
                </h2>
                <p className="text-sm text-[#57534E]">
                  Find quick guidance, read frequently asked questions, review community rules, or prepare a problem report.
                </p>
              </div>

              {/* Quick Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => onNavigatePublic('contact')}
                  className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1C1917]">
                      Contact Support
                    </p>
                    <p className="text-xs text-[#57534E]">
                      Open the Truth &amp; Faith contact page
                    </p>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 text-[#9A6B2F] shrink-0"
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigatePublic('guidelines')}
                  className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] hover:border-[#9A6B2F] text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1C1917]">
                      Community Guidelines
                    </p>
                    <p className="text-xs text-[#57534E]">
                      Standards for respectful Christian fellowship
                    </p>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 text-[#9A6B2F] shrink-0"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Help Centre & Frequently Asked Questions */}
              <div className="space-y-3">
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                  Help Centre &amp; Frequently Asked Questions
                </h3>
                <div className="divide-y divide-[#E5DFD3] border border-[#E5DFD3] rounded-xl">
                  {HELP_FAQ_ITEMS.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div key={faq.id} className="p-4">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenFaqId(isOpen ? null : faq.id)
                          }
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#1C1917] cursor-pointer"
                        >
                          <span>{faq.question}</span>
                          {isOpen ? (
                            <ChevronUp
                              className="w-4 h-4 text-[#9A6B2F] shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <ChevronDown
                              className="w-4 h-4 text-[#57534E] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                        {isOpen && (
                          <p className="mt-2.5 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Report a Problem Form */}
              <form
                onSubmit={handleSubmitProblem}
                className="p-5 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-4"
              >
                <div className="space-y-1">
                  <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                    Report a Problem
                  </h3>
                  <p className="text-xs text-[#57534E]">
                    Prepared for future support ticketing integration. Submit details of any display or study issue you notice.
                  </p>
                </div>

                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    value={problemSummary}
                    onChange={(e) => setProblemSummary(e.target.value)}
                    placeholder="Short issue summary..."
                    aria-label="Issue summary"
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  />
                  <textarea
                    rows={3}
                    value={problemDetails}
                    onChange={(e) => setProblemDetails(e.target.value)}
                    placeholder="Steps to reproduce or additional details..."
                    aria-label="Issue details"
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {problemSubmitted ? (
                    <span className="text-xs font-semibold text-[#1B365D]">
                      Report recorded locally (Support backend delivery queued for live server launch).
                    </span>
                  ) : (
                    <span className="text-xs text-[#57534E]">
                      Ready for support queue integration
                    </span>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs sm:text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Submit Problem Report
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 9. ABOUT TRUTH & FAITH */}
          {activeSection === 'about' && (
            <div className="space-y-6">
              <div className="space-y-3 pb-5 border-b border-[#E5DFD3]">
                <BrandLogo variant="dark" showWordmark size="md" />
                <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
                  Discover. Share. Learn. Grow in Faith.
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  About Truth &amp; Faith
                </h2>
              </div>

              <div className="space-y-4 text-sm text-[#57534E] leading-relaxed">
                <div>
                  <h3 className="font-serif text-base font-semibold text-[#1C1917] mb-1">
                    About the Platform
                  </h3>
                  <p>
                    Truth &amp; Faith is a Christian content-sharing and Scripture learning platform built to help believers and sincere seekers read the Bible carefully, learn sound biblical teachings, share constructive reflections, and grow spiritually together.
                  </p>
                </div>

                <div>
                  <h3 className="font-serif text-base font-semibold text-[#1C1917] mb-1">
                    Mission &amp; Vision
                  </h3>
                  <p>
                    Our mission is to make trustworthy biblical learning, unhurried Scripture study tools, and respectful Christian fellowship accessible in one calm, organized workspace.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                      Version Information
                    </p>
                    <p className="text-sm font-semibold text-[#1C1917]">
                      Truth &amp; Faith Web Platform · Version 1.0
                    </p>
                    <p className="text-xs text-[#57534E]">
                      Local browser persistence active; server sync ready for integration.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
                      Copyright Information
                    </p>
                    <p className="text-sm font-semibold text-[#1C1917]">
                      &copy; 2026 Truth &amp; Faith
                    </p>
                    <p className="text-xs text-[#57534E]">
                      Discover. Share. Learn. Grow in Faith.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigatePublic('terms')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                  >
                    <span>Terms &amp; Conditions</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePublic('privacy')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                  >
                    <span>Privacy Policy</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePublic('about')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] cursor-pointer"
                  >
                    <span>Full About Us Page</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Save Footer on Configurable Sections */}
          {supportsActionBar && (
            <div className="pt-5 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#57534E]">
                {hasUnsavedChanges
                  ? 'You have unsaved changes in your preferences.'
                  : 'Preferences are saved locally for your workspace.'}
              </p>
              <button
                type="button"
                onClick={handleSave}
                className="px-5 py-2 text-xs sm:text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
