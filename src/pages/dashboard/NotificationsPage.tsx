import { useState } from 'react';
import { ArrowRight, Bell, CheckCheck } from 'lucide-react';
import { DashboardRoute, PlatformNotification } from '../../types/platform';

interface NotificationsPageProps {
  notifications: PlatformNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onNavigate: (route: DashboardRoute) => void;
}

export function NotificationsPage({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  onNavigate,
}: NotificationsPageProps) {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const visibleItems =
    filter === 'unread'
      ? notifications.filter((n) => !n.read)
      : notifications;

  const handleOpenTarget = (item: PlatformNotification) => {
    if (!item.read) {
      onMarkRead(item.id);
    }
    onNavigate(item.targetRoute);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5DFD3]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
            Notifications
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
            Platform updates and study reminders
          </h1>
          <p className="text-sm sm:text-base text-[#57534E]">
            Stay informed about newly added sample studies, community preview activity, and workspace tools.
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] transition-colors cursor-pointer"
              >
                <CheckCheck className="w-4 h-4" aria-hidden="true" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClearAll}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-[#57534E] hover:text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] transition-colors cursor-pointer"
            >
              Clear list
            </button>
          </div>
        )}
      </header>

      {notifications.length > 0 && (
        <div
          role="tablist"
          aria-label="Filter notifications"
          className="flex items-center gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-[#1B365D] text-[#FAF8F4]'
                : 'bg-[#FFFFFF] border border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'unread'}
            onClick={() => setFilter('unread')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              filter === 'unread'
                ? 'bg-[#1B365D] text-[#FAF8F4]'
                : 'bg-[#FFFFFF] border border-[#E5DFD3] text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#F2EDE4] text-[#9A6B2F] flex items-center justify-center mx-auto">
            <Bell className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {filter === 'unread'
                ? 'No unread notifications'
                : 'You are all caught up'}
            </h2>
            <p className="text-sm text-[#57534E]">
              {filter === 'unread'
                ? 'Every notification has been marked as read.'
                : 'New sample updates and study reminders will appear here.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard-home')}
            className="px-4 py-2 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl divide-y divide-[#E5DFD3]">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                item.read ? 'bg-[#FFFFFF]' : 'bg-[#F2EDE4]/45'
              }`}
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                  <span className="font-semibold text-[#1B365D]">
                    {item.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.timeLabel}</span>
                  {!item.read && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#9A6B2F]">
                        Unread
                      </span>
                    </>
                  )}
                </div>
                <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
                  {item.title}
                </h2>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {!item.read && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(item.id)}
                    className="px-3 py-2 text-xs font-medium text-[#57534E] border border-[#E5DFD3] bg-[#FAF8F4] rounded-lg hover:text-[#1C1917] cursor-pointer"
                  >
                    Mark Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleOpenTarget(item)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] transition-colors cursor-pointer"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
