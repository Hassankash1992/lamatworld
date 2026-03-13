'use client';

import React from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { usePoints } from '@/hooks/usePoints';
import { Trophy, Star, History, TrendingUp, Award, Zap, CheckCircle2, Target } from 'lucide-react';
import type { PointsEntry } from '@/types';

export default function PointsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { history, totalPoints, leaderboard, isLoading } = usePoints();

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'task': return <CheckCircle2 size={16} className="text-success" />;
      case 'habit': return <Zap size={16} className="text-warning" />;
      case 'goal_stage': return <Target size={16} className="text-brand-500" />;
      default: return <Star size={16} className="text-secondary" />;
    }
  };

  const getLevel = (points: number) => {
    if (points >= 5000) return 'خبير (Expert)';
    if (points >= 2000) return 'متقدم (Advanced)';
    if (points >= 500) return 'متمرس (Skilled)';
    return 'مبتدئ (Novice)';
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="skeleton w-1/3 h-10 mb-8"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 skeleton h-96 rounded-xl"></div>
          <div className="skeleton h-96 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="points-page flex flex-col gap-6 max-w-6xl mx-auto w-full">
      <div className="flex justify-between items-center mb-2">
         <h1 className="heading-2 flex items-center gap-3">
          <Star className="text-warning" />
          {t('sidebar.points')}
        </h1>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2 bg-gradient-to-r from-brand-600 to-brand-800 text-white rounded-xl p-8 flex flex-col justify-center relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 hidden sm:block"></div>
          <div className="z-10 relative">
            <span className="text-brand-100 font-medium text-lg mb-1 block">رصيد النقاط الحالي</span>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-extrabold">{totalPoints.toLocaleString()}</span>
              <span className="text-brand-200">نقطة</span>
            </div>
            <div className="mt-4 inline-flex items-center gap-2 bg-black/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm">
              <Award size={16} className="text-warning" />
              المستوى: <strong className="text-warning">{getLevel(totalPoints)}</strong>
            </div>
          </div>
        </div>

        <div className="bg-surface-card border border-default rounded-xl p-6 flex flex-col items-center justify-center text-center">
          <Trophy size={48} className="text-brand-500 mb-4 opacity-50" />
          <span className="text-secondary text-sm mb-1">الترتيب في المنظمة</span>
          <span className="text-3xl font-bold text-primary">المركز {leaderboard?.find(x => x.id === user?.id)?.rank || '-'}</span>
          <span className="text-brand font-medium text-sm mt-2 flex items-center gap-1">
            <TrendingUp size={14} /> من أصل {leaderboard.length || 0} موظف
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        {/* Ledger Column */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h2 className="heading-3 flex items-center gap-2">
            <History size={20} className="text-brand" /> سجل النقاط
          </h2>
          <div className="bg-surface-card border border-default rounded-xl overflow-hidden">
            {history.length === 0 ? (
               <div className="p-8 text-center text-secondary">لا يوجد سجل نقاط حتى الآن</div>
            ) : (
              <div className="divide-y divide-light">
                {history.map(entry => (
                  <div key={entry.id} className="p-4 flex items-center justify-between hover:bg-surface-hover transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-surface-hover flex items-center justify-center">
                        {getSourceIcon(entry.source_type)}
                      </div>
                      <div>
                        <p className="font-semibold text-primary text-sm mb-1">{entry.reason}</p>
                        <p className="text-xs text-tertiary">
                          {new Date(entry.created_at).toLocaleDateString('ar-SA')} - {new Date(entry.created_at).toLocaleTimeString('ar-SA', {hour: '2-digit', minute:'2-digit'})}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 font-bold text-lg text-warning">
                      +{entry.amount} <Star size={16} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Leaderboard Column */}
        <div className="flex flex-col gap-4">
           <h2 className="heading-3 flex items-center gap-2">
            <Trophy size={20} className="text-brand" /> لوحة المتصدرين
          </h2>
          <div className="bg-surface-card border border-default rounded-xl overflow-hidden p-2">
            <div className="flex flex-col gap-1">
              {leaderboard.map((member, idx) => {
                const isCurrentUser = member.id === user?.id;
                return (
                  <div 
                    key={member.id} 
                    className={`flex items-center gap-3 p-3 rounded-lg ${isCurrentUser ? 'bg-brand-50 border border-brand-200 dark:bg-brand-900/20' : 'hover:bg-surface-hover'}`}
                  >
                    <div className={`w-8 text-center font-bold ${idx === 0 ? 'text-warning text-lg' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-amber-700' : 'text-tertiary'}`}>
                      {member.rank}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                      {member.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm text-primary truncate">
                        {member.name} 
                        {isCurrentUser && <span className="text-xs text-brand ms-1 font-normal">(أنت)</span>}
                      </h4>
                      <span className="text-xs text-warning font-semibold flex items-center gap-1">
                        {member.points} نقطة
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Removed inline fallback icons to fix duplicate declaration errors
