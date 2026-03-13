'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { useProjectDetails } from '@/hooks/useProjects';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { ProjectStatus, User } from '@/types';
import { ArrowRight, Calendar, CheckSquare, Clock, FolderKanban, Target, Users, Trash2, Edit2, Loader2, Save, X, Plus, ChevronDown, Check } from 'lucide-react';
import ConfirmModal from '@/components/ui/ConfirmModal';

export default function ProjectDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { project, tasks, members, isLoading, addMember, removeMember } = useProjectDetails(id);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '', progress_percentage: 0 });
  const [users, setUsers] = useState<User[]>([]);
  const [isAssigneeDropdownOpen, setIsAssigneeDropdownOpen] = useState(false);
  const [isSubmittingMembers, setIsSubmittingMembers] = useState(false);

  useEffect(() => {
    getDataProvider().getUsers().then(setUsers);
  }, []);

  const isAdmin = user?.role === 'admin' || user?.role === 'department_head';

  useEffect(() => {
    if (project) setEditForm({ name: project.name, description: project.description || '', progress_percentage: project.progress_percentage });
  }, [project]);

  const handleDelete = async () => {
    if (!project) return;
    setIsDeleting(true);
    await getDataProvider().deleteProject(project.id);
    router.replace('/projects');
  };

  const handleSaveEdit = async () => {
    if (!project || !editForm.name.trim()) return;
    const res = await getDataProvider().updateProject(project.id, { 
      name: editForm.name, 
      description: editForm.description,
      progress_percentage: editForm.progress_percentage
    });
    if (res.success) {
      project.name = res.data!.name;
      project.description = res.data!.description;
      project.progress_percentage = res.data!.progress_percentage;
      setIsEditing(false);
    }
  };

  const handleStatusChange = async (newStatus: ProjectStatus) => {
    if (!project) return;
    const res = await getDataProvider().updateProject(project.id, { status: newStatus });
    if (res.success) {
      project.status = res.data!.status;
      setEditForm({...editForm}); // force re-render
    }
  };

  const handleMemberToggle = async (userId: string) => {
    if (!project || !isAdmin) return;
    setIsSubmittingMembers(true);
    try {
      const isMember = members.some(m => m.user_id === userId);
      if (isMember) {
        if (removeMember) await removeMember(userId);
      } else {
        if (addMember) await addMember(userId);
      }
    } catch(err) {
      console.error(err);
    } finally {
      setIsSubmittingMembers(false);
    }
  };

  if (isLoading || !project) {
    return (
      <div className="p-6">
        <div className="skeleton w-32 h-10 mb-6"></div>
        <div className="skeleton w-full h-64 rounded-xl mb-6"></div>
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 skeleton h-96 rounded-xl"></div>
          <div className="skeleton h-96 rounded-xl"></div>
        </div>
      </div>
    );
  }

  const completedTasks = tasks.filter(t => t.status === 'completed' || t.status === 'approved');
  
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return 'badge-info';
      case 'completed': return 'badge-success';
      case 'on_hold': return 'badge-warning';
      default: return 'badge-brand';
    }
  };

  const priorityClasses: Record<string, string> = {
    urgent: 'badge-error', high: 'badge-warning', medium: 'badge-info', low: 'badge-success'
  };

  return (
    <div className="project-detail flex flex-col gap-6">
      <button 
        className="btn btn-ghost w-fit flex items-center gap-2 mb-2"
        onClick={() => router.push('/projects')}
      >
        <ArrowRight size={18} /> العودة للمشاريع
      </button>

      {/* Header Card */}
      <div className="bg-surface-card border border-default rounded-xl p-6 sm:p-8 flex flex-col gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500 opacity-5 blur-[80px] rounded-full"></div>
        
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 z-10 w-full">
          <div className="flex-1 w-full">
            <div className="flex items-center gap-3 mb-2">
              {isAdmin ? (
                <select 
                  className={`badge ${getStatusColor(project.status)} cursor-pointer border-none outline-none pr-8 py-1`}
                  value={project.status}
                  onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
                >
                  <option value="active">{t('common.active')}</option>
                  <option value="completed">{t('common.completed')}</option>
                  <option value="on_hold">{t('common.on_hold')}</option>
                </select>
              ) : (
                <span className={`badge ${getStatusColor(project.status)}`}>
                  {t(`common.${project.status}`)}
                </span>
              )}
              <span className="text-sm text-tertiary flex items-center gap-1">
                <Target size={14} /> القسم: التسويق
              </span>
            </div>
            
            {isEditing ? (
              <div className="flex flex-col gap-3 my-4">
                <input 
                  type="text" 
                  className="input font-bold text-xl" 
                  value={editForm.name} 
                  onChange={e => setEditForm({...editForm, name: e.target.value})} 
                />
                <textarea 
                  className="input min-h-[100px]" 
                  value={editForm.description} 
                  onChange={e => setEditForm({...editForm, description: e.target.value})} 
                />
                <div className="flex items-center gap-2">
                  <span className="text-sm">نسبة الإنجاز:</span>
                  <input 
                    type="range" 
                    min="0" max="100" 
                    className="flex-1 accent-brand-600" 
                    value={editForm.progress_percentage}
                    onChange={e => setEditForm({...editForm, progress_percentage: parseInt(e.target.value)})}
                  />
                  <span className="font-bold w-12">{editForm.progress_percentage}%</span>
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-primary btn-sm flex-1" onClick={handleSaveEdit}><Save size={16} /> حفظ</button>
                  <button className="btn btn-ghost btn-sm flex-1" onClick={() => setIsEditing(false)}>إلغاء</button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-3xl font-bold text-primary mb-3 flex items-center gap-3">
                  {project.name}
                  {isAdmin && (
                    <button className="btn btn-ghost btn-icon text-tertiary hover:text-primary p-1" onClick={() => setIsEditing(true)}>
                      <Edit2 size={18} />
                    </button>
                  )}
                </h1>
                <p className="text-secondary max-w-3xl leading-relaxed">{project.description}</p>
              </>
            )}
          </div>
          
          <div className="flex flex-col items-end gap-3 z-10 w-full md:w-auto">
            <div className="bg-surface-hover border border-light rounded-lg p-4 min-w-[200px] flex flex-col items-center justify-center text-center w-full">
              <span className="text-sm text-secondary mb-1">نسبة الإنجاز الإجمالية</span>
              <span className="text-4xl font-bold text-brand-600">{project.progress_percentage}%</span>
            </div>
            
            {isAdmin && (
              <button 
                className="btn btn-sm bg-error/20 hover:bg-error/40 text-white border-0 w-full justify-center"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isDeleting}
              >
                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />} 
                حذف المشروع
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-light z-10">
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={16} className="text-tertiary" />
            <span className="text-secondary">تاريخ البدء:</span>
            <span className="font-semibold text-primary">{project.start_date ? new Date(project.start_date).toLocaleDateString('ar-SA') : 'غير محدد'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock size={16} className="text-tertiary" />
            <span className="text-secondary">تاريخ الانتهاء المتوقع:</span>
            <span className="font-semibold text-primary">{project.due_date ? new Date(project.due_date).toLocaleDateString('ar-SA') : 'غير محدد'}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col - Tasks */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-surface-card border border-default rounded-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <CheckSquare className="text-brand" size={20} />
                المهام المرتبطة ({tasks.length})
              </h2>
              <span className="text-sm text-tertiary">
                {completedTasks.length} مكتملة / {tasks.length} الكلي
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {tasks.length === 0 ? (
                <div className="text-center text-secondary py-8 border border-dashed border-light rounded-lg">
                  لا توجد مهام مدرجة تحت هذا المشروع بعد
                </div>
              ) : (
                tasks.map(task => (
                  <div key={task.id} className="flex items-center justify-between p-3 border border-light rounded-lg hover:bg-surface-hover transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-10 rounded-full ${task.status === 'completed' || task.status === 'approved' ? 'bg-success' : 'bg-brand-500'}`}></div>
                      <div>
                        <h4 className="font-medium text-sm text-primary mb-1">{task.title}</h4>
                        <div className="flex items-center gap-2 text-xs">
                           <span className={`badge ${priorityClasses[task.priority]} py-0.5 px-2`}>
                            {t(`tasks.priorities.${task.priority}`)}
                          </span>
                           <span className="text-tertiary font-mono">{task.id.slice(0,6)}</span>
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-brand text-xs">
                      {t(`tasks.statuses.${task.status}`)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Col - Team & Meta */}
        <div className="flex flex-col gap-6">
          <div className="bg-surface-card border border-default rounded-xl p-6 relative">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Users className="text-brand" size={20} />
                فريق المشروع ({members.length})
              </h2>
              {isAdmin && (
                <button 
                  onClick={() => setIsAssigneeDropdownOpen(!isAssigneeDropdownOpen)}
                  className="btn btn-ghost btn-sm btn-icon text-brand-600 hover:bg-brand-50"
                  disabled={isSubmittingMembers}
                >
                  <Plus size={18} />
                </button>
              )}
            </div>

            {isAssigneeDropdownOpen && isAdmin && (
              <div className="absolute top-[70px] right-6 left-6 bg-surface-card border border-light rounded-xl shadow-xl z-50 max-h-[260px] overflow-y-auto p-2 flex flex-col gap-1">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-light px-1">
                  <span className="text-xs font-semibold text-secondary">إضافة / إزالة الأعضاء</span>
                  <button onClick={() => setIsAssigneeDropdownOpen(false)} className="text-tertiary hover:text-error">
                    <X size={14} />
                  </button>
                </div>
                {users.map(u => {
                  const isSelected = members.some(m => m.user_id === u.id);
                  return (
                    <div 
                      key={u.id}
                      className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-brand-soft/50' : 'hover:bg-surface-hover'}`}
                      onClick={() => handleMemberToggle(u.id)}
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

            <div className="flex flex-col gap-3">
              {members.length === 0 ? (
                <div className="text-sm text-secondary text-center py-4">
                  لا يوجد أعضاء في هذا المشروع
                </div>
              ) : (
                members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between group p-2 rounded-md hover:bg-surface-hover transition-colors">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center font-bold text-sm">
                        {member.user.avatar_url ? (
                          <img src={member.user.avatar_url} alt={member.user.full_name} className="w-full h-full rounded-full object-cover" />
                        ) : (
                          member.user.full_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)
                        )}
                       </div>
                       <div>
                         <div className="text-sm font-semibold text-primary">{member.user.full_name}</div>
                         <div className="text-xs text-secondary">{member.user.job_title}</div>
                       </div>
                    </div>
                    {isAdmin && (
                      <button 
                        onClick={() => handleMemberToggle(member.user_id)}
                        className="opacity-0 group-hover:opacity-100 text-secondary hover:text-error ml-1 transition-opacity p-1"
                        disabled={isSubmittingMembers}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <ConfirmModal
          title="حذف المشروع"
          message="هل أنت متأكد من حذف هذا المشروع؟ ستحذف جميع المهام المرتبطة به."
          confirmText="حذف المشروع"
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
