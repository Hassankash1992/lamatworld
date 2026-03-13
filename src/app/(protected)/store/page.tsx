'use client';

import React, { useEffect, useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { Reward, RewardRedemption } from '@/types';
import { Store, Star, Clock, Gift, Search, ArrowUpRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function StorePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<(RewardRedemption & { reward: Reward })[]>([]);
  const [userPoints, setUserPoints] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedeeming, setIsRedeeming] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<{text: string, type: 'success'|'error'} | null>(null);

  const showToast = (text: string, type: 'success'|'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchData = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const [allRewards, allRedemptions, points] = await Promise.all([
        dp.getStoreRewards({ status: 'active' }),
        dp.getRewardRedemptions({ user_id: user.id }),
        dp.getUserTotalPoints(user.id),
      ]);
      setRewards(allRewards);
      setRedemptions(allRedemptions);
      setUserPoints(points);
    } catch (err) {
      console.error('Failed to fetch store data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleRedeem = async (reward: Reward) => {
    if (!user) return;
    if (userPoints < reward.points_cost) {
      showToast('نقاطك لا تكفي لاستبدال هذه المكافأة', 'error');
      return;
    }
    
    setIsRedeeming(reward.id);
    try {
      const dp = getDataProvider();
      const res = await dp.redeemReward(reward.id, user.id);
      if (res.success) {
        showToast('🎉 مبروك! تم استبدال المكافأة بنجاح وسيتم التواصل معك.', 'success');
        // Refresh data
        await fetchData();
      } else {
        showToast(res.error || 'حدث خطأ أثناء الاستبدال', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'حدث خطأ', 'error');
    } finally {
      setIsRedeeming(null);
    }
  };

  const filteredRewards = rewards.filter(r => 
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="store-page w-full flex flex-col gap-6 animate-fade-in relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-4 right-1/2 translate-x-1/2 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in z-50 font-bold backdrop-blur-md ${
          toastMessage.type === 'success' ? 'bg-success/20 text-success border border-success/30' : 'bg-error/20 text-error border border-error/30'
        }`}>
          {toastMessage.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header & Balance */}
      <div className="page-header flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-br from-brand-600 to-brand-800 p-8 rounded-[2rem] text-white shadow-2xl shadow-brand-500/20 overflow-hidden relative">
        <div className="absolute -right-20 -top-20 opacity-10 blur-xl">
          <Store size={300} />
        </div>
        <div className="absolute top-0 right-1/4 w-64 h-64 bg-white/10 rounded-full blur-[80px]"></div>
        
        <div className="flex flex-col gap-2 relative z-10 w-full md:w-auto">
          <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
            <Gift className="text-warning animate-bounce-slight" size={36} />
            متجر لمات (Rewards)
          </h1>
          <p className="text-brand-100 opacity-90 max-w-lg mt-1 leading-relaxed">استبدل نقاطك التي جمعتها بجهدك بمكافآت حقيقية، واستمتع بثمرة إنجازاتك في العمل!</p>
        </div>
        
        <div className="relative z-10 bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl flex flex-col items-center min-w-[200px] shadow-inner w-full md:w-auto">
          <span className="text-brand-100 text-sm font-semibold mb-1 uppercase tracking-wider">رصيدك الحالي</span>
          <div className="flex items-center gap-2">
            <Star className="text-warning fill-warning drop-shadow-md" size={36} />
            <span className="text-5xl font-black tabular-nums tracking-tighter">{userPoints.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-surface-card border border-default rounded-xl p-4 flex gap-4 items-center shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-tertiary" />
          <input
            type="text"
            placeholder="ابحث عن مكافأة (مثال: قهوة، إجازة...)"
            className="input w-full pr-11 bg-surface"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => router.push('/store/admin')}>
            إدارة المتجر <ArrowUpRight size={16} />
          </button>
        )}
      </div>

      {/* Grid of Rewards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="card p-5 border border-default animate-pulse flex flex-col gap-4">
              <div className="h-40 bg-skeleton rounded-xl w-full" />
              <div className="h-6 bg-skeleton rounded w-3/4" />
              <div className="h-4 bg-skeleton rounded w-full" />
              <div className="h-10 bg-skeleton rounded w-full mt-auto" />
            </div>
          ))}
        </div>
      ) : filteredRewards.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRewards.map((reward, i) => {
            const canAfford = userPoints >= reward.points_cost;
            return (
              <div 
                key={reward.id} 
                className="group border border-default hover:border-brand-300 rounded-[1.5rem] overflow-hidden transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1 flex flex-col bg-surface-card"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {/* Reward Image / Icon */}
                <div className="h-48 bg-gradient-to-br from-brand-50 to-brand-100 dark:from-brand-900/30 dark:to-transparent flex items-center justify-center p-6 relative border-b border-light text-brand-500 overflow-hidden">
                  <div className="absolute inset-0 bg-brand-400/5 group-hover:bg-brand-400/20 transition-colors duration-500" />
                  <div className="transform group-hover:scale-110 transition-transform duration-500">
                    {reward.icon === 'Coffee' ? <svg className="w-24 h-24 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="9" x2="9" y1="1" y2="4"/><line x1="15" x2="15" y1="1" y2="4"/></svg>
                    : reward.icon === 'Sun' ? <svg className="w-24 h-24 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
                    : reward.icon === 'Headphones' ? <svg className="w-24 h-24 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>
                    : <Gift className="w-24 h-24 opacity-80" />}
                  </div>
                  
                  {/* Points Badge Overlapping Image */}
                  <div className="absolute top-4 left-4 bg-white/90 dark:bg-surface-card/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 border border-brand-100 dark:border-default z-10">
                    <span className={`font-black tracking-tight ${canAfford ? 'text-primary' : 'text-error'}`}>{reward.points_cost.toLocaleString()}</span>
                    <Star size={16} className={`${canAfford ? 'text-warning fill-warning' : 'text-error fill-error/20'}`} />
                  </div>
                  
                  {reward.stock !== undefined && (
                    <span className="absolute bottom-4 right-4 bg-surface/80 backdrop-blur-sm text-xs px-2 py-1 rounded-md text-secondary border border-light font-medium">
                      متبقي: {reward.stock}
                    </span>
                  )}
                </div>
                
                {/* Reward Details */}
                <div className="p-6 flex flex-col flex-1 gap-3">
                  <h3 className="font-bold text-xl text-primary group-hover:text-brand transition-colors">{reward.title}</h3>
                  <p className="text-secondary line-clamp-2 leading-relaxed flex-1">{reward.description}</p>
                  
                  <div className="mt-4 pt-4 border-t border-light">
                    <button 
                      className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${canAfford ? 'bg-brand text-white border-transparent hover:bg-brand-600 shadow-md hover:shadow-brand-500/30' : 'bg-surface-hover text-tertiary cursor-not-allowed border border-light'}`}
                      disabled={!canAfford || isRedeeming === reward.id}
                      onClick={() => handleRedeem(reward)}
                    >
                      {isRedeeming === reward.id ? <Loader2 size={20} className="animate-spin" /> : (canAfford ? 'استبدل هذه الهدية' : 'رصيدك لا يكفي')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card p-12 flex flex-col items-center justify-center text-secondary border border-dashed border-light bg-surface-hover/20">
          <Gift size={64} className="opacity-20 mb-4" />
          <h3 className="text-xl font-bold text-primary mb-2">لا توجد مكافآت حالياً</h3>
          <p>سيتم إضافة مكافآت جديدة قريباً من قبل الإدارة.</p>
        </div>
      )}
      
      {/* My Redemptions History */}
      {redemptions.length > 0 && (
        <div className="mt-8">
          <h2 className="heading-3 mb-4 flex items-center gap-2">
            <Clock size={20} className="text-brand" /> سجلي في المتجر
          </h2>
          <div className="bg-surface-card border border-default rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-sm text-right">
              <thead className="bg-surface-hover/80 text-secondary text-xs uppercase border-b border-light">
                <tr>
                  <th className="px-6 py-4 font-semibold">المكافأة</th>
                  <th className="px-6 py-4 font-semibold">التكلفة</th>
                  <th className="px-6 py-4 font-semibold">الحالة</th>
                  <th className="px-6 py-4 font-semibold">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light">
                {redemptions.map(red => (
                  <tr key={red.id} className="hover:bg-surface-hover/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-primary">{red.reward?.title || 'مكافأة غير معروفة'}</td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1 text-warning font-bold">
                        <Star size={14} className="fill-warning" /> {red.points_spent}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${
                        red.status === 'pending' ? 'badge-warning' : 
                        red.status === 'fulfilled' ? 'badge-success' : 'badge-error'
                      }`}>
                        {red.status === 'pending' ? 'قيد المراجعة' : red.status === 'fulfilled' ? 'تم التسليم' : red.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-secondary text-xs">{new Date(red.created_at).toLocaleString('ar-SA')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
