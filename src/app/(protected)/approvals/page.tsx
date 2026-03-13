'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { Approval, User } from '@/types';
import { 
  CheckSquare, CheckCircle2, XCircle, Search, 
  Clock, AlertCircle, Loader2, Star, ShoppingBag, MessageSquare
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ApprovalsPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [approvals, setApprovals] = useState<(Approval & { requester: User; approver?: User })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'task_completion' | 'reward_redemption'>('all');

  useEffect(() => {
    if (user && user.role !== 'admin' && user.role !== 'department_head') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const res = await dp.getApprovals({ status: 'pending' });
      setApprovals(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && (user.role === 'admin' || user.role === 'department_head')) {
      fetchData();
    }
  }, [user]);

  const handleAction = async (approvalId: string, newStatus: 'approved' | 'rejected') => {
    if (!user) return;
    setProcessingId(approvalId);
    try {
      const dp = getDataProvider();
      await dp.updateApproval(approvalId, { 
        status: newStatus, 
        approver_id: user.id,
        approver_comment: newStatus === 'approved' ? 'تم الاعتماد' : 'تم الرفض'
      });
      
      // Remove from list
      setApprovals(prev => prev.filter(a => a.id !== approvalId));
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء معالجة الطلب');
    } finally {
      setProcessingId(null);
    }
  };

  if (!user || (user.role !== 'admin' && user.role !== 'department_head')) return null;

  const filteredApprovals = filter === 'all' 
    ? approvals 
    : approvals.filter(a => a.target_type === filter);

  return (
    <div className="approvals-page w-full flex flex-col gap-6 animate-fade-in pb-10">
      
      <div className="page-header flex flex-col md:flex-row md:items-center justify-between bg-gradient-to-l from-brand-600/5 to-transparent p-6 rounded-2xl border border-brand-500/20 backdrop-blur-sm relative overflow-hidden gap-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3"></div>
        <div>
          <h1 className="heading-2 flex items-center gap-3 relative z-10 text-brand-700">
            <CheckSquare className="text-warning drop-shadow-sm" size={28} />
            مركز الاعتمادات الموحد
          </h1>
          <p className="text-secondary text-sm mt-1 relative z-10">إدارة طلبات إنجاز المهام واسترداد المكافآت</p>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <div className="flex bg-surface-card border border-default p-1 rounded-lg">
            <button 
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${filter === 'all' ? 'bg-brand text-white shadow-sm' : 'hover:bg-surface-hover'}`}
            >
              الكل
            </button>
            <button 
              onClick={() => setFilter('task_completion')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${filter === 'task_completion' ? 'bg-brand text-white shadow-sm' : 'hover:bg-surface-hover'}`}
            >
              المهام
            </button>
            <button 
              onClick={() => setFilter('reward_redemption')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${filter === 'reward_redemption' ? 'bg-brand text-white shadow-sm' : 'hover:bg-surface-hover'}`}
            >
              المكافآت
            </button>
          </div>
          <div className="badge badge-warning text-sm py-2 px-4 shadow-sm border border-warning/20 font-bold">
            {approvals.length} طلبات معلقة
          </div>
        </div>
      </div>

      <div className="bg-surface-card border border-default rounded-xl overflow-hidden shadow-sm min-h-[400px]">
        {isLoading ? (
          <div className="flex justify-center flex-col items-center h-64 gap-3 text-secondary">
            <Loader2 size={32} className="animate-spin text-brand" />
            <p>جاري جلب الطلبات...</p>
          </div>
        ) : filteredApprovals.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-surface-hover/80 text-secondary text-xs uppercase border-b border-light">
                <tr>
                  <th className="px-6 py-4 font-semibold">النوع</th>
                  <th className="px-6 py-4 font-semibold">الطلب / التفاصيل</th>
                  <th className="px-6 py-4 font-semibold">صاحب الطلب</th>
                  <th className="px-6 py-4 font-semibold text-center">القيمة</th>
                  <th className="px-6 py-4 font-semibold">تاريخ الطلب</th>
                  <th className="px-6 py-4 font-semibold text-center">الإجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light">
                {filteredApprovals.map(approval => (
                  <tr key={approval.id} className="hover:bg-brand-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      {approval.target_type === 'task_completion' ? (
                        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100" title="إنجاز مهمة">
                          <CheckSquare size={18} />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100" title="استرداد مكافأة">
                          <ShoppingBag size={18} />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-primary text-base group-hover:text-brand-600 transition-colors">
                        {approval.metadata?.title || (approval.target_type === 'task_completion' ? 'طلب اعتماد مهمة' : 'طلب استرداد مكافأة')}
                      </div>
                      {approval.requester_comment && (
                        <div className="text-xs text-secondary flex items-center gap-1 mt-1">
                          <MessageSquare size={12} className="text-tertiary" />
                          {approval.requester_comment}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-surface border border-light flex items-center justify-center overflow-hidden">
                          {approval.requester?.avatar_url ? (
                            <img src={approval.requester.avatar_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px] font-bold">{approval.requester?.full_name?.charAt(0) || 'U'}</span>
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-medium text-primary text-sm">{approval.requester?.full_name}</span>
                          <span className="text-[10px] text-tertiary uppercase tracking-wider">{approval.requester?.job_title}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex items-center gap-1.5 bg-warning-50 text-warning-700 font-black px-3 py-1.5 rounded-full border border-warning-200 shadow-sm">
                        <Star size={16} className="fill-warning-500 text-warning-500" /> {approval.metadata?.points || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-secondary font-medium">
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} className="text-tertiary" /> 
                        {new Date(approval.created_at).toLocaleDateString('ar-SA')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-3">
                        <button 
                          onClick={() => handleAction(approval.id, 'approved')}
                          disabled={processingId === approval.id}
                          className="btn btn-sm text-success-700 bg-success-50 border border-success-200 hover:bg-success-600 hover:text-white hover:border-success-600 flex gap-1.5 min-w-[100px] justify-center transition-all shadow-sm"
                        >
                          {processingId === approval.id ? <Loader2 size={16} className="animate-spin" /> : <><CheckCircle2 size={16} /> اعتماد</>}
                        </button>
                        <button 
                          onClick={() => handleAction(approval.id, 'rejected')}
                          disabled={processingId === approval.id}
                          className="btn btn-sm text-error-700 bg-error-50 border border-error-200 hover:bg-error-600 hover:text-white hover:border-error-600 flex gap-1.5 min-w-[100px] justify-center transition-all shadow-sm"
                        >
                          <XCircle size={16} /> رفض
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex justify-center flex-col items-center h-64 gap-4 text-secondary">
            <CheckSquare size={64} className="opacity-20 text-success" />
            <h3 className="heading-3 text-primary">لا توجد طلبات بانتظار المراجعة</h3>
            <p>جميع الاعتمادات تم إنجازها. عمل رائع!</p>
          </div>
        )}
      </div>
    </div>
  );
}
