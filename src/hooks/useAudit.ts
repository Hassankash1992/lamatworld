'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { getDataProvider } from '@/lib/data/provider';
import type { ActivityLog, User } from '@/types';
import { useAuth } from '@/components/providers/AuthProvider';

export type ActivityLogWithActor = ActivityLog & { actor: User };

export function useAudit() {
  const [logs, setLogs] = useState<ActivityLogWithActor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchLogs = useCallback(async () => {
    // Only fetch if admin
    if (!user || user.role !== 'admin') {
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    try {
      const dp = getDataProvider();
      const recentLogs = await dp.getActivityLogs({ limit: 50 });
      setLogs(recentLogs);
    } catch (err: any) {
      console.error('Failed to fetch activity logs', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return { logs, isLoading, error, refresh: fetchLogs };
}
