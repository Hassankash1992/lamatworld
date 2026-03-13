'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { 
  BarChart3, TrendingUp, Users, CheckCircle, 
  Clock, ArrowUpRight, Trophy, Star, Activity 
} from 'lucide-react';

// Fake analytics data since we are not using a DB yet
const mockDepartmentStats = [
  { name: 'التسويق', completedTasks: 145, totalTasks: 180, efficiency: 85 },
  { name: 'المبيعات', completedTasks: 210, totalTasks: 250, efficiency: 92 },
  { name: 'التقنية', completedTasks: 95, totalTasks: 110, efficiency: 78 },
  { name: 'الموارد البشرية', completedTasks: 45, totalTasks: 50, efficiency: 95 }
];

const mockTopPerformers = [
  { id: '1', name: 'محمد العتيبي', role: 'مدير تسويق', points: 4500, avatar: '' },
  { id: '2', name: 'سارة الدوسري', role: 'مطور واجهات', points: 3800, avatar: '' },
  { id: '3', name: 'عبدالله المطيري', role: 'مدير مشروع', points: 3100, avatar: '' },
  { id: '4', name: 'ريم الحربي', role: 'مصمم', points: 2900, avatar: '' }
];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  
  const [isLoading, setIsLoading] = useState(true);
  const [departmentStats, setDepartmentStats] = useState<{ name: string; completedTasks: number; totalTasks: number; efficiency: number }[]>([]);
  const [topPerformers, setTopPerformers] = useState<{ id: string; name: string; role: string; points: number; avatar: string }[]>([]);

  useEffect(() => {
    // Basic admin check
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
    } else if (user) {
      const loadData = async () => {
        const provider = (await import('@/lib/data/provider')).getDataProvider();
        const [stats, performers] = await Promise.all([
          provider.getDepartmentStats(),
          provider.getTopPerformers(5)
        ]);
        setDepartmentStats(stats);
        setTopPerformers(performers);
        setIsLoading(false);
      };
      loadData();
    }
  }, [user, router]);

  // Find max for scaling the CSS chart
  const maxCompleted = departmentStats.length > 0 ? Math.max(...departmentStats.map(d => d.completedTasks)) : 0;

  return (
    <div className="analytics-page w-full flex flex-col gap-6 animate-fade-in pb-10">

      {/* Header */}
      <div className="page-header flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-l from-brand-600/5 to-transparent p-6 rounded-2xl border border-brand-500/20 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3"></div>
        <div className="flex flex-col gap-1 relative z-10">
          <h1 className="heading-2 flex items-center gap-3 text-brand-700">
            <BarChart3 className="text-brand drop-shadow-sm" size={28} />
            مرصد لمات (Analytics)
          </h1>
          <p className="text-secondary text-sm">لوحة تحليلات وتقارير متقدمة مخصصة للإدارة العليا لمراقبة أداء الأقسام والموظفين.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary text-sm">تصدير PDF</button>
          <button className="btn btn-secondary text-sm">تصدير Excel</button>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardStatCard
          title="متوسط كفاءة الإنجاز"
          value={`${departmentStats.length ? Math.round(departmentStats.reduce((a,b)=>a+b.efficiency,0)/departmentStats.length) : 0}%`}
          trend="+5.2%"
          trendPositive={true}
          icon={<TrendingUp size={24} className="text-success" />}
        />
        <DashboardStatCard
          title="المهام المنجزة"
          value={departmentStats.reduce((a,b)=>a+b.completedTasks,0)}
          trend="+12%"
          trendPositive={true}
          icon={<CheckCircle size={24} className="text-brand-600" />}
        />
        <DashboardStatCard
          title="المهام الكلية"
          value={departmentStats.reduce((a,b)=>a+b.totalTasks,0)}
          icon={<Clock size={24} className="text-warning" />}
        />
        <DashboardStatCard
          title="أعضاء نشطين الآن"
          value="24"
          subtitle="من أصل 30 موظف"
          icon={<Users size={24} className="text-info" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Department Performance Chart (Custom CSS) */}
        <div className="lg:col-span-2 bg-surface-card border border-default rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-light pb-4">
            <h3 className="heading-3 flex items-center gap-2 text-primary">
              <Activity size={20} className="text-brand-500" />
              أداء وإنتاجية الأقسام
            </h3>
            <select className="input input-sm w-auto">
              <option>هذا الشهر</option>
              <option>الشهر الماضي</option>
              <option>الربع الأول</option>
            </select>
          </div>

          <div className="flex flex-col gap-5 flex-1 justify-center">
            {departmentStats.map((dept, index) => {
              const widthPerc = maxCompleted > 0 ? (dept.completedTasks / maxCompleted) * 100 : 0;
              return (
                <div key={index} className="flex flex-col gap-2 relative group">
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-primary group-hover:text-brand transition-colors">{dept.name}</span>
                    <span className="text-secondary bg-surface px-2 py-0.5 rounded-md text-xs border border-light">{dept.completedTasks} مهمة ({dept.efficiency}%)</span>
                  </div>
                  <div className="h-4 w-full bg-surface border border-light rounded-full overflow-hidden flex relative shadow-inner">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden shadow-sm
                      ${dept.efficiency > 90 ? 'bg-gradient-to-r from-success-600 to-success-400' :
                        dept.efficiency > 80 ? 'bg-gradient-to-r from-brand-600 to-brand-400' : 'bg-gradient-to-r from-warning-600 to-warning-400'}`}
                      style={{ width: `${widthPerc}%` }}
                    >
                      {/* Shimmer effect inside the bar */}
                      <div className="absolute top-0 left-0 right-0 bottom-0 bg-gradient-to-b from-white/20 to-transparent"></div>
                      <div className="absolute top-0 bottom-0 right-0 w-8 bg-gradient-to-r from-transparent to-white/30 skew-x-12 translate-x-full animate-shimmer"></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Performers (Gamification Link) */}
        <div className="bg-surface-card border border-default rounded-xl p-0 shadow-sm flex flex-col overflow-hidden">
          <div className="p-5 border-b border-light bg-surface-hover/50">
            <h3 className="heading-3 flex items-center gap-2 text-primary">
              <Trophy size={20} className="text-warning" />
              نجوم الإنجاز
            </h3>
            <p className="text-xs text-secondary mt-1">أعلى الموظفين حصداً للنقاط هذا الشهر</p>
          </div>

          <div className="flex flex-col divide-y divide-light">
            {topPerformers.map((user, index) => (
              <div key={user.id} className="p-4 flex items-center gap-4 hover:bg-surface-hover transition-colors group">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-700">
                    {user.avatar ? <img src={user.avatar} className="w-full h-full rounded-full object-cover" alt={user.name}/> : user.name.split(' ').map(n=>n[0]).join('')}
                  </div>
                  {index === 0 && <div className="absolute -top-2 -right-2 bg-warning text-white w-6 h-6 rounded-full flex items-center justify-center text-xs shadow-md border-2 border-white">👑</div>}
                </div>

                <div className="flex-1">
                  <div className="font-bold text-sm text-primary group-hover:text-brand-600 transition-colors">{user.name}</div>
                  <div className="text-xs text-tertiary">{user.role}</div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className="flex items-center gap-1 font-bold text-warning text-sm bg-warning/10 px-2 py-0.5 rounded-lg border border-warning/20">
                    <Star size={14} className="fill-warning" />
                    {user.points.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-secondary font-medium">المركز {index + 1}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-light mt-auto">
            <button className="btn btn-secondary w-full text-xs flex justify-center gap-2">
              عرض كل الموظفين <ArrowUpRight size={14} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

// ── Helper Component ──
function DashboardStatCard({ title, value, trend, trendPositive, subtitle, icon }: any) {
  return (
    <div className="group bg-surface-card border border-default rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-brand-300 transition-all duration-300 flex flex-col gap-4 relative overflow-hidden">
      <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500 transform group-hover:scale-110">
        {icon}
      </div>
      <div className="flex justify-between items-start relative z-10">
        <div className="p-3 bg-brand-50/50 dark:bg-brand-900/20 text-brand-600 rounded-xl border border-brand-100/50 shadow-sm group-hover:bg-brand-100 group-hover:text-brand-700 transition-colors">
          {icon}
        </div>
        {trend && (
          <span className={`text-[11px] font-black px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm border ${trendPositive ? 'text-success-700 bg-success-50 border-success-200' : 'text-error-700 bg-error-50 border-error-200'}`}>
            {trend}
          </span>
        )}
      </div>
      <div className="relative z-10 mt-2">
        <h4 className="text-secondary text-sm font-semibold mb-1 uppercase tracking-wider">{title}</h4>
        <div className="text-3xl font-black text-primary tabular-nums tracking-tight group-hover:text-brand transition-colors">{value}</div>
        {subtitle && <p className="text-xs text-tertiary mt-2 font-medium">{subtitle}</p>}
      </div>
    </div>
  );
}
