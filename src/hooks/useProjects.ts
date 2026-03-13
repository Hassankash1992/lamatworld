'use client';

import { useState, useCallback, useEffect } from 'react';
import { getDataProvider } from '@/lib/data/provider';
import type { Project, User, Task, ProjectMember } from '@/types';
import { useAuth } from '@/components/providers/AuthProvider';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const dp = getDataProvider();
      const data = await dp.getProjects();
      setProjects(data);
    } catch (err: any) {
      setError(err.message || 'فشل في جلب المشاريع');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const createProject = async (data: Partial<Project>) => {
    setError(null);
    try {
      const dp = getDataProvider();
      const res = await dp.createProject({
        ...data,
      });
      if (res.success && res.data) {
        setProjects(prev => [...prev, res.data!]);
        return { success: true, data: res.data };
      }
      return { success: false, error: res.error };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateProject = async (id: string, data: Partial<Project>) => {
    setError(null);
    try {
      const dp = getDataProvider();
      const res = await dp.updateProject(id, data);
      if (res.success && res.data) {
        setProjects(prev => prev.map(p => (p.id === id ? res.data! : p)));
        return { success: true, data: res.data };
      }
      return { success: false, error: res.error };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    projects,
    isLoading,
    error,
    refresh: fetchProjects,
    createProject,
    updateProject,
  };
}

export function useProjectDetails(id: string) {
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<(ProjectMember & { user: User })[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDetails = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const proj = await dp.getProjectById(id);
      setProject(proj);
      
      // In a real app we would have an endpoint for this, we'll fake it here
      const allTasks = await dp.getTasks();
      setTasks(allTasks.filter(t => t.project_id === id));

      const projMembers = await dp.getProjectMembers(id);
      setMembers(projMembers);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const addMember = async (userId: string) => {
    if (!id) return;
    const dp = getDataProvider();
    const res = await dp.addProjectMember(id, userId);
    if (res.success) fetchDetails();
    return res;
  };

  const removeMember = async (userId: string) => {
    if (!id) return;
    const dp = getDataProvider();
    const res = await dp.removeProjectMember(id, userId);
    if (res.success) fetchDetails();
    return res;
  };

  return {
    project,
    tasks,
    members,
    isLoading,
    refresh: fetchDetails,
    addMember,
    removeMember,
  };
}
