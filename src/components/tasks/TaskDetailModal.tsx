'use client';

import React, { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTaskDetails, useTasks } from '@/hooks/useTasks';
import { getDataProvider } from '@/lib/data/provider';
import type { Task, TaskStatus, User as UserModel } from '@/types';
import {
  X, Calendar, Clock, Flag, CheckSquare, MessageSquare, 
  User, CheckCircle2, ChevronRight, AlertCircle, Play, Check,
  Award, Trash2, Plus, ChevronDown, Edit2
} from 'lucide-react';

interface TaskDetailModalProps {
  taskId: string;
  onClose: () => void;
}

export default function TaskDetailModal({ taskId, onClose }: TaskDetailModalProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { task, comments, checklists, isLoading, addComment, deleteComment, addChecklist, updateChecklist, deleteChecklist, refresh } = useTaskDetails(taskId);
  const { updateTaskStatus } = useTasks();
  
  const [users, setUsers] = useState<UserModel[]>([]);
  React.useEffect(() => {
    getDataProvider().getUsers().then(setUsers);
  }, []);

  const [newComment, setNewComment] = useState('');
  const [newChecklist, setNewChecklist] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAssigneeDropdownOpen, setIsAssigneeDropdownOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<{title: string, msg: string, points?: number} | null>(null);
  
  const [isEditingPoints, setIsEditingPoints] = useState(false);
  const [newPoints, setNewPoints] = useState(task?.points_value || 0);

  React.useEffect(() => {
    if (task) setNewPoints(task.points_value);
  }, [task]);

  if (isLoading || !task) {
    return (
      <div className="fixed inset-0 z-[99999] flex items-center justify-end bg-black/50 backdrop-blur-sm">
        <div className="w-full max-w-2xl h-full bg-surface-card shadow-2xl animate-slide-left p-6 flex flex-col gap-4">
           <div className="skeleton w-1/3 h-8 mb-4"></div>
           <div className="skeleton w-full h-24 mb-6"></div>
           <div className="skeleton w-1/2 h-6 mb-2"></div>
           <div className="skeleton w-1/4 h-6"></div>
        </div>
      </div>
    );
  }

  const isAssignee = task.assigned_to.includes(user?.id || '');
  const isReviewer = user?.role === 'admin' || user?.role === 'department_head';

  const handleAssigneeToggle = async (userId: string) => {
    if (!task || !isReviewer) return;
    setIsSubmitting(true);
    try {
      const isSelected = task.assigned_to.includes(userId);
      const newAssignees = isSelected 
        ? task.assigned_to.filter(id => id !== userId)
        : [...task.assigned_to, userId];
        
      await getDataProvider().updateTask(taskId, { assigned_to: newAssignees });
      if (refresh) refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    setIsSubmitting(true);
    await updateTaskStatus(task.id, newStatus);
    setIsSubmitting(false);

    // Gamification Toast
    if (newStatus === 'approved' || (!task.approval_required && newStatus === 'completed')) {
      if (task.points_value > 0) {
        setToastMessage({
          title: 'عمل رائع! 🌟',
          msg: 'تم إنجاز المهمة بنجاح',
          points: task.points_value
        });
        // Delay closing so user sees the toast
        setTimeout(() => onClose(), 2500);
        return;
      }
    }
    
    // Normal close if no points or not completing
    onClose();
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;
    
    setIsSubmitting(true);
    await addComment(newComment, user.id);
    setNewComment('');
    setIsSubmitting(false);
  };

  const priorityClasses: Record<string, string> = {
    urgent: 'badge-error', high: 'badge-warning', medium: 'badge-info', low: 'badge-success'
  };

  return (
    <div className="fixed inset-0 z-[99999] flex justify-end bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="w-full max-w-2xl h-full bg-surface-card shadow-2xl animate-slide-left flex flex-col border-l border-default overflow-y-auto relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Gamification Toast Overlay */}
        {toastMessage && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in rounded-l-xl">
            <div className="bg-gradient-to-br from-brand-500 to-brand-700 p-8 rounded-2xl shadow-2xl flex flex-col items-center text-white transform scale-110 mb-20 animate-bounce-slight text-center max-w-sm">
              <Award size={64} className="text-warning mb-4 drop-shadow-lg" />
              <h2 className="text-2xl font-black mb-2">{toastMessage.title}</h2>
              <p className="text-white/90 mb-6">{toastMessage.msg}</p>
              {toastMessage.points && (
                <div className="bg-black/20 rounded-full px-6 py-2 flex items-center gap-2 font-bold text-xl backdrop-blur-md border border-white/10">
                  <span className="text-warning">+{toastMessage.points}</span> نقطة
                </div>
              )}
            </div>
          </div>
        )}

        {/* Header */}
        <div className="sticky top-0 z-10 bg-surface-card/90 backdrop-blur-md border-b border-light px-6 py-4 flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-tertiary">#{task.id.slice(0, 8)}</span>
              <span className={`badge ${priorityClasses[task.priority]}`}>
                {t(`tasks.priorities.${task.priority}` as any)}
              </span>
              <span className="badge badge-brand">
                {t(`tasks.statuses.${task.status}` as any)}
              </span>
            </div>
            <h2 className="heading-3 m-0">{task.title}</h2>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Action Bar (Workflow) */}
        <div className="px-6 py-3 bg-surface-hover border-b border-light flex items-center justify-between">
          <div className="text-sm flex items-center gap-2">
            {task.approval_required ? (
              <span className="flex items-center gap-1 text-warning">
                <AlertCircle size={14} /> يتطلب هذا العمل مراجعة قبل الاعتماد والتنقيط
              </span>
            ) : (
              <span className="flex items-center gap-1 text-success">
                <CheckCircle2 size={14} /> الاعتماد تلقائي للحصول على 
              </span>
            )}
            
            {/* Points display/edit */}
            <div className="flex items-center gap-1 ml-2">
              <span className="text-tertiary">النقاط:</span>
              {isEditingPoints && isReviewer ? (
                <div className="flex items-center gap-1">
                  <input 
                    type="number" 
                    value={newPoints}
                    onChange={(e) => setNewPoints(Number(e.target.value))}
                    className="input w-16 px-2 py-1 h-6 text-xs text-center"
                    min="0"
                  />
                  <button 
                    onClick={async () => {
                      setIsSubmitting(true);
                      await getDataProvider().updateTask(task.id, { points_value: newPoints });
                      if (refresh) refresh();
                      setIsEditingPoints(false);
                      setIsSubmitting(false);
                    }}
                    className="p-1 min-h-0 h-6 w-6 flex items-center justify-center btn btn-success text-white"
                  >
                    <Check size={12} />
                  </button>
                  <button 
                    onClick={() => {
                      setNewPoints(task.points_value);
                      setIsEditingPoints(false);
                    }}
                    className="p-1 min-h-0 h-6 w-6 flex items-center justify-center btn btn-secondary"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <div className="group flex items-center gap-1 cursor-pointer">
                  <strong className="text-warning text-lg">{task.points_value}</strong>
                  {isReviewer && (
                    <button 
                      onClick={() => setIsEditingPoints(true)}
                      className="opacity-0 group-hover:opacity-100 text-brand hover:text-brand-600 transition-opacity p-1"
                      title="تعديل النقاط"
                    >
                      <Edit2 size={14} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex gap-2">
            {/* Employee Actions */}
            {isAssignee && task.status === 'todo' && (
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => handleStatusChange('in_progress')}
                disabled={isSubmitting}
              >
                <Play size={16} /> بدء العمل
              </button>
            )}
            
            {isAssignee && task.status === 'in_progress' && (
              <button 
                className="btn btn-success btn-sm"
                onClick={() => handleStatusChange('completed')}
                disabled={isSubmitting}
              >
                <Check size={16} /> 
                {task.approval_required ? 'إرسال للمراجعة' : 'إكمال العمل'}
              </button>
            )}

            {/* Reviewer Actions */}
            {isReviewer && task.status === 'waiting_review' && (
              <>
                <button 
                  className="btn btn-error btn-sm"
                  onClick={() => handleStatusChange('rejected')}
                  disabled={isSubmitting}
                >
                  <X size={16} /> رفض وملاحظات
                </button>
                <button 
                  className="btn btn-success btn-sm"
                  onClick={() => handleStatusChange('approved')}
                  disabled={isSubmitting}
                >
                  <CheckCircle2 size={16} /> اعتماد الساعات ({task.points_value} نقطة)
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 flex-1 flex flex-col gap-8">
          
          {/* Main Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1 p-3 border border-light rounded-md bg-surface-hover">
              <span className="text-xs text-secondary flex items-center gap-1"><Calendar size={14} /> تاريخ الاستحقاق</span>
              <span className="font-semibold text-sm">
                {task.due_date ? new Date(task.due_date).toLocaleDateString('ar-SA') : 'غير محدد'}
              </span>
            </div>
            <div className="flex flex-col gap-1 p-3 border border-light rounded-md bg-surface-hover relative">
              <span className="text-xs text-secondary flex items-center gap-1"><User size={14} /> الموظف المعين</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {task.assigned_to.map(uId => {
                  const u = users.find(userObj => userObj.id === uId);
                  if (!u) return null;
                  return (
                    <div key={uId} className="flex items-center gap-1 bg-surface-card border border-light px-2 py-1 rounded-md text-xs group">
                      <div className="w-4 h-4 rounded-full bg-brand-soft text-brand-600 flex items-center justify-center text-[8px] font-bold overflow-hidden flex-shrink-0">
                        {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : <span className="text-brand-600">{u.full_name.charAt(0)}</span>}
                      </div>
                      <span className="font-semibold">{u.id === user?.id ? 'أنت' : u.full_name.split(' ')[0]}</span>
                      {isReviewer && (
                        <button 
                          onClick={() => handleAssigneeToggle(uId)}
                          className="opacity-0 group-hover:opacity-100 text-secondary hover:text-error ml-1 transition-opacity"
                        >
                          <X size={10} />
                        </button>
                      )}
                    </div>
                  );
                })}
                {isReviewer && (
                  <button 
                    onClick={() => setIsAssigneeDropdownOpen(!isAssigneeDropdownOpen)}
                    className="flex items-center gap-1 bg-brand-soft text-brand-600 hover:bg-brand-100 border border-brand-200 px-2 py-1 rounded-md text-xs transition-colors"
                  >
                    <Plus size={12} /> أضف المزيد
                  </button>
                )}
                {task.assigned_to.length === 0 && !isReviewer && <span className="text-xs text-tertiary">غير محدد</span>}
              </div>
              
              {isAssigneeDropdownOpen && isReviewer && (
                <div className="absolute top-[105%] right-0 w-64 bg-surface-card border border-light rounded-xl shadow-xl z-50 max-h-[260px] overflow-y-auto p-2 flex flex-col gap-1">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-light px-1">
                    <span className="text-xs font-semibold text-secondary">إضافة / إزالة الموظفين</span>
                    <button onClick={() => setIsAssigneeDropdownOpen(false)} className="text-tertiary hover:text-error">
                      <X size={14} />
                    </button>
                  </div>
                  {users.map(u => {
                    const isSelected = task.assigned_to.includes(u.id);
                    return (
                      <div 
                        key={u.id}
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-brand-soft/50' : 'hover:bg-surface-hover'}`}
                        onClick={() => handleAssigneeToggle(u.id)}
                      >
                        <div className={`w-4 h-4 rounded flex flex-shrink-0 items-center justify-center border transition-colors ${isSelected ? 'bg-brand border-brand text-white' : 'border-light bg-surface-card'}`}>
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </div>
                        <div className="w-6 h-6 rounded-full bg-brand-soft text-brand-600 flex items-center justify-center text-[10px] font-bold overflow-hidden flex-shrink-0 border border-brand-100">
                          {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : u.full_name.charAt(0)}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-semibold text-primary truncate">{u.full_name}</span>
                          <span className="text-xs text-secondary truncate">{u.job_title}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <CheckSquare size={16} className="text-brand" /> الوصف والتفاصيل
            </h3>
            <p className="text-secondary text-sm leading-relaxed whitespace-pre-wrap">
              {task.description || 'لا يوجد وصف للمهمة'}
            </p>
          </div>

          {/* Sub-tasks / Checklists */}
          {(checklists.length > 0 || isReviewer) && (
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-success" /> المهام الداخلية
              </h3>
              <div className="flex flex-col gap-2">
                {checklists.map(item => (
                  <div key={item.id} className="flex items-center gap-3 p-2 hover:bg-surface-hover rounded-md transition-colors group">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-gray-300 text-brand focus:ring-brand cursor-pointer"
                      checked={item.is_completed}
                      onChange={(e) => updateChecklist(item.id, e.target.checked)}
                      disabled={!isAssignee && !isReviewer}
                    />
                    <span className={`text-sm flex-1 ${item.is_completed ? 'line-through text-tertiary' : 'text-primary'}`}>
                      {item.title}
                    </span>
                    {isReviewer && (
                      <button 
                        onClick={() => deleteChecklist(item.id)}
                        className="opacity-0 group-hover:opacity-100 text-secondary hover:text-error transition-opacity"
                        title="حذف المهمة الداخلية"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                
                {isReviewer && (
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newChecklist.trim()) {
                        addChecklist(newChecklist.trim());
                        setNewChecklist('');
                      }
                    }}
                    className="flex items-center gap-2 mt-2"
                  >
                    <input 
                      type="text"
                      className="input flex-1 p-2 text-sm"
                      placeholder="إضافة مهمة داخلية جديدة..."
                      value={newChecklist}
                      onChange={e => setNewChecklist(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary btn-sm py-2 px-3" disabled={!newChecklist.trim()} title="إضافة مهمة داخلية">
                      إضافة
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* Comments Section */}
          <div className="mt-4 border-t border-light pt-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <MessageSquare size={16} className="text-brand" /> التعليقات والملاحظات ({comments.length})
            </h3>
            
            <div className="flex flex-col gap-4 mb-6">
              {comments.map(comment => (
                <div key={comment.id} className="flex gap-3">
                  <div className="avatar avatar-sm flex-shrink-0">
                    {comment.user.avatar_url ? (
                      <img src={comment.user.avatar_url} alt={comment.user.full_name} />
                    ) : (
                      comment.user.full_name.split(' ').map((w: string) => w[0]).join('').slice(0, 2)
                    )}
                  </div>
                  <div className="flex-1 bg-surface-hover p-3 rounded-lg rounded-tr-none">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-sm">{comment.user.full_name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-tertiary">
                          {new Date(comment.created_at).toLocaleDateString('ar-SA')}
                        </span>
                        {isReviewer && (
                          <button 
                            onClick={() => deleteComment(comment.id)} 
                            className="text-tertiary hover:text-error transition-colors p-1"
                            title="حذف التعليق"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-secondary m-0">{comment.content}</p>
                  </div>
                </div>
              ))}
              {comments.length === 0 && (
                <p className="text-secondary text-sm italic text-center py-4">لا توجد تعليقات حتى الآن</p>
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <div className="avatar avatar-sm flex-shrink-0 hidden sm:flex">
                {user?.full_name.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
              </div>
              <input
                type="text"
                className="input flex-1"
                placeholder="اكتب تعليقاً أو ملاحظة..."
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                disabled={isSubmitting}
              />
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={!newComment.trim() || isSubmitting}
              >
                إرسال
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
