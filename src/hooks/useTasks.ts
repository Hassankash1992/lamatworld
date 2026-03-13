'use client';

import { useState, useCallback, useEffect } from 'react';
import { getDataProvider } from '@/lib/data/provider';
import type { Task, TaskComment, TaskChecklist, User } from '@/types';
import type { TaskFilters } from '@/lib/data/interfaces';
import { useAuth } from '@/components/providers/AuthProvider';

export function useTasks(initialFilters?: TaskFilters) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState<TaskFilters>(initialFilters || {});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const dp = getDataProvider();
      const data = await dp.getTasks(filters);
      setTasks(data);
    } catch (err: any) {
      setError(err.message || 'فشل في جلب المهام');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (data: Partial<Task>) => {
    setError(null);
    try {
      const dp = getDataProvider();
      const res = await dp.createTask({
        ...data,
        created_by: user?.id,
      });
      if (res.success && res.data) {
        setTasks(prev => [...prev, res.data!]);
        return { success: true, data: res.data };
      }
      return { success: false, error: res.error };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateTask = async (id: string, data: Partial<Task>) => {
    setError(null);
    try {
      const dp = getDataProvider();
      const res = await dp.updateTask(id, data);
      if (res.success && res.data) {
        setTasks(prev => prev.map(t => (t.id === id ? res.data! : t)));
        return { success: true, data: res.data };
      }
      return { success: false, error: res.error };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateTaskStatus = async (id: string, newStatus: Task['status']) => {
    const task = tasks.find(t => t.id === id);
    if (!task || !user) return { success: false, error: 'المهمة غير موجودة' };

    // Approval Workflow Logic
    let dataToUpdate: Partial<Task> = { status: newStatus };

    if (newStatus === 'completed') {
      dataToUpdate.completion_date = new Date().toISOString();
      // If task requires approval, we force it to 'waiting_review' instead
      if (task.approval_required && user.role === 'employee') {
        dataToUpdate.status = 'waiting_review';
      } else if (!task.approval_required) {
         // Auto-approve and award points if no approval needed
         awardPointsForTask(task);
      }
    } else if (newStatus === 'approved') {
      dataToUpdate.reviewed_by = user.id;
      // Award points on approval
      awardPointsForTask(task);
    } else if (newStatus === 'rejected') {
      dataToUpdate.reviewed_by = user.id;
    }

    // Optimistic update
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...dataToUpdate } : t)));

    return await updateTask(id, dataToUpdate);
  };

  const awardPointsForTask = async (task: Task) => {
    if (task.points_value <= 0) return;
    try {
      const dp = getDataProvider();
      await Promise.all(task.assigned_to.map(userId => 
        dp.addPoints({
          user_id: userId,
          amount: task.points_value,
          reason: `إنجاز المهمة: ${task.title}`,
          source_type: 'task',
          source_id: task.id,
          awarded_by: user?.id,
        })
      ));
    } catch (err) {
      console.error('Failed to award points', err);
    }
  };

  const deleteTask = async (id: string) => {
    setError(null);
    try {
      const dp = getDataProvider();
      const res = await dp.deleteTask(id);
      if (res.success) {
        setTasks(prev => prev.filter(t => t.id !== id));
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    tasks,
    filters,
    setFilters,
    isLoading,
    error,
    refresh: fetchTasks,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
  };
}

// Separate hook for single task details to avoid over-fetching
export function useTaskDetails(taskId: string | null) {
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<(TaskComment & { user: User })[]>([]);
  const [checklists, setChecklists] = useState<TaskChecklist[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchDetails = useCallback(async () => {
    if (!taskId) return;
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const [taskData, commentsData, checklistsData] = await Promise.all([
        dp.getTaskById(taskId),
        dp.getTaskComments(taskId),
        dp.getTaskChecklists(taskId),
      ]);
      setTask(taskData);
      setComments(commentsData);
      setChecklists(checklistsData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const addComment = async (content: string, userId: string) => {
    if (!taskId) return;
    const dp = getDataProvider();
    const res = await dp.addTaskComment(taskId, content, userId);
    if (res.success) {
      fetchDetails(); // Reload to get user info joined
    }
    return res;
  };

  const deleteComment = async (id: string) => {
    const dp = getDataProvider();
    const res = await dp.deleteTaskComment(id);
    if (res.success) fetchDetails();
    return res;
  };

  const addChecklist = async (title: string) => {
    if (!taskId) return;
    const dp = getDataProvider();
    const res = await dp.addTaskChecklist(taskId, title);
    if (res.success) fetchDetails();
    return res;
  };

  const updateChecklist = async (id: string, is_completed: boolean) => {
    const dp = getDataProvider();
    const res = await dp.updateTaskChecklist(id, is_completed);
    if (res.success) fetchDetails();
    return res;
  };

  const deleteChecklist = async (id: string) => {
    const dp = getDataProvider();
    const res = await dp.deleteTaskChecklist(id);
    if (res.success) fetchDetails();
    return res;
  };

  return {
    task,
    comments,
    checklists,
    isLoading,
    refresh: fetchDetails,
    addComment,
    deleteComment,
    addChecklist,
    updateChecklist,
    deleteChecklist,
  };
}
