'use client';

import { useState, useCallback, useEffect } from 'react';
import { getDataProvider } from '@/lib/data/provider';
import type { Department, DepartmentMember, DepartmentHead, User } from '@/types';

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDepartments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const dp = getDataProvider();
      const data = await dp.getDepartments();
      setDepartments(data);
    } catch (err: any) {
      setError(err.message || 'فشل في جلب الأقسام');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const createDepartment = async (data: Partial<Department>) => {
    setError(null);
    try {
      const dp = getDataProvider();
      const res = await dp.createDepartment(data);
      if (res.success && res.data) {
        setDepartments(prev => [...prev, res.data!]);
        return { success: true, data: res.data };
      }
      return { success: false, error: res.error };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateDepartment = async (id: string, data: Partial<Department>) => {
    setError(null);
    try {
      const dp = getDataProvider();
      const res = await dp.updateDepartment(id, data);
      if (res.success && res.data) {
        setDepartments(prev => prev.map(d => d.id === id ? res.data! : d));
        return { success: true, data: res.data };
      }
      return { success: false, error: res.error };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteDepartment = async (id: string) => {
    setError(null);
    try {
      const dp = getDataProvider();
      const res = await dp.deleteDepartment(id);
      if (res.success) {
        setDepartments(prev => prev.filter(d => d.id !== id));
        return { success: true };
      }
      return { success: false, error: res.error };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    departments,
    isLoading,
    error,
    refresh: fetchDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  };
}

export function useDepartmentDetails(id: string) {
  const [department, setDepartment] = useState<Department | null>(null);
  const [members, setMembers] = useState<(DepartmentMember & { user: User })[]>([]);
  const [heads, setHeads] = useState<(DepartmentHead & { user: User })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetails = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const dp = getDataProvider();
      const [deptData, membersData, headsData] = await Promise.all([
        dp.getDepartmentById(id),
        dp.getDepartmentMembers(id),
        dp.getDepartmentHeads(id),
      ]);
      setDepartment(deptData);
      setMembers(membersData);
      setHeads(headsData);
    } catch (err: any) {
      setError(err.message || 'فشل في جلب تفاصيل القسم');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  return {
    department,
    members,
    heads,
    isLoading,
    error,
    refresh: fetchDetails,
  };
}
