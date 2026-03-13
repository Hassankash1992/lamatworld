'use client';

import { useState, useEffect, useCallback } from 'react';
import { getDataProvider } from '@/lib/data/provider';
import type { Habit, HabitLog } from '@/types';
import { useAuth } from '@/components/providers/AuthProvider';

export function useHabits() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    const dp = getDataProvider();
    const data = await dp.getHabits();
    setHabits(data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logHabit = useCallback(async (habitId: string) => {
    if (!user) return;
    const dp = getDataProvider();
    await dp.logHabit(habitId, user.id);
    await refresh();
  }, [user, refresh]);

  const createHabit = useCallback(async (data: Partial<Habit>) => {
    if (!user) return;
    const dp = getDataProvider();
    await dp.createHabit({ ...data, created_by: user.id });
    await refresh();
  }, [user, refresh]);

  return { habits, isLoading, refresh, logHabit, createHabit };
}
