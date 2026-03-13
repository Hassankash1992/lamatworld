'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import TaskFormModal from '@/components/tasks/TaskFormModal';
import TaskDetailModal from '@/components/tasks/TaskDetailModal';
import ConfirmModal from '@/components/ui/ConfirmModal'; // Added ConfirmModal import
import type { Goal, GoalStage, Task } from '@/types';
import {
  ArrowRight, Check, Lock, Zap, Plus, ChevronDown,
  Loader2, Star, Calendar, Eye, X, Trophy, Sparkles, Trash2, Edit2, Save
} from 'lucide-react';

// ─── Stage Form Modal ───
function StageFormModal({ goalId, existingCount, initialData, onClose, onSuccess }: {
  goalId: string; existingCount: number; initialData?: GoalStage; onClose: () => void; onSuccess: () => void;
}) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [points, setPoints] = useState(initialData?.points_reward || 50);
  const [badge, setBadge] = useState(initialData?.badge_label || '');
  const [orderNum, setOrderNum] = useState(initialData?.order_num || existingCount + 1);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false); // Added showDeleteConfirm state
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError('يرجى كتابة اسم المرحلة'); return; }
    setIsSaving(true);
    const dp = getDataProvider();
    let res;
    if (initialData) {
      res = await dp.updateGoalStage(initialData.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        points_reward: points,
        badge_label: badge.trim() || undefined,
        order_num: orderNum
      });
    } else {
      res = await dp.createGoalStage({
        goal_id: goalId,
        title: title.trim(),
        description: description.trim() || undefined,
        order_num: orderNum,
        points_reward: points,
        badge_label: badge.trim() || undefined,
      });
    }
    setIsSaving(false);
    if (res.success) { onSuccess(); onClose(); }
    else { setError(res.error || 'حدث خطأ'); }
  };

  const handleDelete = async () => {
    if (!initialData) return;
    setIsDeleting(true);
    const dp = getDataProvider();
    await dp.deleteGoalStage(initialData.id);
    setIsDeleting(false);
    onSuccess();
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', padding: '1rem' }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'var(--surface-card)', width: '100%', maxWidth: '28rem', borderRadius: '1.5rem', boxShadow: '0 20px 60px rgba(0,0,0,0.4)', animation: 'fadeInScale 0.2s ease-out' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-default)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{initialData ? 'تعديل المرحلة' : 'إضافة مرحلة جديدة'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {error && <div style={{ padding: '0.5rem', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '0.5rem', fontSize: '0.8rem' }}>{error}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>اسم المرحلة <span style={{ color: '#ef4444' }}>*</span></label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="مثال: إطلاق الحملة الثانية" autoFocus
                style={{ padding: '0.6rem 0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-default)', background: 'var(--surface-hover)', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>الترتيب</label>
              <input type="number" value={orderNum} onChange={e => setOrderNum(Number(e.target.value))} min={1}
                style={{ padding: '0.6rem 0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-default)', background: 'var(--surface-hover)', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none' }} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>الوصف</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="وصف المرحلة..." rows={2}
              style={{ padding: '0.6rem 0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-default)', background: 'var(--surface-hover)', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none', resize: 'none' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>النقاط</label>
              <input type="number" value={points} onChange={e => setPoints(Number(e.target.value))} min={0}
                style={{ padding: '0.6rem 0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-default)', background: 'var(--surface-hover)', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>الشارة</label>
              <input type="text" value={badge} onChange={e => setBadge(e.target.value)} placeholder="مثال: محترف"
                style={{ padding: '0.6rem 0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-default)', background: 'var(--surface-hover)', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none' }} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid var(--border-default)' }}>
            <div>
              {initialData && (
                <button type="button" onClick={() => setShowDeleteConfirm(true)} disabled={isDeleting} style={{ padding: '0.5rem', borderRadius: '0.5rem', border: 'none', background: 'rgba(239,68,68,0.1)', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.8rem', fontWeight: 600 }}>
                  {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />} حذف
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" onClick={onClose} style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--border-default)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}>إلغاء</button>
              <button type="submit" disabled={isSaving} style={{ padding: '0.5rem 1.25rem', borderRadius: '0.5rem', border: 'none', background: 'var(--brand-500)', color: '#fff', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, opacity: isSaving ? 0.6 : 1 }}>
                {isSaving ? '...' : initialData ? 'حفظ التعديلات' : 'إضافة المرحلة'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {showDeleteConfirm && (
        <ConfirmModal
          title="حذف المرحلة"
          message="هل أنت متأكد من حذف هذه المرحلة بالكامل وكل المهام المرتبطة بها؟"
          confirmText="حذف المرحلة"
          cancelText="إلغاء"
          isDangerous={true}
          isLoading={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}

// ─── Main Page ───
export default function GoalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useAuth();
  const goalId = params.id as string;

  const [goal, setGoal] = useState<Goal | null>(null);
  const [stages, setStages] = useState<GoalStage[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskFormStageId, setTaskFormStageId] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [stageTasksModal, setStageTasksModal] = useState<{ stage: GoalStage; tasks: Task[] } | null>(null);
  const [showStageForm, setShowStageForm] = useState(false);
  const [editingStage, setEditingStage] = useState<GoalStage | undefined>(undefined);
  
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteGoalConfirm, setShowDeleteGoalConfirm] = useState(false); 
  const [editForm, setEditForm] = useState({ title: '', description: '', final_level_name: '', owner_id: '' });
  const [users, setUsers] = useState<any[]>([]);
  const isAdmin = user?.role === 'admin' || user?.role === 'department_head';

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    const dp = getDataProvider();
    const [goalData, stagesData, allTasks, usersData] = await Promise.all([
      dp.getGoalById(goalId),
      dp.getGoalStages(goalId),
      dp.getTasks(),
      dp.getUsers(),
    ]);
    setGoal(goalData);
    setStages(stagesData);
    setTasks(allTasks.filter(t => t.goal_id === goalId));
    setUsers(usersData);
    if (goalData) setEditForm({ 
      title: goalData.title, 
      description: goalData.description || '', 
      final_level_name: goalData.final_level_name || '',
      owner_id: goalData.owner_id || ''
    });
    setIsLoading(false);
  }, [goalId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDeleteGoal = async () => {
    if (!goal) return;
    setIsDeleting(true);
    const dp = getDataProvider(); // Un-commented this line
    await dp.deleteGoal(goal.id); // Un-commented this line
    router.replace('/goals');
  };

  const handleSaveEditGoal = async () => {
    if (!goal || !editForm.title.trim()) return;
    const dp = getDataProvider();
    const res = await dp.updateGoal(goal.id, { 
      title: editForm.title, 
      description: editForm.description,
      final_level_name: editForm.final_level_name?.trim() || undefined,
      owner_id: editForm.owner_id
    });
    if (res.success) {
      setGoal({ ...goal, title: res.data!.title, description: res.data!.description, final_level_name: res.data!.final_level_name, owner_id: res.data!.owner_id });
      setIsEditing(false);
    }
  };

  // ─── Toggle task completion ───
  const toggleTaskCompletion = async (taskId: string, currentStatus: string) => {
    const dp = getDataProvider();
    const newStatus = currentStatus === 'completed' ? 'todo' : 'completed';
    await dp.updateTask(taskId, {
      status: newStatus,
      completion_date: newStatus === 'completed' ? new Date().toISOString() : undefined,
    });
    // Refresh data
    const allTasks = await dp.getTasks();
    const goalTasks = allTasks.filter(t => t.goal_id === goalId);
    setTasks(goalTasks);

    // Update modal if open
    if (stageTasksModal) {
      const updated = goalTasks
        .filter(t => t.goal_stage_id === stageTasksModal.stage.id)
        .sort((a, b) => new Date(a.due_date || '').getTime() - new Date(b.due_date || '').getTime());
      setStageTasksModal({ ...stageTasksModal, tasks: updated });
    }
  };

  const openStageTasksModal = (stage: GoalStage) => {
    const stageTasks = tasks
      .filter(t => t.goal_stage_id === stage.id)
      .sort((a, b) => new Date(a.due_date || '').getTime() - new Date(b.due_date || '').getTime());
    setStageTasksModal({ stage, tasks: stageTasks });
  };

  const openAddTaskForStage = (stageId: string) => {
    setTaskFormStageId(stageId);
    setShowTaskForm(true);
  };

  // ─── Dynamic Stage Status Calculation ───
  // Recalculates 'locked', 'active', 'completed' based on tasks completed
  const displayStages = React.useMemo(() => {
    let prevCompleted = true;
    return stages.map(stage => {
      const stageTasks = tasks.filter(t => t.goal_stage_id === stage.id);
      // Stage is completed if it has tasks and ALL are completed
      const isStageCompleted = stageTasks.length > 0 && stageTasks.every(t => t.status === 'completed');
      
      let status: 'locked' | 'active' | 'completed' = 'locked';
      if (isStageCompleted) {
        status = 'completed';
        prevCompleted = true;
      } else if (prevCompleted || !stage.unlock_after_previous) {
        status = 'active';
        prevCompleted = false;
      } else {
        status = 'locked';
      }
      return { ...stage, status };
    });
  }, [stages, tasks]);

  const totalProgress = goal?.progress_percentage || 0;
  const activeStages = displayStages.filter(s => s.status === 'active').length;
  const completedStages = displayStages.filter(s => s.status === 'completed').length;
  const allCompleted = displayStages.length > 0 && displayStages.every(s => s.status === 'completed');

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Loader2 size={40} className="animate-spin" style={{ color: 'var(--brand-500)' }} />
      </div>
    );
  }

  if (!goal) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>الهدف غير موجود</h2>
        <Link href="/goals" style={{ color: 'var(--brand-500)', marginTop: '1rem', display: 'inline-block' }}>← العودة للأهداف</Link>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .road-path { stroke-dasharray: 1 15; }
        @keyframes ping-slow { 75%, 100% { transform: scale(2); opacity: 0; } }
        @keyframes pulse-slow { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.02); } }
        .animate-pulse-slow { animation: pulse-slow 3s ease-in-out infinite; }
        .stage-locked { opacity: 0.4; filter: grayscale(1); transition: all 0.5s; }
        .stage-locked:hover { opacity: 1; filter: grayscale(0); }
        .stage-circle { transition: transform 0.2s; }
        .stage-circle:hover { transform: scale(1.1); }
        .task-checkbox { width: 1.3rem; height: 1.3rem; border-radius: 5px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.15s; }
        .task-checkbox:hover { transform: scale(1.15); }
      `}</style>

      <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
        {/* Header */}
        <header style={{ padding: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 50, background: 'rgba(var(--bg-primary-rgb, 15,13,23), 0.8)', backdropFilter: 'blur(12px)' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>خريطة الطريق للأهداف</h1>
            {isEditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '32rem', marginTop: '0.5rem' }}>
                <input 
                  type="text" 
                  value={editForm.title} 
                  onChange={e => setEditForm({...editForm, title: e.target.value})} 
                  placeholder="عنوان الهدف"
                  style={{ padding: '0.6rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid var(--brand-500)' }} 
                />
                <textarea 
                  value={editForm.description} 
                  onChange={e => setEditForm({...editForm, description: e.target.value})} 
                  placeholder="الوصف"
                  style={{ padding: '0.6rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }} 
                />
                <select
                  value={editForm.owner_id}
                  onChange={e => setEditForm({...editForm, owner_id: e.target.value})}
                  style={{ padding: '0.6rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}
                >
                  <option value="" disabled style={{ color: 'black' }}>اختر المالك / المسؤول</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id} style={{ color: 'black' }}>{u.full_name}</option>
                  ))}
                </select>
                <input 
                  type="text" 
                  value={editForm.final_level_name} 
                  onChange={e => setEditForm({...editForm, final_level_name: e.target.value})} 
                  placeholder="اسم المستوى النهائي (اختياري، الافتراضي: الإتقان)"
                  style={{ padding: '0.6rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }} 
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => setIsEditing(false)} style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', cursor: 'pointer' }}>إلغاء</button>
                  <button onClick={handleSaveEditGoal} style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', background: 'var(--brand-500)', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Save size={14} /> حفظ</button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: '1.2rem', margin: 0 }}>{goal.title}</p>
                  {isAdmin && (
                    <>
                      <button onClick={() => setIsEditing(true)} style={{ background: 'none', border: 'none', color: 'var(--brand-400)', cursor: 'pointer', opacity: 0.8 }}><Edit2 size={18} /></button>
                      <button onClick={() => setShowDeleteGoalConfirm(true)} disabled={isDeleting} style={{ background: 'none', border: 'none', color: 'var(--status-error)', cursor: 'pointer', opacity: 0.8 }}>
                        {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                      </button>
                    </>
                  )}
                </div>
                {goal.owner_id && users.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--brand-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '10px', fontWeight: 'bold' }}>
                      {users.find(u => u.id === goal.owner_id)?.avatar_url ? <img src={users.find(u => u.id === goal.owner_id).avatar_url} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} alt="" /> : users.find(u => u.id === goal.owner_id)?.full_name.charAt(0)}
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>المالك: <strong>{users.find(u => u.id === goal.owner_id)?.full_name}</strong></span>
                  </div>
                )}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            <button onClick={() => { setTaskFormStageId(''); setShowTaskForm(true); }} style={{ padding: '0.75rem 1.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.2s', height: 'fit-content' }}>
              <Plus size={18} /> إضافة مهمة
            </button>
            <Link href="/goals" style={{ padding: '0.75rem 1.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', textDecoration: 'none', height: 'fit-content' }}>
              <ArrowRight size={18} /> العودة للأهداف
            </Link>
          </div>
        </header>

        {/* Roadmap */}
        <div style={{ position: 'relative', maxWidth: '56rem', margin: '0 auto', padding: '5rem 2.5rem 12rem' }}>
          <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }} fill="none" viewBox={`0 0 800 ${Math.max(1200, (displayStages.length + 1) * 400)}`} xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d={generateSVGPath(displayStages.length + 1)} stroke="var(--text-primary)" strokeOpacity="0.08" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <path className="road-path" d={generateProgressPath(displayStages)} stroke="var(--brand-500)" strokeWidth="8" strokeLinecap="round" />
          </svg>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12rem', position: 'relative', zIndex: 10 }}>
            {displayStages.map((stage, idx) => {
              const stageTasks = tasks.filter(t => t.goal_stage_id === stage.id).sort((a, b) => new Date(a.due_date || '').getTime() - new Date(b.due_date || '').getTime());
              const displayTasks = stageTasks.slice(0, 3);
              const isCompleted = stage.status === 'completed';
              const isActive = stage.status === 'active';
              const isLocked = stage.status === 'locked';
              const stageCompletedTasks = stageTasks.filter(t => t.status === 'completed').length;

              return (
                <div key={stage.id} className={isLocked ? 'stage-locked' : ''} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  {/* Floating Card for active stage */}
                  {isActive && stageTasks.length > 0 && (
                    <div className="animate-pulse-slow" style={{ position: 'absolute', right: '-18rem', top: 0, width: '16rem', background: 'var(--surface-card)', border: '1px solid rgba(124,58,237,0.3)', padding: '1.25rem', borderRadius: '1.5rem', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', zIndex: 20 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <span style={{ background: 'rgba(124,58,237,0.2)', color: 'var(--brand-500)', fontSize: '0.7rem', padding: '0.25rem 0.5rem', borderRadius: '0.5rem', fontWeight: 700 }}>مهام الفريق</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{stageCompletedTasks}/{stageTasks.length} منجز</span>
                      </div>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {displayTasks.map(task => (
                          <li key={task.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            <button className="task-checkbox" onClick={() => toggleTaskCompletion(task.id, task.status)} style={{
                              width: '1rem', height: '1rem', borderRadius: '4px',
                              border: `2px solid ${task.status === 'completed' ? 'var(--brand-500)' : 'rgba(124,58,237,0.4)'}`,
                              background: task.status === 'completed' ? 'var(--brand-500)' : 'transparent',
                            }}>
                              {task.status === 'completed' && <Check size={8} color="#fff" />}
                            </button>
                            <span onClick={() => setSelectedTaskId(task.id)} style={{ cursor: 'pointer', textDecoration: task.status === 'completed' ? 'line-through' : 'none', opacity: task.status === 'completed' ? 0.5 : 1 }}>{task.title}</span>
                          </li>
                        ))}
                      </ul>
                      <button onClick={() => openStageTasksModal(stage)} style={{ width: '100%', marginTop: '1rem', background: 'rgba(124,58,237,0.1)', color: 'var(--brand-500)', padding: '0.5rem', borderRadius: '0.75rem', fontSize: '0.75rem', fontWeight: 700, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', transition: 'all 0.2s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--brand-500)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.1)'; e.currentTarget.style.color = 'var(--brand-500)'; }}>
                        <Eye size={12} /> عرض جميع المهام ({stageTasks.length})
                      </button>
                    </div>
                  )}

                  {/* Circle */}
                  <div className="stage-circle" style={{ position: 'relative' }}>
                    <div onClick={() => openStageTasksModal(stage)} style={{
                      width: '6rem', height: '6rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
                      cursor: 'pointer',
                      background: isCompleted ? 'var(--brand-500)' : isActive ? 'var(--bg-primary)' : 'rgba(255,255,255,0.05)',
                      border: '8px solid var(--bg-primary, #0f0d17)',
                      boxShadow: isCompleted ? '0 0 30px rgba(124,58,237,0.5), 0 0 0 4px var(--brand-500)' : isActive ? '0 0 40px rgba(124,58,237,0.6), 0 0 0 4px rgba(124,58,237,0.3)' : '0 4px 12px rgba(0,0,0,0.2), 0 0 0 4px rgba(255,255,255,0.1)',
                    }}>
                      {isActive && <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(124,58,237,0.2)', animation: 'ping-slow 2s cubic-bezier(0,0,0.2,1) infinite' }} />}
                      {isCompleted ? <Check size={32} color="#fff" strokeWidth={3} /> : isActive ? <Zap size={28} style={{ color: 'var(--brand-500)' }} /> : <Lock size={28} style={{ color: 'var(--text-tertiary)', opacity: 0.4 }} />}
                    </div>
                    {/* Inline Edit Stage Button for Admin/Dept Head */}
                    {(user?.role === 'admin' || user?.role === 'department_head') && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); setEditingStage(stage); setShowStageForm(true); }}
                        style={{ position: 'absolute', top: '-0.5rem', right: '-0.5rem', background: 'var(--surface-card)', border: '1px solid var(--border-light)', borderRadius: '50%', width: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)', boxShadow: '0 4px 10px rgba(0,0,0,0.3)', zIndex: 30 }}
                      >
                        <Edit2 size={12} />
                      </button>
                    )}
                  </div>

                  <span style={{ marginTop: '1rem', fontWeight: 700, fontSize: '1.25rem', color: isActive ? 'var(--brand-500)' : 'var(--text-primary)', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.8rem', opacity: 0.6, marginRight: '0.25rem' }}>{stage.order_num}.</span> {stage.title}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: '0.25rem' }}>
                    {isCompleted ? 'مكتمل' : isActive ? `${stageTasks.length} مهام` : 'مغلق'}
                  </span>

                  {/* Progress bar on active */}
                  {isActive && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <div style={{ height: '0.5rem', width: '8rem', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${stageTasks.length > 0 ? (stageCompletedTasks / stageTasks.length * 100) : 0}%`, background: 'var(--brand-500)', borderRadius: '999px', transition: 'width 0.3s' }} />
                      </div>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--brand-500)' }}>{stageTasks.length > 0 ? Math.round(stageCompletedTasks / stageTasks.length * 100) : 0}%</span>
                    </div>
                  )}

                  {/* Completed inline tasks */}
                  {isCompleted && stageTasks.length > 0 && (
                    <div style={{ marginTop: '1rem', background: 'var(--surface-card)', border: '1px solid var(--border-default)', borderRadius: '0.75rem', padding: '0.75rem 1rem', width: '16rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>
                        <span>مهام الفريق</span><span>{stageCompletedTasks}/{stageTasks.length} منجز</span>
                      </div>
                      {displayTasks.map(task => (
                        <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          <button className="task-checkbox" onClick={() => toggleTaskCompletion(task.id, task.status)} style={{
                            width: '0.9rem', height: '0.9rem', borderRadius: '3px',
                            background: task.status === 'completed' ? 'var(--brand-500)' : 'transparent',
                            border: `2px solid ${task.status === 'completed' ? 'var(--brand-500)' : 'rgba(124,58,237,0.4)'}`,
                          }}>
                            {task.status === 'completed' && <Check size={8} color="#fff" />}
                          </button>
                          <span onClick={() => setSelectedTaskId(task.id)} style={{ cursor: 'pointer', textDecoration: task.status === 'completed' ? 'line-through' : 'none', opacity: task.status === 'completed' ? 0.6 : 1 }}>{task.title}</span>
                        </div>
                      ))}
                      {stageTasks.length > 3 && (
                        <button onClick={() => openStageTasksModal(stage)} style={{ width: '100%', marginTop: '0.5rem', padding: '0.4rem', background: 'rgba(124,58,237,0.1)', color: 'var(--brand-500)', borderRadius: '0.5rem', fontSize: '0.7rem', fontWeight: 700, border: 'none', cursor: 'pointer' }}>
                          عرض جميع المهام ({stageTasks.length})
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* ─── Add Stage Button ─── */}
            {(user?.role === 'admin' || user?.role === 'department_head') && (
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <button
                  onClick={() => { setEditingStage(undefined); setShowStageForm(true); }}
                  title="إضافة مرحلة"
                  style={{
                    width: '4rem', height: '4rem', borderRadius: '50%',
                    border: '4px dashed rgba(255,255,255,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'rgba(255,255,255,0.25)', cursor: 'pointer',
                    transition: 'all 0.2s', background: 'var(--bg-primary)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--brand-500)'; e.currentTarget.style.color = 'var(--brand-500)'; e.currentTarget.style.transform = 'scale(1.1)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'rgba(255,255,255,0.25)'; e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  <Plus size={28} />
                </button>
              </div>
            )}

            {/* ─── Final Trophy Endpoint ─── */}
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: allCompleted ? 1 : 0.3, filter: allCompleted ? 'none' : 'grayscale(1)', transition: 'all 0.5s' }}>
              <div style={{
                width: '6rem', height: '6rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: allCompleted ? 'linear-gradient(135deg, #f59e0b, #f97316)' : 'rgba(255,255,255,0.05)',
                border: '8px solid var(--bg-primary, #0f0d17)',
                boxShadow: allCompleted ? '0 0 40px rgba(245,158,11,0.5), 0 0 0 4px #f59e0b' : '0 4px 12px rgba(0,0,0,0.2), 0 0 0 4px rgba(255,255,255,0.1)',
              }}>
                <Trophy size={28} style={{ color: allCompleted ? '#fff' : 'var(--text-tertiary)' }} />
              </div>
              <span style={{ marginTop: '1rem', fontWeight: 800, fontSize: '1.25rem', color: allCompleted ? '#f59e0b' : 'var(--text-primary)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                المستوى النهائي: {goal.final_level_name || 'الإتقان'}
                {(user?.role === 'admin' || user?.role === 'department_head') && (
                  <button 
                    onClick={() => { setIsEditing(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    title="تعديل اسم المستوى النهائي للهدف"
                    style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', opacity: 0.6, display: 'flex', alignItems: 'center', padding: '0.2rem' }}
                  >
                    <Edit2 size={16} />
                  </button>
                )}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: '0.25rem' }}>
                {allCompleted ? '🎉 مبروك! أكملت جميع المراحل' : 'أكمل جميع المراحل لفتح هذا المستوى'}
              </span>
              {allCompleted && (
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#f59e0b', fontSize: '0.8rem' }}>
                  <Sparkles size={14} /> مكافأة: +{goal.total_points} نقطة إجمالية
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fixed Bottom Stats */}
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'rgba(var(--bg-primary-rgb, 15,13,23), 0.8)', backdropFilter: 'blur(16px)', borderTop: '1px solid rgba(255,255,255,0.05)', padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5rem', zIndex: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '3rem', height: '3rem', borderRadius: '1rem', background: 'rgba(124,58,237,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-500)', fontWeight: 700, fontSize: '1.25rem' }}>{String(activeStages + completedStages).padStart(2, '0')}</div>
            <div style={{ fontSize: '0.85rem' }}>
              <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>مرحلة نشطة</p>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.7rem' }}>من أصل {stages.length} مراحل</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '24rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700 }}>
              <span style={{ color: 'var(--text-primary)' }}>التقدم الإجمالي</span>
              <span style={{ color: 'var(--text-primary)' }}>{totalProgress}%</span>
            </div>
            <div style={{ height: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '999px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ height: '100%', width: `${totalProgress}%`, background: 'linear-gradient(90deg, var(--brand-500), var(--brand-400))', borderRadius: '999px', transition: 'width 1s ease' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '3rem', height: '3rem', borderRadius: '1rem', background: 'rgba(249,115,22,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f97316', fontWeight: 700, fontSize: '1.25rem' }}>{String(completedStages).padStart(2, '0')}</div>
            <div style={{ fontSize: '0.85rem' }}>
              <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>مرحلة مكتملة</p>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.7rem' }}>في هذا الهدف</p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Stage Tasks Modal ─── */}
      {stageTasksModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(5,3,10,0.8)', backdropFilter: 'blur(8px)', padding: '1rem' }} onClick={() => setStageTasksModal(null)}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#120b1e', width: '100%', maxWidth: '32rem', borderRadius: '1.25rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)', maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', animation: 'fadeInScale 0.2s ease-out' }}>
            
            {/* Modal Header */}
            <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{stageTasksModal.stage.title}</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{stageTasksModal.tasks.filter(t => t.status === 'completed').length}/{stageTasksModal.tasks.length} مهمة مكتملة</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button onClick={() => { openAddTaskForStage(stageTasksModal.stage.id); setStageTasksModal(null); }} style={{ background: 'var(--brand-500)', color: '#fff', padding: '0.5rem 1rem', borderRadius: '0.5rem', fontSize: '0.8rem', fontWeight: 700, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', boxShadow: '0 4px 12px rgba(124,58,237,0.3)' }}>
                  <Plus size={16} strokeWidth={3} /> إضافة مهمة
                </button>
                <button onClick={() => setStageTasksModal(null)} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: '0.2rem', display: 'flex' }}>
                  <X size={20} />
                </button>
              </div>
            </div>
            
            {/* Modal Body / Task List */}
            <div style={{ padding: '1rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {stageTasksModal.tasks.length === 0 ? (
                <p style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>لا توجد مهام مرتبطة بهذه المرحلة بعد</p>
              ) : (
                stageTasksModal.tasks.map(task => {
                  const isUrgent = task.priority === 'urgent';
                  const isHigh = task.priority === 'high';
                  
                  return (
                    <div key={task.id} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 40px', alignItems: 'center', gap: '1rem', padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.03)', transition: 'all 0.2s', cursor: 'pointer' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
                      onClick={() => { setSelectedTaskId(task.id); setStageTasksModal(null); }}>
                        
                      {/* Priority Tag & Date */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
                         <span style={{ fontSize: '0.65rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '999px', background: isUrgent ? 'rgba(239,68,68,0.1)' : isHigh ? 'rgba(249,115,22,0.1)' : 'rgba(255,255,255,0.05)', color: isUrgent ? '#ef4444' : isHigh ? '#f97316' : 'var(--text-secondary)' }}>
                          {isUrgent ? 'عاجل' : isHigh ? 'عالي' : task.priority === 'medium' ? 'متوسط' : 'منخفض'}
                        </span>
                        {task.due_date && <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>{new Date(task.due_date).toLocaleDateString('ar-SA')} <Calendar size={10} /></span>}
                      </div>

                      {/* Main Info */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, textDecoration: task.status === 'completed' ? 'line-through' : 'none', opacity: task.status === 'completed' ? 0.6 : 1 }}>{task.title}</p>
                        {task.description && <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', margin: '0.25rem 0 0 0', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{task.description}</p>}
                      </div>

                      {/* Styled Checkbox */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button 
                          className="task-checkbox" 
                          onClick={(e) => { e.stopPropagation(); toggleTaskCompletion(task.id, task.status); }} 
                          style={{
                            width: '1.25rem', height: '1.25rem', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                            border: `2px solid ${task.status === 'completed' ? 'var(--brand-500)' : 'var(--brand-500)'}`,
                            background: task.status === 'completed' ? 'var(--brand-500)' : 'transparent',
                          }}>
                          {task.status === 'completed' && <Check size={12} color="#fff" strokeWidth={3} />}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stage Form Modal */}
      {showStageForm && <StageFormModal goalId={goalId} existingCount={displayStages.length} initialData={editingStage} onClose={() => { setShowStageForm(false); setEditingStage(undefined); }} onSuccess={fetchData} />}
      {/* Task Form Modal */}
      {showTaskForm && <TaskFormModal onClose={() => setShowTaskForm(false)} onSuccess={fetchData} defaultGoalId={goalId} defaultStageId={taskFormStageId} />}
      {/* Task Detail Modal */}
      {selectedTaskId && <TaskDetailModal taskId={selectedTaskId} onClose={() => { setSelectedTaskId(null); fetchData(); }} />}
    </>
  );
}

function generateSVGPath(stageCount: number): string {
  const h = Math.max(1200, stageCount * 400);
  const segH = h / (stageCount + 1);
  let d = `M400 ${segH * 0.5}`;
  for (let i = 1; i <= stageCount; i++) {
    const y1 = segH * (i - 0.5); const y2 = segH * (i + 0.5);
    const cx = i % 2 === 1 ? 600 : 200;
    d += ` C ${cx} ${y1 + segH * 0.3}, ${cx} ${y2 - segH * 0.3}, 400 ${y2}`;
  }
  return d;
}

function generateProgressPath(stages: GoalStage[]): string {
  const completedCount = stages.filter(s => s.status === 'completed').length;
  const activeIdx = stages.findIndex(s => s.status === 'active');
  const progressTo = activeIdx >= 0 ? activeIdx + 1 : completedCount;
  if (progressTo === 0) return '';
  const total = stages.length + 1;
  const h = Math.max(1200, total * 400);
  const segH = h / (total + 1);
  let d = `M400 ${segH * 0.5}`;
  for (let i = 1; i <= progressTo; i++) {
    const y1 = segH * (i - 0.5); const y2 = segH * (i + 0.5);
    const cx = i % 2 === 1 ? 600 : 200;
    d += ` C ${cx} ${y1 + segH * 0.3}, ${cx} ${y2 - segH * 0.3}, 400 ${y2}`;
  }
  return d;
}
