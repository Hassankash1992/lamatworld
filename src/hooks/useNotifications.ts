import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { Notification } from '@/types';
import { supabase } from '@/lib/supabase/client';

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const [list, count] = await Promise.all([
        dp.getNotifications(user.id),
        dp.getUnreadCount(user.id)
      ]);
      setNotifications(list);
      setUnreadCount(count);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const markAsRead = async (id: string) => {
    if (!user) return;
    const dp = getDataProvider();
    const res = await dp.markAsRead(id);
    if (res.success) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
    return res;
  };

  const markAllAsRead = async () => {
    if (!user) return;
    const dp = getDataProvider();
    const res = await dp.markAllAsRead(user.id);
    if (res.success) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    }
    return res;
  };

  useEffect(() => {
    refresh();

    if (!user) return;

    // Real-time subscription (only if Supabase is active)
    const dpType = process.env.NEXT_PUBLIC_DATA_PROVIDER;
    if (dpType === 'supabase' && supabase) {
      const channel = supabase
        .channel(`notifications-${user.id}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
          () => {
            refresh();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user, refresh]);

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    refresh
  };
}
