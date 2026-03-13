'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useNotifications } from '@/hooks/useNotifications';
import { useRouter, usePathname } from 'next/navigation';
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
  X,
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

export default function NotificationsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();
  const { notifications, unreadCount, isLoading, markAsRead, markAllAsRead, refresh } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      refresh(); // Refresh notifications when opening
    };
    
    // Listen for custom event
    window.addEventListener('open-notifications', handleOpen);
    
    // If we land on the actual /notifications path, just open the modal and redirect to dashboard
    if (pathname === '/notifications') {
      setIsOpen(true);
      router.replace('/dashboard');
    }

    return () => {
      window.removeEventListener('open-notifications', handleOpen);
    };
  }, [pathname, router, refresh]);

  if (!isOpen) return null;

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

  return (
    <div 
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)',
        paddingTop: '4rem', paddingBottom: '4rem'
      }}
      onClick={() => setIsOpen(false)}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--surface-card)', width: '100%', maxWidth: '36rem',
          borderRadius: '1.5rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
          display: 'flex', flexDirection: 'column', maxHeight: '80vh',
          animation: 'fadeInScale 0.2s ease-out'
        }}
      >
        {/* Header */}
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell className="text-brand" size={24} />
              {t('sidebar.notifications')}
            </h2>
            {unreadCount > 0 && (
              <span className="badge badge-brand">{unreadCount} جديد</span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                style={{ background: 'var(--surface-hover)', border: 'none', color: 'var(--text-secondary)', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}
              >
                <CheckCheck size={16} />
                قراءة الكل
              </button>
            )}
            <button 
              onClick={() => setIsOpen(false)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-tertiary)', padding: '0.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ display: 'flex', background: 'var(--surface-input)', borderRadius: '0.5rem', padding: '0.25rem', width: 'fit-content' }}>
            <button
              style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', fontWeight: 600, borderRadius: '0.375rem', transition: 'all 0.2s', border: 'none', cursor: 'pointer', background: filter === 'all' ? 'var(--surface-card)' : 'transparent', color: filter === 'all' ? 'var(--text-primary)' : 'var(--text-secondary)', boxShadow: filter === 'all' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
              onClick={() => setFilter('all')}
            >
              الكل ({notifications.length})
            </button>
            <button
              style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', fontWeight: 600, borderRadius: '0.375rem', transition: 'all 0.2s', border: 'none', cursor: 'pointer', background: filter === 'unread' ? 'var(--surface-card)' : 'transparent', color: filter === 'unread' ? 'var(--text-primary)' : 'var(--text-secondary)', boxShadow: filter === 'unread' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
              onClick={() => setFilter('unread')}
            >
              غير مقروءة ({unreadCount})
            </button>
          </div>
        </div>

        {/* Notification List (Scrollable) */}
        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
              <Loader2 size={32} className="animate-spin" style={{ color: 'var(--brand-500)' }} />
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Bell size={40} style={{ color: 'var(--text-tertiary)', marginBottom: '1rem', opacity: 0.4 }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>لا توجد إشعارات</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>ستظهر الإشعارات هنا عند وجود تحديثات جديدة</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => !notif.is_read && markAsRead(notif.id)}
                style={{
                  background: notif.is_read ? 'var(--surface-card)' : 'rgba(var(--brand-500-rgb, 124, 58, 237), 0.05)',
                  border: `1px solid ${notif.is_read ? 'var(--border-default)' : 'var(--brand-300)'}`,
                  borderRadius: '0.75rem',
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  cursor: notif.is_read ? 'default' : 'pointer',
                  transition: 'all 0.2s',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {!notif.is_read && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: 'var(--brand-500)' }} />}
                
                {/* Icon */}
                <div
                  style={{
                    width: '2.5rem', height: '2.5rem', borderRadius: '0.5rem',
                    flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backgroundColor: `${typeColors[notif.type] || 'var(--brand-500)'}15`,
                    color: typeColors[notif.type] || 'var(--brand-500)',
                  }}
                >
                  {typeIcons[notif.type] || <Bell size={18} />}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600, margin: 0, color: notif.is_read ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                      {notif.title}
                    </h4>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>{notif.message}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '0.5rem', display: 'block' }}>{formatTime(notif.created_at)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
