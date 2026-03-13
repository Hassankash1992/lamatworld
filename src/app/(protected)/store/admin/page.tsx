'use client';

import React, { useEffect, useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { Reward, RewardRedemption, User } from '@/types';
import { Store, Settings, Plus, Star, Gift, CheckCircle2, XCircle, Search, Save, Package } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function StoreAdminPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();

  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<(RewardRedemption & { user: User; reward: Reward })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'rewards' | 'redemptions'>('redemptions');
  
  // Create/Edit State
  const [isEditing, setIsEditing] = useState<Reward | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<Partial<Reward>>({});

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/store');
    }
  }, [user, router]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const [allRewards, allRedemptions] = await Promise.all([
        dp.getStoreRewards(),
        dp.getRewardRedemptions()
      ]);
      setRewards(allRewards);
      setRedemptions(allRedemptions);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') fetchData();
  }, [user]);

  const handleSaveReward = async () => {
    if (!formData.title || !formData.points_cost) return alert('يرجى ملء الحقول الأساسية');
    
    try {
      const dp = getDataProvider();
      formData.created_by = user?.id;
      if (isEditing) {
        await dp.updateReward(isEditing.id, formData);
      } else {
        await dp.createReward(formData);
      }
      setIsEditing(null);
      setIsCreating(false);
      setFormData({});
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReward = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه المكافأة؟')) return;
    try {
      await getDataProvider().deleteReward(id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (user?.role !== 'admin') return null;

  return (
    <div className="store-admin-page w-full flex flex-col gap-6 animate-fade-in relative pb-10">
      {/* Header */}
      <div className="page-header flex items-center justify-between">
        <h1 className="heading-2 flex items-center gap-3">
          <Settings className="text-brand" />
          إدارة المتجر والمكافآت
        </h1>
        <button className="btn btn-secondary" onClick={() => router.push('/store')}>
          العودة للمتجر
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-light gap-8 px-4">
        <button 
          className={`pb-3 font-bold text-sm border-b-2 transition-colors ${activeTab === 'redemptions' ? 'border-brand-500 text-brand-600' : 'border-transparent text-secondary hover:text-primary'}`}
          onClick={() => setActiveTab('redemptions')}
        >
          طلبات الاستبدال 
          {redemptions.filter(r => r.status === 'pending').length > 0 && (
            <span className="badge badge-error mr-2">{redemptions.filter(r => r.status === 'pending').length}</span>
          )}
        </button>
        <button 
          className={`pb-3 font-bold text-sm border-b-2 transition-colors ${activeTab === 'rewards' ? 'border-brand-500 text-brand-600' : 'border-transparent text-secondary hover:text-primary'}`}
          onClick={() => setActiveTab('rewards')}
        >
          المكافآت وإدارة المخزون
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center p-10"><div className="animate-spin text-brand"><Settings size={32} /></div></div>
      ) : activeTab === 'redemptions' ? (
        <div className="bg-surface-card border border-default rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm text-right">
            <thead className="bg-surface-hover/80 text-secondary text-xs uppercase border-b border-light">
              <tr>
                <th className="px-6 py-4 font-semibold">الموظف</th>
                <th className="px-6 py-4 font-semibold">المكافأة</th>
                <th className="px-6 py-4 font-semibold">التكلفة</th>
                <th className="px-6 py-4 font-semibold">التاريخ</th>
                <th className="px-6 py-4 font-semibold text-center">الإجراءات / الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light">
              {redemptions.length > 0 ? (
                redemptions.map(red => (
                  <tr key={red.id} className="hover:bg-surface-hover/50">
                    <td className="px-6 py-4">
                      <div className="font-bold text-primary">{red.user?.full_name}</div>
                      <div className="text-xs text-tertiary">{red.user?.email}</div>
                    </td>
                    <td className="px-6 py-4 font-semibold">{red.reward?.title}</td>
                    <td className="px-6 py-4"><span className="text-warning font-bold flex items-center gap-1"><Star size={14} className="fill-warning"/> {red.points_spent}</span></td>
                    <td className="px-6 py-4 text-xs text-secondary">{new Date(red.created_at).toLocaleString('ar-SA')}</td>
                    <td className="px-6 py-4 text-center">
                      {red.status === 'pending' ? (
                        <div className="flex items-center justify-center gap-2">
                          <button className="btn btn-sm text-success border-success/30 hover:bg-success/10 flex gap-1">
                            <CheckCircle2 size={16} /> تسليم
                          </button>
                          <button className="btn btn-sm text-error border-error/30 hover:bg-error/10 flex gap-1">
                            <XCircle size={16} /> رفض
                          </button>
                        </div>
                      ) : (
                        <span className={`badge ${red.status === 'fulfilled' ? 'badge-success' : 'badge-error'}`}>
                          {red.status === 'fulfilled' ? 'تم التسليم' : 'مرفوض'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={5} className="text-center py-10 text-secondary">لا توجد طلبات استبدال حالياً</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex justify-end">
            <button 
              className="btn btn-primary flex items-center gap-2"
              onClick={() => { setIsCreating(true); setIsEditing(null); setFormData({ status: 'active', points_cost: 1000, icon: 'Gift' }); }}
            >
              <Plus size={18} /> إضافة مكافأة جديدة
            </button>
          </div>

          {(isCreating || isEditing) && (
            <div className="bg-surface-card border border-brand-300 rounded-xl p-6 shadow-md animate-slide-up flex flex-col gap-4">
              <h3 className="heading-3 border-b border-light pb-3">{isEditing ? 'تعديل المكافأة' : 'مكافأة جديدة'}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-secondary">اسم المكافأة</label>
                  <input type="text" className="input" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="مثال: يوم إجازة" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-secondary">التكلفة (نقاط)</label>
                  <input type="number" className="input" value={formData.points_cost || 0} onChange={e => setFormData({...formData, points_cost: parseInt(e.target.value)})} />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-sm font-semibold text-secondary">الوصف التفصيلي</label>
                  <textarea className="input min-h-[80px]" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-secondary">الكمية المتاحة (اتركه فارغاً لكمية لا نهائية)</label>
                  <input type="number" className="input" value={formData.stock === undefined ? '' : formData.stock} onChange={e => setFormData({...formData, stock: e.target.value ? parseInt(e.target.value) : undefined})} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-secondary">الحالة</label>
                  <select className="input" value={formData.status || 'active'} onChange={e => setFormData({...formData, status: e.target.value as any})}>
                    <option value="active">مفعل (نشط)</option>
                    <option value="inactive">غير مفعل</option>
                    <option value="out_of_stock">نفذت الكمية</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-4">
                <button className="btn btn-secondary border-none" onClick={() => { setIsCreating(false); setIsEditing(null); }}>إلغاء</button>
                <button className="btn btn-primary flex items-center gap-2" onClick={handleSaveReward}><Save size={16} /> حفظ</button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {rewards.map(reward => (
              <div key={reward.id} className="card p-5 border border-default flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <h4 className="font-bold text-lg text-primary">{reward.title}</h4>
                  <span className={`badge ${reward.status === 'active' ? 'badge-success' : reward.status === 'inactive' ? 'badge-neutral' : 'badge-error'}`}>
                    {reward.status === 'active' ? 'نشط' : reward.status === 'inactive' ? 'غير نشط' : 'نفذت الكمية'}
                  </span>
                </div>
                <p className="text-sm text-secondary line-clamp-2">{reward.description}</p>
                <div className="flex items-center gap-4 mt-2 text-sm font-semibold">
                  <span className="flex items-center gap-1 text-warning"><Star size={16} className="fill-warning"/> {reward.points_cost} نقطة</span>
                  {reward.stock !== undefined && <span className="flex items-center gap-1 text-info"><Package size={16} /> مخزون: {reward.stock}</span>}
                </div>
                
                <div className="flex gap-2 mt-4 pt-4 border-t border-light">
                  <button className="flex-1 btn btn-sm btn-secondary" onClick={() => { setIsEditing(reward); setFormData(reward); setIsCreating(false); }}>تعديل</button>
                  <button className="flex-1 btn btn-sm border-error/30 text-error hover:bg-error/10" onClick={() => handleDeleteReward(reward.id)}>حذف</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
