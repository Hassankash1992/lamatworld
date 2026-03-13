'use client';

import React, { useState, useCallback } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTasks } from '@/hooks/useTasks';
import TaskFormModal from '@/components/tasks/TaskFormModal';
import TaskDetailModal from '@/components/tasks/TaskDetailModal';
import { getDataProvider } from '@/lib/data/provider';
import type { Task, TaskStatus, TaskColumn, User } from '@/types';
import { 
  CheckSquare, Plus, Search, Filter, LayoutGrid, List as ListIcon, 
  MessageSquare, CheckCircle2, Star, Calendar, Flag, GripVertical, PlusCircle, Trash2, Users, Edit2
} from 'lucide-react';
import '@/styles/components/Tasks.css';

const priorityClasses: Record<string, string> = {
  urgent: 'badge-error',
  high: 'badge-warning',
  medium: 'badge-info',
  low: 'badge-success',
};

const getAssignees = (assignedTo: any): string[] => {
  if (Array.isArray(assignedTo)) return assignedTo;
  if (typeof assignedTo === 'string') return [assignedTo];
  return [];
};

export default function TasksPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { tasks, isLoading, refresh } = useTasks();
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterUser, setFilterUser] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [columns, setColumns] = useState<TaskColumn[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const fetchColumns = useCallback(async () => {
    const dp = getDataProvider();
    const cols = await dp.getTaskColumns();
    setColumns(cols);
  }, []);

  React.useEffect(() => {
    fetchColumns();
    
    // Fetch users for filtering (Admins and Department heads only)
    if (user && user.role !== 'employee') {
      const dp = getDataProvider();
      if (user.role === 'admin') {
        dp.getUsers().then(setUsers);
      } else if (user.role === 'department_head') {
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
    }
  }, [fetchColumns, user]);

  const handleAddColumn = async () => {
    const name = window.prompt('أدخل اسم العمود الجديد:');
    if (!name?.trim()) return;
    
    const dp = getDataProvider();
    await dp.createTaskColumn({ label: name.trim(), color: '#8b5cf6' }); // default purple
    fetchColumns();
  };

  const handleEditColumn = async (colId: string, currentLabel: string) => {
    const name = window.prompt('تعديل اسم العمود:', currentLabel);
    if (!name?.trim() || name === currentLabel) return;
    
    const dp = getDataProvider();
    await dp.updateTaskColumn(colId, { label: name.trim() });
    fetchColumns();
  };

  const handleDeleteColumn = async (colId: string) => {
    if (['todo', 'in_progress', 'waiting_review', 'completed'].includes(colId)) {
      alert('لا يمكن حذف الأعمدة الأساسية');
      return;
    }
    if (!window.confirm('هل أنت متأكد من حذف هذا العمود؟ لن يتم حذف المهام بداخله بل ستبقى بلا حالة ظاهرة حتى يتم نقلها.')) return;
    
    const dp = getDataProvider();
    await dp.deleteTaskColumn(colId);
    fetchColumns();
  };

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = filterPriority === '' || t.priority === filterPriority;
    const assignees = getAssignees(t.assigned_to);
    const matchesUser = filterUser === '' || assignees.includes(filterUser);
    return matchesSearch && matchesPriority && matchesUser;
  });

  const handleTaskDrop = useCallback(async (taskId: string, newStatus: TaskStatus) => {
    const dp = getDataProvider();
    await dp.updateTask(taskId, { status: newStatus });
    refresh();
  }, [refresh]);

  return (
    <div className="tasks-page flex flex-col h-full">
      <div className="page-header flex justify-between items-center mb-6">
        <h1 className="heading-2 flex items-center gap-3">
          <CheckSquare className="text-brand" />
          {t('tasks.title')}
        </h1>
        <button className="btn btn-primary" onClick={() => setIsFormOpen(true)}>
          <Plus size={18} />
          {t('tasks.create')}
        </button>
      </div>

      <div className="page-actions justify-between">
        <div className="flex gap-3 flex-1">
          <div className="search-bar flex-1 max-w-sm">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="input w-full"
              placeholder={t('common.search')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
            <select 
              className="input pr-10 appearance-none bg-surface-card min-w-[160px]"
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value)}
            >
              <option value="">{t('common.all')} {t('tasks.title')}</option>
              <option value="urgent">{t('tasks.priorities.urgent')}</option>
              <option value="high">{t('tasks.priorities.high')}</option>
              <option value="medium">{t('tasks.priorities.medium')}</option>
              <option value="low">{t('tasks.priorities.low')}</option>
            </select>
            <Filter size={16} className="absolute top-1/2 right-3 -translate-y-1/2 text-tertiary pointer-events-none" />
          </div>
          
          {user?.role !== 'employee' && users.length > 0 && (
            <div className="relative">
              <select 
                className="input pr-10 appearance-none bg-surface-card min-w-[180px]"
                value={filterUser}
                onChange={e => setFilterUser(e.target.value)}
              >
                <option value="">{t('common.all')} {t('sidebar.users')}</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.full_name}</option>
                ))}
              </select>
              <Users size={16} className="absolute top-1/2 right-3 -translate-y-1/2 text-tertiary pointer-events-none" />
            </div>
          )}
        </div>

        <div className="flex bg-surface-input rounded-md p-1 border border-default">
          <button 
            className={`btn btn-sm ${viewMode === 'board' ? 'bg-surface-card shadow-sm text-primary' : 'btn-ghost'}`}
            onClick={() => setViewMode('board')}
          >
            <LayoutGrid size={16} />
          </button>
          <button 
            className={`btn btn-sm ${viewMode === 'list' ? 'bg-surface-card shadow-sm text-primary' : 'btn-ghost'}`}
            onClick={() => setViewMode('list')}
          >
            <ListIcon size={16} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="task-board mt-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="task-column">
              <div className="task-column__header skeleton" style={{ height: 50, border: 'none' }} />
              <div className="task-column__content">
                <div className="card skeleton" style={{ height: 120 }} />
                <div className="card skeleton" style={{ height: 100 }} />
              </div>
            </div>
          ))}
        </div>
      ) : viewMode === 'board' ? (
        <TaskBoard 
          tasks={filteredTasks} 
          t={t} 
          columns={columns}
          user={user}
          users={users}
          onTaskClick={setSelectedTaskId} 
          onTaskDrop={handleTaskDrop} 
          onAddColumn={handleAddColumn}
          onEditColumn={handleEditColumn}
          onDeleteColumn={handleDeleteColumn}
        />
      ) : (
        <TaskList tasks={filteredTasks} t={t} user={user} users={users} onTaskClick={setSelectedTaskId} />
      )}
      {isFormOpen && <TaskFormModal onClose={() => setIsFormOpen(false)} onSuccess={refresh} />}
      {selectedTaskId && (
        <TaskDetailModal 
          taskId={selectedTaskId} 
          onClose={() => {
            setSelectedTaskId(null);
             refresh(); 
          }} 
        />
      )}
    </div>
  );
}

