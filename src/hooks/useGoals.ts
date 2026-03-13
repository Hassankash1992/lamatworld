'use client';

import { useState, useCallback, useEffect } from 'react';
import { getDataProvider } from '@/lib/data/provider';
import type { Goal, GoalStage, Habit, HabitLog } from '@/types';
import { useAuth } from '@/components/providers/AuthProvider';

// ── Goals ──
export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGoals = useCallback(async () => {
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const data = await dp.getGoals();
      setGoals(data);
    } catch (err: any) {
      setError(err.message || 'فشل في جلب الأهداف');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  return { goals, isLoading, error, refresh: fetchGoals };
}

export function useGoalDetails(goalId: string) {
  const [goal, setGoal] = useState<Goal | null>(null);
  const [stages, setStages] = useState<GoalStage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDetails = useCallback(async () => {
    if (!goalId) return;
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const [goalData, stagesData] = await Promise.all([
        dp.getGoalById(goalId),
        dp.getGoalStages(goalId),
      ]);
      setGoal(goalData);
      setStages(stagesData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [goalId]);

  useEffect(() => { fetchDetails(); }, [fetchDetails]);

  return { goal, stages, isLoading, refresh: fetchDetails };
}

// ── Habits ──

export interface HabitWithStreak extends Habit {
  current_streak: number;
  total_logs: number;
  is_completed_today: boolean;
}

export function useHabits() {
  const [habits, setHabits] = useState<HabitWithStreak[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const fetchHabits = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const data = await dp.getHabits();
      // Compute streak from habit logs
      const todayStr = new Date().toISOString().split('T')[0];
      const habitsWithStreak: HabitWithStreak[] = await Promise.all(
        data.map(async (h: Habit) => {
          const logs = await dp.getHabitLogs(h.id, user.id);
          const streak = logs.length > 0 ? Math.max(...logs.map((l: any) => l.streak_count)) : 0;
          const is_completed_today = logs.some((l: any) => l.completed_at.startsWith(todayStr));
          return { ...h, current_streak: streak, total_logs: logs.length, is_completed_today };
        })
      );
      setHabits(habitsWithStreak);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchHabits(); }, [fetchHabits]);

  const toggleHabitCompletion = async (habitId: string) => {
    if (!user) return;
    try {
      const dp = getDataProvider();
      const habit = habits.find((h: HabitWithStreak) => h.id === habitId);
      if (!habit) return;

      // Optimistic update for UI feel
      const wasCompleted = habit.is_completed_today;
      setHabits((prev: HabitWithStreak[]) => prev.map((h: HabitWithStreak) => 
        h.id === habitId ? { 
          ...h, 
          is_completed_today: !wasCompleted,
          current_streak: wasCompleted ? Math.max(0, h.current_streak - 1) : h.current_streak + 1 
        } : h
      ));

      await dp.logHabit(habitId, user.id);
      
      // Auto award points only when toggling ON
      if (!wasCompleted) {
        await dp.addPoints({
          user_id: user.id,
          amount: habit.points_value,
          reason: `إكمال العادة: ${habit.title}`,
          source_type: 'habit',
          source_id: habit.id,
        });
      } else {
        // Deduct points when toggling OFF (undo)
        await dp.addPoints({
          user_id: user.id,
          amount: -habit.points_value,
          reason: `إلغاء إكمال العادة: ${habit.title}`,
          source_type: 'habit',
          source_id: habit.id,
        });
      }

      // Silently refresh to get exact true server state back
      fetchHabits();
    } catch (err) {
      console.error('Failed to log habit', err);
    }
  };

  const createHabit = async (data: Partial<Habit>) => {
    if (!user) return;
    try {
      const dp = getDataProvider();
      await dp.createHabit({ ...data, points_value: data.points_value || 10, created_by: user.id });
      await fetchHabits();
    } catch (err) {
      console.error('Failed to create habit', err);
    }
  };

  const updateHabit = async (id: string, data: Partial<Habit>) => {
    if (!user) return;
    try {
      const dp = getDataProvider();
      await dp.updateHabit(id, data);
      await fetchHabits();
    } catch (err) {
      console.error('Failed to update habit', err);
    }
  };

  const deleteHabit = async (id: string) => {
    if (!user) return;
    try {
      const dp = getDataProvider();
      await dp.deleteHabit(id);
      await fetchHabits();
    } catch (err) {
      console.error('Failed to delete habit', err);
    }
  };

  return { habits, isLoading, refresh: fetchHabits, toggleHabitCompletion, createHabit, updateHabit, deleteHabit };
}
