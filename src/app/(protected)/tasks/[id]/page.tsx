'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import ConfirmModal from '@/components/ui/ConfirmModal';
import { useTranslation } from '@/lib/i18n';
import { getDataProvider } from '@/lib/data/provider';
import { useAuth } from '@/components/providers/AuthProvider';
import type { Task, TaskComment, TaskChecklist, User } from '@/types';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Star,
  MessageSquare,
  ListChecks,
  Send,
  AlertTriangle,
  Loader2,
  Calendar,
  Tag,
  User as UserIcon,
  Trash2,
  Edit2,
  X,
  Save
} from 'lucide-react';

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();

  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<(TaskComment & { user: User })[]>([]);
  const [checklists, setChecklists] = useState<TaskChecklist[]>([]);
  const [assignee, setAssignee] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editForm, setEditForm] = useState({ title: '', description: '' });

  useEffect(() => {
    const fetchTask = async () => {
      const dp = getDataProvider();
      const [taskData, commentsData, checklistData] = await Promise.all([
        dp.getTaskById(id),
        dp.getTaskComments(id),
        dp.getTaskChecklists(id),
      ]);
      setTask(taskData);
      setComments(commentsData);
      setChecklists(checklistData);
      if (taskData) {
        setEditForm({ title: taskData.title, description: taskData.description || '' });
        if (taskData.assigned_to.length > 0) {
          const u = await dp.getUserById(taskData.assigned_to[0]);
          setAssignee(u);
        }
      }
      setIsLoading(false);
    };
    fetchTask();
  }, [id]);

  const handleSendComment = async () => {
    if (!newComment.trim() || !currentUser || !task) return;
    setIsSending(true);
    const dp = getDataProvider();
    await dp.addTaskComment(task.id, newComment.trim(), currentUser.id);
    const refreshed = await dp.getTaskComments(task.id);
    setComments(refreshed);
    setNewComment('');
    setIsSending(false);
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!task) return;
    const dp = getDataProvider();
    await dp.updateTask(task.id, { status: newStatus as Task['status'] });
    setTask({ ...task, status: newStatus as Task['status'] });
  };

  const handleDelete = async () => {
    if (!task) return;
    setIsDeleting(true);
    const dp = getDataProvider();
    await dp.deleteTask(task.id);
    router.replace('/tasks');
  };

  const handleSaveEdit = async () => {
    if (!task || !editForm.title.trim()) return;
    const dp = getDataProvider();
    const res = await dp.updateTask(task.id, { 
      title: editForm.title.trim(), 
      description: editForm.description.trim() 
    });
    if (res.success && res.data) {
      setTask({ ...task, title: res.data.title, description: res.data.description });
      setIsEditing(false);
    }
  };

  const getPriorityClass = (p: string) => {
    switch (p) {
      case 'urgent': return 'badge-error';
      case 'high': return 'badge-warning';
      case 'medium': return 'badge-info';
      default: return 'badge-success';
    }
  };

  const getStatusLabel = (s: string) => t(`tasks.statuses.${s}`);
  const getPriorityLabel = (p: string) => t(`tasks.priorities.${p}`);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-brand-500" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle size={48} className="text-error" />
        <h2 className="heading-3">المهمة غير موجودة</h2>
        <button className="btn btn-primary" onClick={() => router.push('/tasks')}>العودة للمهام</button>
      </div>
    );
  }

  const completedChecks = checklists.filter(c => c.is_completed).length;
  const totalChecks = checklists.length;

  return (
    <div className="task-detail max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <button className="btn btn-ghost btn-sm w-fit" onClick={() => router.push('/tasks')}>
          <ArrowRight size={16} />
          العودة للمهام
        </button>
        <div className="flex gap-2">
          {!isEditing && (
            <button className="btn btn-ghost btn-sm text-secondary hover:text-brand-500" onClick={() => setIsEditing(true)}>
              <Edit2 size={16} /> تعديل
            </button>
          )}
          <button 
            className="btn btn-ghost btn-sm text-error hover:bg-error/10 hover:border-error/30" 
            onClick={() => setShowDeleteConfirm(true)}
            disabled={isDeleting}
          >
            {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />} 
            حذف
          </button>
        </div>
      </div>

      {/* Task Header */}
      <div className="bg-surface-card border border-default rounded-xl p-6">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
          <div className="flex-1">
            {isEditing ? (
              <div className="flex flex-col gap-3 mb-2">
                <input 
                  type="text" 
                  className="input text-lg font-bold" 
                  value={editForm.title}
                  onChange={e => setEditForm({...editForm, title: e.target.value})}
                  placeholder="عنوان المهمة"
                />
                <textarea 
                  className="input min-h-[80px] resize-none"
                  value={editForm.description}
                  onChange={e => setEditForm({...editForm, description: e.target.value})}
                  placeholder="وصف المهمة..."
                />
                <div className="flex gap-2 justify-end">
                  <button className="btn btn-ghost btn-sm" onClick={() => setIsEditing(false)}>
                    إلغاء
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={handleSaveEdit} disabled={!editForm.title.trim()}>
                    <Save size={14} /> حفظ التعديلات
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="heading-2 mb-2">{task.title}</h1>
                {task.description && (
                  <p className="text-secondary leading-relaxed">{task.description}</p>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`badge ${getPriorityClass(task.priority)}`}>
              {getPriorityLabel(task.priority)}
            </span>
            {task.points_value > 0 && (
              <span className="badge badge-brand flex items-center gap-1">
                <Star size={12} /> {task.points_value} نقطة
              </span>
            )}
          </div>
        </div>

        {/* Meta Info */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-light">
          <div className="flex items-center gap-2 text-sm">
            <UserIcon size={14} className="text-tertiary" />
            <span className="text-secondary">{assignee?.full_name || 'غير محدد'}</span>
          </div>
          {task.due_date && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar size={14} className="text-tertiary" />
              <span className="text-secondary">{new Date(task.due_date).toLocaleDateString('ar-SA')}</span>
            </div>
          )}
          {task.labels && task.labels.length > 0 && (
            <div className="flex items-center gap-2 text-sm col-span-2">
              <Tag size={14} className="text-tertiary" />
              <div className="flex gap-1 flex-wrap">
                {task.labels.map((label: string) => (
                  <span key={label} className="px-2 py-0.5 bg-surface-hover rounded text-xs text-secondary">{label}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Actions */}
      <div className="bg-surface-card border border-default rounded-xl p-5">
        <h3 className="font-bold text-sm text-primary mb-3 flex items-center gap-2">
          <Clock size={16} className="text-brand" />
          حالة المهمة
        </h3>
        <div className="flex flex-wrap gap-2">
          {['todo', 'in_progress', 'waiting_review', 'completed'].map((status) => (
            <button
              key={status}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                task.status === status
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'bg-surface-hover text-secondary hover:bg-surface-input'
              }`}
              onClick={() => handleStatusChange(status)}
            >
              {getStatusLabel(status)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Checklist */}
        <div className="bg-surface-card border border-default rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-light bg-surface-hover flex items-center justify-between">
            <h3 className="font-bold text-sm text-primary flex items-center gap-2">
              <ListChecks size={16} className="text-brand" />
              قائمة المهام الفرعية
            </h3>
            {totalChecks > 0 && (
              <span className="text-xs text-secondary">{completedChecks}/{totalChecks}</span>
            )}
          </div>
          <div className="p-5">
            {checklists.length === 0 ? (
              <p className="text-sm text-tertiary text-center py-4">لا توجد مهام فرعية</p>
            ) : (
              <div className="flex flex-col gap-3">
                {checklists.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    {item.is_completed ? (
                      <CheckCircle2 size={18} className="text-success shrink-0" />
                    ) : (
                      <Circle size={18} className="text-tertiary shrink-0" />
                    )}
                    <span className={`text-sm ${item.is_completed ? 'line-through text-tertiary' : 'text-primary'}`}>
                      {item.title}
                    </span>
                  </div>
                ))}
                {totalChecks > 0 && (
                  <div className="mt-2 h-2 bg-surface-hover rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-500 rounded-full transition-all"
                      style={{ width: `${(completedChecks / totalChecks) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Comments */}
        <div className="bg-surface-card border border-default rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-light bg-surface-hover">
            <h3 className="font-bold text-sm text-primary flex items-center gap-2">
              <MessageSquare size={16} className="text-brand" />
              التعليقات ({comments.length})
            </h3>
          </div>
          <div className="p-5 flex-1 flex flex-col gap-4 max-h-[350px] overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-sm text-tertiary text-center py-4">لا توجد تعليقات بعد</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-xs shrink-0">
                    {comment.user.full_name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-primary">{comment.user.full_name}</span>
                      <span className="text-xs text-tertiary">
                        {new Date(comment.created_at).toLocaleDateString('ar-SA')}
                      </span>
                    </div>
                    <p className="text-sm text-secondary bg-surface-hover rounded-lg p-3">{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          {/* Add Comment */}
          <div className="px-5 py-4 border-t border-light flex gap-2">
            <input
              type="text"
              className="input flex-1"
              placeholder="اكتب تعليقاً..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
            />
            <button
              className="btn btn-primary"
              onClick={handleSendComment}
              disabled={isSending || !newComment.trim()}
            >
              {isSending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <ConfirmModal
          title="حذف المهمة"
          message="هل أنت متأكد من حذف هذه المهمة؟ لا يمكن التراجع عن هذا الإجراء."
          confirmText="حذف المهمة"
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
