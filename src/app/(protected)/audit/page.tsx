'use client';

import React, { useEffect, useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { ActivityLog, User } from '@/types';
import { FileText, Search, Filter, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

type LogWithActor = ActivityLog & { actor: User };

export default function AuditLogsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  
  const [logs, setLogs] = useState<LogWithActor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [targetTypeFilter, setTargetTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [user, router]);

  useEffect(() => {
    const fetchLogs = async () => {
      setIsLoading(true);
      try {
        const dp = getDataProvider();
        const data = await dp.getActivityLogs();
        setLogs(data);
      } catch (err) {
        console.error('Failed to fetch audit logs:', err);
      } finally {
        setIsLoading(false);
      }
    };
    if (user?.role === 'admin') {
      fetchLogs();
    }
  }, [user]);

  if (user?.role !== 'admin') {
    return null; // or a nice unauthorized page, but useEffect redirects
  }

  const filteredLogs = logs.filter(log => {
    const matchesTarget = targetTypeFilter === 'all' || log.target_type === targetTypeFilter;
    const matchesSearch = log.actor.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.action.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (log.target_type || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTarget && matchesSearch;
  });

  const getActionClass = (action: string) => {
    if (action.includes('delete') || action.includes('remove')) return 'text-error bg-error/10 border-error/20';
    if (action.includes('update') || action.includes('edit')) return 'text-warning bg-warning/10 border-warning/20';
    if (action.includes('create') || action.includes('add')) return 'text-success bg-success/10 border-success/20';
    return 'text-info bg-info/10 border-info/20';
  };

  return (
    <div className="audit-page w-full flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="page-header flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="heading-2 flex items-center gap-3">
            <ShieldAlert className="text-error" />
            سجل النظام (Audit Logs)
          </h1>
          <p className="text-secondary text-sm">تتبع جميع حركات وإجراءات المستخدمين داخل النظام لضمان الأمان.</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-surface-card border border-default rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm">
        <div className="flex gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary" />
            <input
              type="text"
              placeholder="ابحث بالاسم، الإجراء..."
              className="input w-full pr-9 pl-3"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary" />
            <select
              className="input pr-9 pl-8 appearance-none bg-surface"
              value={targetTypeFilter}
              onChange={e => setTargetTypeFilter(e.target.value)}
            >
              <option value="all">كل المكونات</option>
              <option value="task">المهام</option>
              <option value="project">المشاريع</option>
              <option value="goal">الأهداف</option>
              <option value="habit">العادات</option>
              <option value="user">المستخدمين</option>
              <option value="department">الأقسام</option>
            </select>
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none" className="text-tertiary">
                <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-card border border-default rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-surface-hover/80 text-secondary text-xs uppercase border-b border-light">
              <tr>
                <th className="px-6 py-4 font-semibold">المستخدم</th>
                <th className="px-6 py-4 font-semibold">الإجراء</th>
                <th className="px-6 py-4 font-semibold">المكون (Target)</th>
                <th className="px-6 py-4 font-semibold">التفاصيل</th>
                <th className="px-6 py-4 font-semibold">تاريخ التنفيذ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light">
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-8 w-8 rounded-full bg-skeleton inline-block" /> <div className="h-4 w-24 bg-skeleton inline-block mr-2" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-20 bg-skeleton rounded" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-16 bg-skeleton rounded" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-32 bg-skeleton rounded" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-24 bg-skeleton rounded" /></td>
                  </tr>
                ))
              ) : filteredLogs.length > 0 ? (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-surface-hover/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold overflow-hidden shadow-sm border border-light">
                          {log.actor.avatar_url ? (
                            <img src={log.actor.avatar_url} alt={log.actor.full_name} className="w-full h-full object-cover" />
                          ) : (
                            log.actor.full_name.split(' ').map(w => w[0]).join('').slice(0, 2)
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-primary">{log.actor.full_name}</p>
                          <p className="text-xs text-tertiary">{log.actor.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getActionClass(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-secondary font-medium">
                      {log.target_type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-tertiary">
                      {log.metadata ? JSON.stringify(log.metadata) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-secondary text-xs">
                      {new Date(log.created_at).toLocaleString('ar-SA')}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-secondary border-dashed border-2 border-light m-4 rounded-xl">
                    <FileText size={48} className="mx-auto text-tertiary mb-3 opacity-50" />
                    <p>لا توجد سجلات تطابق بحثك حالياً.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
