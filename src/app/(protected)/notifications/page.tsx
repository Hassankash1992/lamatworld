'use client';

import React, { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useNotifications } from '@/hooks/useNotifications';
import {
  Bell,
  CheckCircle2,
  CheckCheck,
  Target,
  Star,
  FolderKanban,
  AlertTriangle,
  Info,
  Loader2,
} from 'lucide-react';

const typeIcons: Record<string, React.ReactNode> = {
  task: <CheckCircle2 size={18} />,
  project: <FolderKanban size={18} />,
  goal: <Target size={18} />,
  points: <Star size={18} />,
  system: <Info size={18} />,
  department: <AlertTriangle size={18} />,
};

const typeColors: Record<string, string> = {
  task: 'var(--status-info)',
  project: 'var(--brand-500)',
  goal: 'var(--status-success)',
  points: '#f59e0b',
  system: 'var(--status-warning)',
  department: '#8b5cf6',
};

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { notifications, unreadCount, isLoading, markAsRead, markAllAsRead } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filteredNotifications = filter === 'unread'
    ? notifications.filter(n => !n.is_read)
    : notifications;

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffH = Math.floor(diffMs / (1000 * 60 * 60));
    const diffD = Math.floor(diffH / 24);
    if (diffH < 1) return 'الآن';
    if (diffH < 24) return `منذ ${diffH} ساعة`;
    if (diffD < 7) return `منذ ${diffD} يوم`;
    return date.toLocaleDateString('ar-SA');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="notifications-page max-w-3xl mx-auto w-full flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <h1 className="heading-2 flex items-center gap-3">
            <Bell className="text-brand" />
            {t('sidebar.notifications')}
          </h1>
          {unreadCount > 0 && (
            <span className="badge badge-brand">{unreadCount} جديد</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={markAllAsRead}>
            <CheckCheck size={16} />
            قراءة الكل
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex bg-surface-input rounded-md p-1 border border-default w-fit">
        <button
          className={`px-4 py-2 text-sm font-medium rounded transition-colors ${filter === 'all' ? 'bg-surface-card text-primary shadow-sm' : 'text-secondary'}`}
          onClick={() => setFilter('all')}
        >
          الكل ({notifications.length})
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium rounded transition-colors ${filter === 'unread' ? 'bg-surface-card text-primary shadow-sm' : 'text-secondary'}`}
          onClick={() => setFilter('unread')}
        >
          غير مقروءة ({unreadCount})
        </button>
      </div>

      {/* Notification List */}
      <div className="flex flex-col gap-3">
        {filteredNotifications.length === 0 ? (
          <div className="bg-surface-card border border-default rounded-xl p-12 text-center">
            <Bell size={40} className="mx-auto text-tertiary mb-4 opacity-40" />
            <h3 className="font-semibold text-primary mb-2">لا توجد إشعارات</h3>
            <p className="text-sm text-secondary">ستظهر الإشعارات هنا عند وجود تحديثات جديدة</p>
          </div>
        ) : (
          filteredNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`bg-surface-card border rounded-xl p-4 flex items-start gap-4 transition-all hover:shadow-md cursor-pointer ${
                notif.is_read ? 'border-default opacity-75' : 'border-brand-200 dark:border-brand-800 bg-brand-50/30 dark:bg-brand-900/10'
              }`}
              onClick={() => !notif.is_read && markAsRead(notif.id)}
            >
              {/* Icon */}
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: `${typeColors[notif.type] || 'var(--brand-500)'}15`,
                  color: typeColors[notif.type] || 'var(--brand-500)',
                }}
              >
                {typeIcons[notif.type] || <Bell size={18} />}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className={`text-sm font-semibold ${notif.is_read ? 'text-secondary' : 'text-primary'}`}>
                    {notif.title}
                  </h4>
                  {!notif.is_read && (
                    <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-secondary leading-relaxed">{notif.message}</p>
                <span className="text-xs text-tertiary mt-2 block">{formatTime(notif.created_at)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