// ── Kanban Board View with Drag & Drop ──
function TaskBoard({ tasks, t, columns, user, users, onTaskClick, onTaskDrop, onAddColumn, onEditColumn, onDeleteColumn }: { 
  tasks: Task[], 
  t: any, 
  columns: TaskColumn[],
  user: any,
  users: User[],
  onTaskClick: (id: string) => void,
  onTaskDrop: (taskId: string, newStatus: TaskStatus) => void,
  onAddColumn: () => void,
  onEditColumn: (id: string, label: string) => void,
  onDeleteColumn: (id: string) => void,
}) {
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const getUserName = (id: string) => {
    if (user?.id === id) return 'أنت';
    const found = users.find(u => u.id === id);
    return found ? found.full_name : 'غير محدد';
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingId(taskId);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverCol(null);
  };

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCol(colId);
  };

  const handleDragLeave = () => {
    setDragOverCol(null);
  };

  const handleDrop = (e: React.DragEvent, colId: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      const task = tasks.find(t => t.id === taskId);
      if (task && task.status !== colId) {
        onTaskDrop(taskId, colId);
      }
    }
    setDragOverCol(null);
    setDraggingId(null);
  };

  return (
    <div className="task-board mt-4 flex gap-4 overflow-x-auto pb-4" style={{ minHeight: '600px', display: 'flex', flexDirection: 'row', alignItems: 'flex-start' }}>
      {columns.map(col => {
        const colTasks = tasks.filter(task => task.status === col.id);
        const isOver = dragOverCol === col.id;
        
        return (
          <div 
            key={col.id} 
            className="task-column flex-shrink-0"
            style={{ 
              width: '320px',
              transition: 'all 0.2s ease',
              outline: isOver ? '2px dashed var(--brand-400)' : 'none',
              outlineOffset: '-2px',
              background: isOver ? 'rgba(108,92,231,0.05)' : undefined,
              borderRadius: '0.75rem',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '100%',
              backgroundColor: 'var(--surface-card)',
              border: '1px solid var(--border-light)'
            }}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="task-column__header flex items-center justify-between p-3 border-b border-light" style={{ borderBottomColor: col.color, borderBottomWidth: '2px' }}>
              <div className="flex items-center gap-2 font-semibold text-sm">
                <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: col.color }} />
                {col.label}
              </div>
              <div className="flex items-center gap-2">
                <span className="task-column__count bg-surface-hover text-secondary text-xs px-2 py-0.5 rounded-full">
                  {colTasks.length}
                </span>
                {user?.role !== 'employee' && (
                  <div className="flex items-center">
                    <button onClick={() => onEditColumn(col.id, col.label)} className="text-secondary hover:text-brand transition-colors p-1" title="تعديل اسم العمود">
                      <Edit2 size={14} />
                    </button>
                    {!['todo', 'in_progress', 'waiting_review', 'completed'].includes(col.id) && (
                      <button onClick={() => onDeleteColumn(col.id)} className="text-secondary hover:text-error transition-colors p-1" title="حذف العمود">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div className="task-column__content flex flex-col gap-3 p-3 overflow-y-auto" style={{ minHeight: '120px' }}>
              {colTasks.map(task => (
                <div 
                  key={task.id} 
                  className="task-card cursor-pointer"
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => onTaskClick(task.id)}
                  style={{
                    opacity: draggingId === task.id ? 0.4 : 1,
                    transform: draggingId === task.id ? 'scale(0.95)' : 'scale(1)',
                    transition: 'opacity 0.2s, transform 0.2s',
                  }}
                >
                  {/* Drag Handle */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    marginBottom: '0.25rem',
                    color: 'var(--text-tertiary)',
                    opacity: 0.4,
                    cursor: 'grab',
                  }}>
                    <GripVertical size={14} />
                  </div>

                  <div className="flex justify-between items-start mb-2">
                    <span className={`badge ${priorityClasses[task.priority]} text-xs`}>
                      {t(`tasks.priorities.${task.priority}`)}
                    </span>
                    {task.due_date && (
                      <span className="flex items-center gap-1 text-xs font-semibold" style={{ 
                        color: new Date(task.due_date) < new Date() ? 'var(--status-error)' : 'var(--text-tertiary)' 
                      }}>
                        <Calendar size={12} />
                        {new Date(task.due_date).toLocaleDateString('ar-SA')}
                      </span>
                    )}
                  </div>
                  
                  <h4 className="font-medium text-sm text-primary leading-snug m-0 mb-2">{task.title}</h4>
                  
                  <div className="flex items-center gap-1 mb-3">
                    {getAssignees(task.assigned_to).slice(0, 3).map((userId, idx) => (
                      <div key={idx} className="w-6 h-6 rounded-full bg-surface-card border border-light flex items-center justify-center text-[10px] font-bold overflow-hidden" style={{ marginLeft: idx > 0 ? '-0.5rem' : 0 }} title={getUserName(userId)}>
                        <div className="w-full h-full bg-brand-soft text-brand-600 flex items-center justify-center">
                          {getUserName(userId).charAt(0)}
                        </div>
                      </div>
                    ))}
                    {getAssignees(task.assigned_to).length > 3 && (
                      <div className="w-6 h-6 rounded-full bg-surface-hover border border-light text-secondary flex items-center justify-center text-[10px] font-bold" style={{ marginLeft: '-0.5rem' }} title={`+${getAssignees(task.assigned_to).length - 3} آخرين`}>
                        +{getAssignees(task.assigned_to).length - 3}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-light">
                    <div className="flex items-center gap-3 text-tertiary text-xs">
                      <div className="flex items-center gap-1" title="تعليقات">
                        <MessageSquare size={14} /> 0
                      </div>
                      <div className="flex items-center gap-1" title="مهام فرعية">
                        <CheckCircle2 size={14} /> 0/0
                      </div>
                    </div>
                    
                    {task.points_value > 0 && (
                      <div className="flex items-center gap-1 font-semibold text-xs" style={{ color: '#f59e0b' }}>
                        <Star size={14} /> {task.points_value}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Drop hint when empty & dragging */}
              {colTasks.length === 0 && isOver && (
                <div style={{
                  border: '2px dashed var(--brand-300)',
                  borderRadius: '0.5rem',
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  color: 'var(--brand-400)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}>
                  أفلت هنا
                </div>
              )}
            </div>
          </div>
        );
      })}

      {user?.role !== 'employee' && (
        <button 
          onClick={onAddColumn}
          className="flex-shrink-0 flex items-center justify-center gap-2 text-secondary bg-surface-card border border-dashed border-light hover:border-brand-400 hover:text-brand-400 transition-colors w-[320px] rounded-xl p-4 cursor-pointer"
          style={{ height: 'max-content' }}
        >
          <PlusCircle size={18} />
          إضافة عمود جديد
        </button>
      )}
    </div>
  );
}

// ── List View ──
function TaskList({ tasks, t, user, users, onTaskClick }: { tasks: Task[], t: any, user: any, users: User[], onTaskClick: (id: string) => void }) {
  const getUserName = (id: string) => {
    if (user?.id === id) return 'أنت';
    const found = users.find(u => u.id === id);
    return found ? found.full_name : 'غير محدد';
  };

  return (
    <div className="task-list mt-4 flex flex-col gap-2">
      {tasks.map(task => (
        <div 
          key={task.id} 
          className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] items-center gap-4 p-3 bg-surface-card border border-default rounded-md hover:bg-surface-hover hover:border-brand-200 transition-all cursor-pointer"
          onClick={() => onTaskClick(task.id)}
        >
          <div className="flex items-center gap-3">
            <span className={`badge ${priorityClasses[task.priority]} text-xs`}>
              {t(`tasks.priorities.${task.priority}`)}
            </span>
          </div>
          <div className="min-w-0">
            <h4 className="font-medium text-sm text-primary truncate">{task.title}</h4>
            <div className="text-secondary text-xs truncate max-w-sm">{task.description}</div>
          </div>
          <div className="flex items-center gap-1 text-secondary text-xs bg-surface-hover px-2 py-1 rounded-md">
            {getAssignees(task.assigned_to).length === 1 ? (
              <>
                 <div className="w-4 h-4 rounded-full bg-brand-soft text-brand-600 flex items-center justify-center text-[8px] font-bold">
                   {getUserName(getAssignees(task.assigned_to)[0]).charAt(0)}
                 </div>
                 {getUserName(getAssignees(task.assigned_to)[0])}
              </>
            ) : getAssignees(task.assigned_to).length > 1 ? (
              <>
                 <div className="w-4 h-4 rounded-full bg-brand-soft text-brand-600 flex items-center justify-center text-[8px] font-bold">
                   <Users size={10} />
                 </div>
                 {getAssignees(task.assigned_to).length} موظفين
              </>
            ) : (
              <span className="text-tertiary">غير مسند</span>
            )}
          </div>
          <span className="badge badge-brand text-xs">{t(`tasks.statuses.${task.status}`)}</span>
          {task.points_value > 0 ? (
            <span className="text-warning font-semibold flex items-center gap-1 text-sm">
              <Star size={14} /> {task.points_value}
            </span>
          ) : <span />}
          {task.due_date ? (
            <span className="text-secondary text-sm flex items-center gap-1">
              <Calendar size={14} />
              {new Date(task.due_date).toLocaleDateString('ar-SA')}
            </span>
          ) : <span />}
        </div>
      ))}
    </div>
  );
}
