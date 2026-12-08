import { ReactNode, useState } from 'react';
import {
  Bell,
  BookOpen,
  Bookmark,
  Compass,
  FileEdit,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  User,
  X,
} from 'lucide-react';
import { DashboardRoute, UserProfile } from '../types/platform';
import { BrandLogo } from './BrandLogo';
import { UserAvatar } from './UserAvatar';

interface DashboardShellProps {
  currentRoute: DashboardRoute;
  onNavigate: (route: DashboardRoute) => void;
  onSignOut: () => void;
  onOpenPublicSite: () => void;
  profile: UserProfile;
  savedCount: number;
  unreadNotificationsCount: number;
  children: ReactNode;
}

interface NavItemConfig {
  route: DashboardRoute;
  label: string;
  icon: typeof Home;
  badgeCount?: number;
}

export function DashboardShell({
  currentRoute,
  onNavigate,
  onSignOut,
  onOpenPublicSite,
  profile,
  savedCount,
  unreadNotificationsCount,
  children,
}: DashboardShellProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const navItems: NavItemConfig[] = [
    { route: 'dashboard-home', label: 'Home', icon: Home },
    { route: 'discover', label: 'Discover', icon: Compass },
    { route: 'bible-study', label: 'Bible Study', icon: BookOpen },
    { route: 'community', label: 'Community', icon: MessageSquare },
    { route: 'publish', label: 'Publish & Manage', icon: FileEdit },
    {
      route: 'library',
      label: 'My Library',
      icon: Bookmark,
      badgeCount: savedCount > 0 ? savedCount : undefined,
    },
    {
      route: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badgeCount:
        unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
    },
    { route: 'profile', label: 'Profile', icon: User },
    { route: 'settings', label: 'Settings', icon: Settings },
    ...(profile.role === 'administrator'
      ? [{ route: 'admin' as DashboardRoute, label: 'Admin & Security', icon: Shield }]
      : []),
  ];

  const activeItem =
    navItems.find((item) => item.route === currentRoute) ?? navItems[0];

  const handleSelect = (route: DashboardRoute) => {
    onNavigate(route);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1C1917] flex">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Workspace Navigation"
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#FFFFFF] border-r border-[#E5DFD3] sticky top-0 h-screen"
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center border-b border-[#E5DFD3]">
          <button
            type="button"
            onClick={() => handleSelect('dashboard-home')}
            className="text-left rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] cursor-pointer"
            aria-label="Go to Dashboard Home"
          >
            <BrandLogo variant="dark" showWordmark size="md" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] ${
                  isActive
                    ? 'bg-[#1B365D] text-[#FAF8F4]'
                    : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4]/80'
                }`}
              >
                <span className="inline-flex items-center gap-3 whitespace-nowrap truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#D4A359]' : 'text-[#57534E]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {item.badgeCount !== undefined && (
                  <span
                    className={`text-xs font-semibold tabular-nums px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'text-[#D4A359]'
                        : 'text-[#9A6B2F]'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom User Summary & Sign Out */}
        <div className="p-4 border-t border-[#E5DFD3] space-y-3 bg-[#FAF8F4]/60">
          <button
            type="button"
            onClick={() => handleSelect('profile')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-[#F2EDE4] transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
          >
            <UserAvatar
              name={profile.name}
              avatarUrl={profile.avatarUrl}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#1C1917] truncate">
                {profile.name}
              </p>
              <p className="text-xs text-[#57534E] truncate">
                {profile.roleLabel} · @{profile.username}
              </p>
            </div>
          </button>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={onOpenPublicSite}
              className="text-xs font-medium text-[#57534E] hover:text-[#1B365D] transition-colors px-2 py-1.5 cursor-pointer"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-[#1C1917] px-2.5 py-1.5 rounded-lg hover:bg-[#F2EDE4] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E5DFD3] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#1C1917] hover:bg-[#F2EDE4] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleSelect('dashboard-home')}
                className="lg:hidden font-serif font-semibold text-[#1B365D] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Truth &amp; Faith
              </button>
              <span className="lg:hidden text-[#57534E]" aria-hidden="true">
                /
              </span>
              <span className="hidden lg:inline text-[#57534E] whitespace-nowrap shrink-0">
                Workspace
              </span>
              <span className="hidden lg:inline text-[#57534E]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#1C1917] truncate">
                {activeItem.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelect('notifications')}
              aria-label="Notifications"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="sr-only">
                  {unreadNotificationsCount} unread notifications
                </span>
              )}
              {unreadNotificationsCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#9A6B2F]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelect('library')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1B365D] bg-[#F2EDE4] border border-[#E5DFD3] rounded-lg hover:bg-[#E5DFD3]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#9A6B2F]" aria-hidden="true" />
              <span>My Library ({savedCount})</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelect('profile')}
              className="inline-flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-[#F2EDE4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
              aria-label="Open profile"
            >
              <UserAvatar
                name={profile.name}
                avatarUrl={profile.avatarUrl}
                size="sm"
              />
              <span className="hidden md:inline text-xs font-semibold text-[#1C1917] max-w-[120px] truncate">
                {profile.name}
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Slide-Over Navigation Drawer */}
        {mobileDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-[#1C1917]/50"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-72 max-w-[85vw] bg-[#FAF8F4] border-r border-[#E5DFD3] h-full flex flex-col">
              <div className="h-14 px-4 flex items-center justify-between border-b border-[#E5DFD3]">
                <BrandLogo variant="dark" showWordmark size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#57534E] hover:text-[#1C1917]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav
                aria-label="Mobile Workspace Navigation"
                className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentRoute === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => handleSelect(item.route)}
                      className={`w-full min-h-[44px] flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#1B365D] text-[#FAF8F4]'
                          : 'text-[#1C1917] hover:bg-[#F2EDE4]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-3">
                        <Icon
                          className={`w-4 h-4 ${
                            isActive ? 'text-[#D4A359]' : 'text-[#57534E]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badgeCount !== undefined && (
                        <span
                          className={`text-xs font-semibold tabular-nums ${
                            isActive ? 'text-[#D4A359]' : 'text-[#9A6B2F]'
                          }`}
                        >
                          {item.badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-[#E5DFD3] space-y-2 bg-[#F2EDE4]/50">
                <button
                  type="button"
                  onClick={onOpenPublicSite}
                  className="w-full min-h-[44px] px-3 py-2 text-left text-sm font-medium text-[#57534E] hover:text-[#1B365D] rounded-lg"
                >
                  View Public Website
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="w-full min-h-[44px] inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-[#1C1917] hover:bg-[#E5DFD3]/60 rounded-lg"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Viewport Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-7 sm:py-9 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
