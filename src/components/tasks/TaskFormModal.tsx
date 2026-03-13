'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTasks } from '@/hooks/useTasks';
import { getDataProvider } from '@/lib/data/provider';
import type { TaskPriority, Goal, GoalStage, Project, User } from '@/types';

interface TaskFormModalProps {
  onClose: () => void;
  onSuccess?: () => void;
  defaultGoalId?: string;
  defaultStageId?: string;
}

export default function TaskFormModal({ onClose, onSuccess, defaultGoalId, defaultStageId }: TaskFormModalProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { createTask } = useTasks();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Goal/Stage data
  const [goals, setGoals] = useState<Goal[]>([]);
  const [stages, setStages] = useState<GoalStage[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
    estimated_hours: 1,
    project_id: '',
    goal_id: defaultGoalId || '',
    goal_stage_id: defaultStageId || '',
    due_date: '',
    points_value: 10,
    assigned_to: [] as string[],
  });

  // Fetch goals on mount
  useEffect(() => {
    const dp = getDataProvider();
    dp.getGoals().then(setGoals);
    dp.getProjects().then(setProjects);
    
    // Fetch users based on role
    if (user?.role === 'admin') {
      dp.getUsers().then(setUsers);
    } else if (user?.role === 'department_head') {
      dp.getDepartments().then(async (depts) => {
        let allManagedUsers: User[] = [];
        for (const dept of depts) {
          const heads = await dp.getDepartmentHeads(dept.id);
          if (heads.some(h => h.user.id === user.id)) {
             const members = await dp.getDepartmentMembers(dept.id);
             allManagedUsers = [...allManagedUsers, ...members.map(m => m.user)];
          }
        }
        const uniqueUsers = Array.from(new Map(allManagedUsers.map(u => [u.id, u])).values());
        setUsers(uniqueUsers);
      });
    }
  }, [user]);

  // Fetch stages when goal changes
  useEffect(() => {
    if (formData.goal_id) {
      const dp = getDataProvider();
      dp.getGoalStages(formData.goal_id).then(setStages);
    } else {
      setStages([]);
      setFormData(prev => ({ ...prev, goal_stage_id: '' }));
    }
  }, [formData.goal_id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('يرجى كتابة عنوان المهمة');
      return;
    }

    setIsSubmitting(true);

    const { success, error: submitError } = await createTask({
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      priority: formData.priority,
      estimated_time: formData.estimated_hours,
      project_id: formData.project_id || undefined,
      goal_id: formData.goal_id || undefined,
      goal_stage_id: formData.goal_stage_id || undefined,
      due_date: formData.due_date || new Date(Date.now() + 86400000 * 3).toISOString(),
      points_value: formData.points_value,
      assigned_to: formData.assigned_to.length > 0 ? formData.assigned_to : (user ? [user.id] : []),
      status: 'todo',
    });

    setIsSubmitting(false);

    if (success) {
      onSuccess?.();
      onClose();
    } else {
      setError(submitError || 'حدث خطأ غير متوقع');
    }
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(5, 3, 10, 0.8)',
        backdropFilter: 'blur(8px)',
        padding: '1rem'
      }}
      onClick={onClose}
    >
      <div 
        onClick={e => e.stopPropagation()}
        style={{
          backgroundColor: '#120b1e',
          width: '100%',
          maxWidth: '42rem',
          borderRadius: '1.25rem',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
          animation: 'fadeInScale 0.2s ease-out'
        }}
      >
        <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>إضافة مهمة جديدة</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: '0.2rem', display: 'flex' }}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {error && <div className="p-3 bg-error/10 text-error border border-error/20 rounded-lg text-sm">{error}</div>}

          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">
              عنوان المهمة <span className="text-error">*</span>
            </label>
            <input 
              type="text" 
              className="input" 
              placeholder="مثال: تجهيز قالب صفحة الهبوط"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">الوصف والتفاصيل</label>
            <textarea 
              className="input min-h-[80px] resize-none" 
              placeholder="اكتب تفاصيل المهمة والمتطلبات هنا..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          {/* Priority & Hours */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">الأولوية</label>
              <select 
                className="input cursor-pointer"
                value={formData.priority}
                onChange={e => setFormData({...formData, priority: e.target.value as TaskPriority})}
              >
                <option value="low">{t('tasks.priorities.low')}</option>
                <option value="medium">{t('tasks.priorities.medium')}</option>
                <option value="high">{t('tasks.priorities.high')}</option>
                <option value="urgent">{t('tasks.priorities.urgent')}</option>
              </select>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">تاريخ التسليم</label>
              <input 
                type="date" 
                className="input"
                value={formData.due_date}
                onChange={e => setFormData({...formData, due_date: e.target.value})}
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">نقاط المهمة</label>
              <input 
                type="number" 
                min="0"
                className="input"
                value={formData.points_value}
                onChange={e => setFormData({...formData, points_value: Number(e.target.value)})}
              />
            </div>

            {user?.role !== 'employee' ? (
              <div className="flex flex-col gap-1.5 relative">
                <label className="text-sm font-semibold text-secondary">الموظفون المسؤولون</label>
                <div 
                  className="input cursor-pointer min-h-[42px] flex flex-wrap items-center gap-2 p-2 relative pr-10"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary" size={16} />
                  {formData.assigned_to.length === 0 ? (
                    <span className="text-tertiary">اختر الموظفين...</span>
                  ) : (
                    formData.assigned_to.map(userId => {
                      const u = users.find(userObj => userObj.id === userId);
                      if (!u) return null;
                      return (
                        <div key={userId} className="flex items-center gap-1.5 bg-brand-soft/30 border border-brand-200 px-2 py-1 rounded-md text-xs">
                          <div className="w-5 h-5 rounded-full bg-surface-card flex items-center justify-center text-[10px] font-bold overflow-hidden border border-brand-100 flex-shrink-0">
                            {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : <span className="text-brand-600">{u.full_name.charAt(0)}</span>}
                          </div>
                          <span className="font-semibold text-brand-600">{u.full_name.split(' ')[0]}</span>
                          <button 
                            type="button"
                            className="text-brand-400 hover:text-error mr-1 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFormData({...formData, assigned_to: formData.assigned_to.filter(id => id !== userId)});
                            }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
                
                {isDropdownOpen && (
                  <div className="absolute top-[105%] left-0 right-0 bg-surface-card border border-light rounded-xl shadow-xl z-50 max-h-[260px] overflow-y-auto p-2 flex flex-col gap-1">
                    {users.map(u => {
                      const isSelected = formData.assigned_to.includes(u.id);
                      return (
                        <div 
                          key={u.id}
                          className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-brand-soft/50' : 'hover:bg-surface-hover'}`}
                          onClick={() => {
                            if (isSelected) {
                              setFormData({...formData, assigned_to: formData.assigned_to.filter(id => id !== u.id)});
                            } else {
                              setFormData({...formData, assigned_to: [...formData.assigned_to, u.id]});
                            }
                          }}
                        >
                          <div className={`w-4 h-4 rounded flex flex-shrink-0 items-center justify-center border transition-colors ${isSelected ? 'bg-brand border-brand text-white' : 'border-light bg-surface-card'}`}>
                            {isSelected && <Check size={12} strokeWidth={3} />}
                          </div>
                          <div className="w-7 h-7 rounded-full bg-brand-soft text-brand-600 flex items-center justify-center text-[10px] font-bold overflow-hidden flex-shrink-0 border border-brand-100">
                            {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : u.full_name.charAt(0)}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-semibold text-primary truncate">{u.full_name}</span>
                            <span className="text-xs text-secondary truncate">{u.job_title}</span>
                          </div>
                        </div>
                      );
                    })}
                    {users.length === 0 && (
                      <div className="text-center py-4 text-secondary text-sm">
                        لا يوجد موظفين متاحين
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-secondary">الموظف المسؤول</label>
                <div className="input bg-surface-hover flex items-center gap-2 text-secondary">
                  <div className="w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center text-[10px] font-bold">
                    {user.avatar_url ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover rounded-full" /> : user.full_name.charAt(0)}
                  </div>
                  {user.full_name} (أنت)
                </div>
              </div>
            )}
          </div>

          {/* Goal Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">الهدف المرتبط</label>
            <select 
              className="input cursor-pointer"
              value={formData.goal_id}
              onChange={e => setFormData({...formData, goal_id: e.target.value, goal_stage_id: ''})}
            >
              <option value="">بدون هدف</option>
              {goals.map(g => (
                <option key={g.id} value={g.id}>{g.title}</option>
              ))}
            </select>
          </div>

          {/* Stage Selection (shown only when goal is selected) */}
          {formData.goal_id && stages.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">المرحلة</label>
              <select 
                className="input cursor-pointer"
                value={formData.goal_stage_id}
                onChange={e => setFormData({...formData, goal_stage_id: e.target.value})}
              >
                <option value="">اختر المرحلة...</option>
                {stages.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Project */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">المشروع المرتبط</label>
            <select 
              className="input cursor-pointer"
              value={formData.project_id}
              onChange={e => setFormData({...formData, project_id: e.target.value})}
            >
              <option value="">بدون مشروع</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: '1rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', position: 'sticky', bottom: '-1.5rem', backgroundColor: '#120b1e', paddingBottom: '1.5rem' }}>
            <button type="button" onClick={onClose} disabled={isSubmitting} style={{ padding: '0.6rem 1.2rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
              إلغاء
            </button>
            <button type="submit" disabled={isSubmitting} style={{ padding: '0.6rem 1.5rem', borderRadius: '0.5rem', background: 'var(--brand-500)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', minWidth: '120px' }}>
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'حفظ المهمة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
