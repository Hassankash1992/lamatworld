'use client';

import { useState, useCallback, useEffect } from 'react';
import { getDataProvider } from '@/lib/data/provider';
import type { PointsEntry } from '@/types';
import { useAuth } from '@/components/providers/AuthProvider';

export function usePoints() {
  const [history, setHistory] = useState<PointsEntry[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [leaderboard, setLeaderboard] = useState<{ id: string; name: string; avatar: string; points: number; rank: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchPoints = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const dp = getDataProvider();
      const stats = await dp.getDashboardStats(user.id, user.role);
      setTotalPoints(stats.total_points);
      
      const entries = await dp.getPointsLedger(user.id);
      setHistory(entries);

      const board = await dp.getLeaderboard(10);
      setLeaderboard(board);
    } catch (err: any) {
       console.error("Failed to fetch points", err);
       setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchPoints();
  }, [fetchPoints]);

  return { history, totalPoints, leaderboard, isLoading, error, refresh: fetchPoints };
}
