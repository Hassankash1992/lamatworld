import { supabase } from '../supabase/client';
import type { IDataProvider, TaskFilters, ProjectFilters, GoalFilters, ActivityLogFilters, ChatFilters, ApprovalFilters, PostFilters } from './interfaces';
import type { 
  User, Department, DepartmentMember, DepartmentHead, Task, TaskChecklist, TaskComment,
  Project,
  ProjectMember,
  Goal,
  GoalStage,
  PointsEntry,
  Habit,
  HabitLog,
  Notification,
  ActivityLog,
  ApiResponse,
  DashboardStats,
  Reward,
  RewardRedemption,
  ChatConversation,
  ChatMessage,
  TaskColumn,
  TaskAttachment,
  Approval,
  Post,
  PostComment,
  PostLike,
  UserStatusEntity,
} from '@/types';

export class SupabaseDataProvider implements IDataProvider {
  // Users
  async getUsers(): Promise<User[]> {
    const { data } = await supabase.from('profiles').select('*');
    return (data as User[]) || [];
  }

  async getUserById(id: string): Promise<User | null> {
    const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
    return data as User | null;
  }

  async updateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
    const { data: updated, error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', id)
      .select()
      .single();
    return { data: updated as User, error: error?.message || null, success: !error };
  }

  async deleteUser(id: string): Promise<ApiResponse<null>> {
    // Note: This usually requires an edge function or admin API to delete from auth.users
    // For now, we'll mark as inactive/deleted in the profile
    const { error } = await supabase.from('profiles').update({ status: 'inactive' }).eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  async uploadAvatar(userId: string, file: File): Promise<ApiResponse<string>> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file);

    if (uploadError) return { data: null, error: uploadError.message, success: false };

    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);

    // Update user profile with new avatar URL
    await this.updateUser(userId, { avatar_url: publicUrl });

    return { data: publicUrl, error: null, success: true };
  }

  // Departments
  async getDepartments(): Promise<Department[]> {
    const { data } = await supabase.from('departments').select('*');
    return (data as Department[]) || [];
  }

  async getDepartmentById(id: string): Promise<Department | null> {
    const { data } = await supabase.from('departments').select('*').eq('id', id).single();
    return data as Department | null;
  }

  async createDepartment(data: Partial<Department>): Promise<ApiResponse<Department>> {
    const { data: created, error } = await supabase.from('departments').insert(data).select().single();
    return { data: created as Department, error: error?.message || null, success: !error };
  }

  async updateDepartment(id: string, data: Partial<Department>): Promise<ApiResponse<Department>> {
    const { data: updated, error } = await supabase.from('departments').update(data).eq('id', id).select().single();
    return { data: updated as Department, error: error?.message || null, success: !error };
  }

  async deleteDepartment(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('departments').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  async getDepartmentMembers(departmentId: string): Promise<(DepartmentMember & { user: User })[]> {
    const { data } = await supabase
      .from('department_members')
      .select('*, user:profiles(*)')
      .eq('department_id', departmentId);
    return (data as any[]) || [];
  }

  async getAllDepartmentMembers(): Promise<DepartmentMember[]> {
    const { data } = await supabase.from('department_members').select('*');
    return (data as DepartmentMember[]) || [];
  }

  async setDepartmentMember(userId: string, departmentId: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('department_members').upsert({ user_id: userId, department_id: departmentId });
    return { data: null, error: error?.message || null, success: !error };
  }

  async getDepartmentHeads(departmentId: string): Promise<(DepartmentHead & { user: User })[]> {
    const { data } = await supabase
      .from('department_heads')
      .select('*, user:profiles(*)')
      .eq('department_id', departmentId);
    return (data as any[]) || [];
  }

  // Tasks
  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    let query = supabase.from('tasks').select('*');
    if (filters?.department_id) query = query.eq('department_id', filters.department_id);
    if (filters?.project_id) query = query.eq('project_id', filters.project_id);
    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.priority) query = query.eq('priority', filters.priority);
    if (filters?.assigned_to) query = query.contains('assigned_to', [filters.assigned_to]);
    
    const { data } = await query;
    return (data as Task[]) || [];
  }

  async getTaskById(id: string): Promise<Task | null> {
    const { data } = await supabase.from('tasks').select('*').eq('id', id).single();
    return data as Task | null;
  }

  async createTask(data: Partial<Task>): Promise<ApiResponse<Task>> {
    const { data: created, error } = await supabase.from('tasks').insert(data).select().single();
    return { data: created as Task, error: error?.message || null, success: !error };
  }

  async updateTask(id: string, data: Partial<Task>): Promise<ApiResponse<Task>> {
    const { data: original } = await supabase.from('tasks').select('*').eq('id', id).single();
    
    const { data: updated, error } = await supabase.from('tasks').update(data).eq('id', id).select().single();
    
    if (updated && !error) {
        // Point Automation: Award points if status changed to 'completed'
        if ((updated as Task).status === 'completed' && (original as Task).status !== 'completed') {
            const userId = (updated as Task).assigned_to[0]; // Award to first assignee
            if (userId) {
                await this.addPoints({
                    user_id: userId,
                    amount: (updated as Task).points_value || 0,
                    reason: `إكمال مهمة: ${(updated as Task).title}`,
                    source_type: 'task',
                    source_id: (updated as Task).id
                });
            }
        }
        
        // Activity Logging
        await this.logActivity({
            actor_id: (updated as Task).created_by, // Should be currentUser.id in reality
            action: 'updated_task',
            target_type: 'task',
            target_id: (updated as Task).id,
            metadata: { title: (updated as Task).title }
        });
    }

    return { data: updated as Task, error: error?.message || null, success: !error };
  }

  async deleteTask(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  // Task Attachments
  async uploadTaskAttachment(taskId: string, userId: string, file: File): Promise<ApiResponse<TaskAttachment>> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${taskId}/${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `tasks/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('attachments')
      .upload(filePath, file);

    if (uploadError) return { data: null, error: uploadError.message, success: false };

    const { data: { publicUrl } } = supabase.storage.from('attachments').getPublicUrl(filePath);

    const attachment: Partial<TaskAttachment> = {
      task_id: taskId,
      user_id: userId,
      file_name: file.name,
      file_url: publicUrl,
      file_size: file.size,
      file_type: file.type
    };

    const { data: created, error } = await supabase.from('task_attachments').insert(attachment).select().single();
    
    return { data: created as TaskAttachment, error: error?.message || null, success: !error };
  }

  async deleteTaskAttachment(attachmentId: string): Promise<ApiResponse<null>> {
    const { data: attachment } = await supabase.from('task_attachments').select('file_url').eq('id', attachmentId).single();
    
    if (attachment) {
        const path = (attachment as any).file_url.split('/attachments/public/')[1];
        if (path) await supabase.storage.from('attachments').remove([path]);
    }

    const { error } = await supabase.from('task_attachments').delete().eq('id', attachmentId);
    return { data: null, error: error?.message || null, success: !error };
  }

  async getTaskAttachments(taskId: string): Promise<TaskAttachment[]> {
    const { data } = await supabase.from('task_attachments').select('*').eq('task_id', taskId);
    return (data as TaskAttachment[]) || [];
  }

  // Task Comments
  async getTaskComments(taskId: string): Promise<(TaskComment & { user: User })[]> {
    const { data } = await supabase
      .from('task_comments')
      .select('*, user:profiles(*)')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });
    return (data as any[]) || [];
  }

  async addTaskComment(taskId: string, content: string, userId: string): Promise<ApiResponse<TaskComment>> {
    const { data, error } = await supabase
      .from('task_comments')
      .insert({ task_id: taskId, content, user_id: userId })
      .select()
      .single();
    return { data: data as TaskComment, error: error?.message || null, success: !error };
  }

  async deleteTaskComment(commentId: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('task_comments').delete().eq('id', commentId);
    return { data: null, error: error?.message || null, success: !error };
  }

  // Task Checklists
  async getTaskChecklists(taskId: string): Promise<TaskChecklist[]> {
    const { data } = await supabase
      .from('task_checklists')
      .select('*')
      .eq('task_id', taskId)
      .order('order_num', { ascending: true });
    return (data as TaskChecklist[]) || [];
  }

  async addTaskChecklist(taskId: string, title: string): Promise<ApiResponse<TaskChecklist>> {
    const { data: existing } = await supabase.from('task_checklists').select('order_num').eq('task_id', taskId);
    const orderNum = existing && existing.length > 0 ? Math.max(...existing.map((c: any) => c.order_num)) + 1 : 1;
    
    const { data, error } = await supabase
      .from('task_checklists')
      .insert({ task_id: taskId, title, order_num: orderNum, is_completed: false })
      .select()
      .single();
    return { data: data as TaskChecklist, error: error?.message || null, success: !error };
  }

  async updateTaskChecklist(checklistId: string, is_completed: boolean): Promise<ApiResponse<TaskChecklist>> {
    const { data, error } = await supabase
      .from('task_checklists')
      .update({ is_completed })
      .eq('id', checklistId)
      .select()
      .single();
    return { data: data as TaskChecklist, error: error?.message || null, success: !error };
  }

  async deleteTaskChecklist(checklistId: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('task_checklists').delete().eq('id', checklistId);
    return { data: null, error: error?.message || null, success: !error };
  }

  // Projects
  async getProjects(filters?: ProjectFilters): Promise<Project[]> {
    let query = supabase.from('projects').select('*');
    if (filters?.department_id) query = query.eq('department_id', filters.department_id);
    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.owner_id) query = query.eq('owner_id', filters.owner_id);
    
    const { data } = await query;
    return (data as Project[]) || [];
  }

  async getProjectById(id: string): Promise<Project | null> {
    const { data } = await supabase.from('projects').select('*').eq('id', id).single();
    return data as Project | null;
  }

  async createProject(data: Partial<Project>): Promise<ApiResponse<Project>> {
    const { data: created, error } = await supabase.from('projects').insert(data).select().single();
    return { data: created as Project, error: error?.message || null, success: !error };
  }

  async updateProject(id: string, data: Partial<Project>): Promise<ApiResponse<Project>> {
    const { data: updated, error } = await supabase.from('projects').update(data).eq('id', id).select().single();
    return { data: updated as Project, error: error?.message || null, success: !error };
  }

  async deleteProject(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  async getProjectMembers(projectId: string): Promise<(ProjectMember & { user: User })[]> {
    const { data } = await supabase.from('project_members').select('*, user:profiles(*)').eq('project_id', projectId);
    return (data as any[]) || [];
  }

  async addProjectMember(projectId: string, userId: string): Promise<ApiResponse<ProjectMember>> {
    const { data, error } = await supabase.from('project_members').insert({ project_id: projectId, user_id: userId }).select().single();
    return { data: data as ProjectMember, error: error?.message || null, success: !error };
  }

  async removeProjectMember(projectId: string, userId: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('project_members').delete().match({ project_id: projectId, user_id: userId });
    return { data: null, error: error?.message || null, success: !error };
  }

  // Goals
  async getGoals(filters?: GoalFilters): Promise<Goal[]> {
    let query = supabase.from('goals').select('*');
    if (filters?.department_id) query = query.eq('department_id', filters.department_id);
    if (filters?.owner_id) query = query.eq('owner_id', filters.owner_id);
    if (filters?.status) query = query.eq('status', filters.status);
    
    const { data } = await query;
    return (data as Goal[]) || [];
  }

  async getGoalById(id: string): Promise<Goal | null> {
    const { data } = await supabase.from('goals').select('*').eq('id', id).single();
    return data as Goal | null;
  }

  async createGoal(data: Partial<Goal>): Promise<ApiResponse<Goal>> {
    const { data: created, error } = await supabase.from('goals').insert(data).select().single();
    return { data: created as Goal, error: error?.message || null, success: !error };
  }

  async updateGoal(id: string, data: Partial<Goal>): Promise<ApiResponse<Goal>> {
    const { data: updated, error } = await supabase.from('goals').update(data).eq('id', id).select().single();
    return { data: updated as Goal, error: error?.message || null, success: !error };
  }

  async deleteGoal(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('goals').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  async getGoalStages(goalId: string): Promise<GoalStage[]> {
    const { data } = await supabase.from('goal_stages').select('*').eq('goal_id', goalId).order('order_num', { ascending: true });
    return (data as GoalStage[]) || [];
  }

  async createGoalStage(data: Partial<GoalStage>): Promise<ApiResponse<GoalStage>> {
    const { data: created, error } = await supabase.from('goal_stages').insert(data).select().single();
    return { data: created as GoalStage, error: error?.message || null, success: !error };
  }

  async updateGoalStage(id: string, data: Partial<GoalStage>): Promise<ApiResponse<GoalStage>> {
    const { data: original } = await supabase.from('goal_stages').select('*').eq('id', id).single();
    const { data: updated, error } = await supabase.from('goal_stages').update(data).eq('id', id).select().single();
    
    if (updated && !error) {
        // Point Automation: Award points if status changed to 'completed'
        if ((updated as GoalStage).status === 'completed' && (original as GoalStage).status !== 'completed') {
            const { data: goal } = await supabase.from('goals').select('owner_id').eq('id', (updated as GoalStage).goal_id).single();
            if (goal?.owner_id) {
                await this.addPoints({
                    user_id: goal.owner_id,
                    amount: (updated as GoalStage).points_reward || 0,
                    reason: `إكمال مرحلة: ${(updated as GoalStage).title}`,
                    source_type: 'goal_stage',
                    source_id: (updated as GoalStage).id
                });
            }
        }
    }

    return { data: updated as GoalStage, error: error?.message || null, success: !error };
  }

  async deleteGoalStage(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('goal_stages').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  // Dashboard
  async getDashboardStats(userId: string, role: string): Promise<DashboardStats> {
    const now = new Date().toISOString();
    
    const [
      { count: totalTasks },
      { count: completedTasks },
      { count: pendingTasks },
      { count: overdueTasks },
      { count: activeProjects },
      { count: teamMembers },
      { count: activeGoals },
      points
    ] = await Promise.all([
      supabase.from('tasks').select('*', { count: 'exact', head: true }),
      supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('tasks').select('*', { count: 'exact', head: true }).neq('status', 'completed'),
      supabase.from('tasks').select('*', { count: 'exact', head: true }).neq('status', 'completed').lt('due_date', now),
      supabase.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('goals').select('*', { count: 'exact', head: true }).eq('status', 'in_progress'),
      this.getUserTotalPoints(userId)
    ]);

    return {
        total_tasks: totalTasks || 0,
        completed_tasks: completedTasks || 0,
        pending_tasks: pendingTasks || 0,
        overdue_tasks: overdueTasks || 0,
        total_points: points || 0,
        active_projects: activeProjects || 0,
        team_members: teamMembers || 1,
        active_goals: activeGoals || 0
    };
  }

  // Points
  async getUserTotalPoints(userId: string): Promise<number> {
    const { data } = await supabase.from('points_entries').select('amount').eq('user_id', userId);
    return (data as { amount: number }[])?.reduce((sum: number, entry) => sum + entry.amount, 0) || 0;
  }

  async getPointsLedger(userId: string): Promise<PointsEntry[]> {
    const { data } = await supabase.from('points_entries').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    return (data as PointsEntry[]) || [];
  }

  async addPoints(entry: Partial<PointsEntry>): Promise<ApiResponse<PointsEntry>> {
    const { data, error } = await supabase.from('points_entries').insert(entry).select().single();
    return { data: data as PointsEntry, error: error?.message || null, success: !error };
  }

  async getLeaderboard(limit: number = 10): Promise<{ id: string; name: string; avatar: string; points: number; rank: number }[]> {
      const performers = await this.getTopPerformers(limit);
      return performers.map((p, idx) => ({
          id: p.id,
          name: p.name,
          avatar: p.avatar,
          points: p.points,
          rank: idx + 1
      }));
  }

  // Habits
  async getHabits(filters: any): Promise<Habit[]> {
    const { data } = await supabase.from('habits').select('*');
    return (data as Habit[]) || [];
  }

  async getHabitById(id: string): Promise<Habit | null> {
    const { data } = await supabase.from('habits').select('*').eq('id', id).single();
    return data as Habit | null;
  }

  async createHabit(data: Partial<Habit>): Promise<ApiResponse<Habit>> {
    const { data: created, error } = await supabase.from('habits').insert(data).select().single();
    return { data: created as Habit, error: error?.message || null, success: !error };
  }

  async updateHabit(id: string, data: Partial<Habit>): Promise<ApiResponse<Habit>> {
    const { data: updated, error } = await supabase.from('habits').update(data).eq('id', id).select().single();
    return { data: updated as Habit, error: error?.message || null, success: !error };
  }

  async deleteHabit(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('habits').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  async getHabitLogs(habitId: string, userId: string): Promise<HabitLog[]> {
    const { data } = await supabase.from('habit_logs').select('*').match({ habit_id: habitId, user_id: userId });
    return (data as HabitLog[]) || [];
  }

  async logHabit(habitId: string, userId: string): Promise<ApiResponse<HabitLog>> {
    const { data, error } = await supabase.from('habit_logs').insert({ habit_id: habitId, user_id: userId }).select().single();
    return { data: data as HabitLog, error: error?.message || null, success: !error };
  }

  // Task Columns

  // Task Columns
  async getTaskColumns(): Promise<TaskColumn[]> {
    const { data } = await supabase.from('task_columns').select('*').order('order_num', { ascending: true });
    return (data as TaskColumn[]) || [];
  }

  async createTaskColumn(data: Partial<TaskColumn>): Promise<ApiResponse<TaskColumn>> {
    const { data: created, error } = await supabase.from('task_columns').insert(data).select().single();
    return { data: created as TaskColumn, error: error?.message || null, success: !error };
  }

  async updateTaskColumn(id: string, data: Partial<TaskColumn>): Promise<ApiResponse<TaskColumn>> {
    const { data: updated, error } = await supabase.from('task_columns').update(data).eq('id', id).select().single();
    return { data: updated as TaskColumn, error: error?.message || null, success: !error };
  }

  async deleteTaskColumn(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('task_columns').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  async reorderTaskColumns(columnIds: string[]): Promise<ApiResponse<null>> {
      const updates = columnIds.map((id, index) => 
        supabase.from('task_columns').update({ order_num: index + 1 }).eq('id', id)
      );
      await Promise.all(updates);
      return { data: null, error: null, success: true };
  }

  // Activity Logs
  async getActivityLogs(filters?: ActivityLogFilters): Promise<(ActivityLog & { actor: User })[]> {
    let query = supabase.from('activity_logs').select('*, actor:profiles(*)').order('created_at', { ascending: false });
    if (filters?.actor_id) query = query.eq('actor_id', filters.actor_id);
    if (filters?.target_type) query = query.eq('target_type', filters.target_type);
    if (filters?.limit) query = query.limit(filters.limit);

    const { data } = await query;
    return (data as any[]) || [];
  }

  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
    return (data as ChatMessage[]) || [];
  }

  async sendMessage(message: Partial<ChatMessage>): Promise<ApiResponse<ChatMessage>> {
    const { data, error } = await supabase.from('messages').insert(message).select().single();
    if (data) {
      await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', message.conversation_id!);
    }
    return { data: data as ChatMessage, error: error?.message || null, success: !error };
  }

  async createGroupConversation(data: Partial<ChatConversation>): Promise<ApiResponse<ChatConversation>> {
    const { data: conv, error } = await supabase.from('conversations').insert({ ...data, type: 'group' }).select().single();
    return { data: conv as ChatConversation, error: error?.message || null, success: !error };
  }

  async updateGroupConversation(id: string, data: Partial<ChatConversation>): Promise<ApiResponse<ChatConversation>> {
    const { data: conv, error } = await supabase.from('conversations').update(data).eq('id', id).select().single();
    return { data: conv as ChatConversation, error: error?.message || null, success: !error };
  }

  async deleteGroupConversation(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('conversations').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  async getConversations(filters?: ChatFilters): Promise<ChatConversation[]> {
    let query = supabase.from('conversations').select('*').order('updated_at', { ascending: false });
    if (filters?.user_id) query = query.contains('participants', [filters.user_id]);

    const { data } = await query;
    return (data as ChatConversation[]) || [];
  }

  async deleteMessage(messageId: string): Promise<ApiResponse<null>> {
    // Instead of a hard delete, we perform a soft delete to maintain conversation structure
    const { error } = await supabase
      .from('messages')
      .update({ is_deleted: true, content: 'تم حذف هذه الرسالة', attachment_url: null })
      .eq('id', messageId);
    return { data: null, error: error?.message || null, success: !error };
  }

  // Rewards
  async getStoreRewards(filters?: any): Promise<Reward[]> {
    let query = supabase.from('rewards').select('*');
    if (filters?.status) query = query.eq('status', filters.status);
    const { data } = await query;
    return (data as any[])?.map(r => ({
        ...r,
        points_cost: r.cost_points,
        stock: r.stock_count
    })) || [];
  }

  async getRewardById(id: string): Promise<Reward | null> {
    const { data } = await supabase.from('rewards').select('*').eq('id', id).single();
    if (!data) return null;
    return {
        ...data,
        points_cost: (data as any).cost_points,
        stock: (data as any).stock_count
    } as Reward;
  }

  async createReward(data: any): Promise<ApiResponse<Reward>> {
    const { data: created, error } = await supabase.from('rewards').insert(data).select().single();
    return { data: created as Reward, error: error?.message || null, success: !error };
  }

  async updateReward(id: string, data: any): Promise<ApiResponse<Reward>> {
    const { data: updated, error } = await supabase.from('rewards').update(data).eq('id', id).select().single();
    return { data: updated as Reward, error: error?.message || null, success: !error };
  }

  async deleteReward(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('rewards').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  async redeemReward(rewardId: string, userId: string): Promise<ApiResponse<RewardRedemption>> {
    const { data: reward } = await supabase.from('rewards').select('*').eq('id', rewardId).single();
    if (!reward) return { data: null as any, error: 'المكافأة غير موجودة', success: false };
    
    const userPoints = await this.getUserTotalPoints(userId);
    if (userPoints < (reward as any).cost_points) {
        return { data: null as any, error: 'لا يوجد لديك نقاط كافية', success: false };
    }

    const { data: redemption, error } = await supabase.from('reward_redemptions').insert({
        reward_id: rewardId,
        user_id: userId,
        status: 'pending',
        points_spent: (reward as any).cost_points
    }).select().single();

    if (redemption && !error) {
        await this.logActivity({
            actor_id: userId,
            action: 'redeemed_reward',
            target_type: 'reward',
            target_id: rewardId,
            metadata: { reward_title: (reward as any).title }
        });

        await this.addPoints({
            user_id: userId,
            amount: -(reward as any).cost_points,
            reason: `استبدال مكافأة: ${(reward as any).title}`,
            source_type: 'manual', 
            source_id: (redemption as RewardRedemption).id
        });
    }

    return { data: redemption as RewardRedemption, error: error?.message || null, success: !error };
  }

  async getRewardRedemptions(filters?: any): Promise<(RewardRedemption & { user: User; reward: Reward })[]> {
      let query = supabase.from('reward_redemptions').select('*, user:profiles(*), reward:rewards(*)');
      if (filters?.user_id) query = query.eq('user_id', filters.user_id);
      if (filters?.status) query = query.eq('status', filters.status);
      const { data } = await query;
      return (data as any[]) || [];
  }

  // Settings & Profile
  async updatePassword(userId: string, currentPass: string, newPass: string): Promise<ApiResponse<null>> {
    return { data: null, error: 'Password change should be handled via IAuthProvider', success: false };
  }

  async logoutAllDevices(userId: string): Promise<ApiResponse<null>> {
    return { data: null, error: 'Session management should be handled via IAuthProvider', success: false };
  }

  async updateNotificationSettings(userId: string, settings: any): Promise<ApiResponse<any>> {
    const { data, error } = await supabase.from('profiles').update({ notification_settings: settings }).eq('id', userId).select().single();
    return { data, error: error?.message || null, success: !error };
  }

  // Notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return (data as Notification[]) || [];
  }

  async getUnreadCount(userId: string): Promise<number> {
    const { count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    return count || 0;
  }

  async markAsRead(notificationId: string): Promise<ApiResponse<null>> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);
    return { data: null, error: error?.message || null, success: !error };
  }

  async markAllAsRead(userId: string): Promise<ApiResponse<null>> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    return { data: null, error: error?.message || null, success: !error };
  }

  // Analytics & Reports
  async getDepartmentStats(): Promise<{ name: string; completedTasks: number; totalTasks: number; efficiency: number }[]> {
      const { data: depts } = await supabase.from('departments').select('name, id');
      if (!depts) return [];

      const stats = await Promise.all((depts as { name: string; id: string }[]).map(async (d) => {
          const { count: total } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('department_id', d.id);
          const { count: completed } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('department_id', d.id).eq('status', 'completed');
          
          const efficiency = total ? Math.round((completed! / total!) * 100) : 0;
          return { name: d.name, completedTasks: completed || 0, totalTasks: total || 0, efficiency };
      }));

      return stats;
  }

  async getTopPerformers(limit: number = 5): Promise<{ id: string; name: string; role: string; points: number; avatar: string }[]> {
      const { data: users } = await supabase.from('profiles').select('id, full_name, job_title, avatar_url');
      if (!users) return [];

      const performers = await Promise.all((users as any[]).map(async (u) => {
          const points = await this.getUserTotalPoints(u.id);
          return { id: u.id, name: u.full_name, role: u.job_title || '', points, avatar: u.avatar_url || '' };
      }));

      return performers.sort((a, b) => b.points - a.points).slice(0, limit);
  }

  async getUserAnalytics(userId: string): Promise<any> {
      const [points, tasks, projects] = await Promise.all([
          this.getUserTotalPoints(userId),
          supabase.from('tasks').select('*', { count: 'exact', head: true }).contains('assigned_to', [userId]),
          supabase.from('projects').select('*', { count: 'exact', head: true }).eq('owner_id', userId)
      ]);
      return { points, tasksCount: tasks.count || 0, projectsCount: projects.count || 0 };
  }

  // Approvals
  async getApprovals(filters?: ApprovalFilters): Promise<(Approval & { requester: User; approver?: User })[]> {
    let query = supabase.from('approvals').select('*, requester:profiles!requester_id(*), approver:profiles!approver_id(*)').order('created_at', { ascending: false });
    
    if (filters?.requester_id) query = query.eq('requester_id', filters.requester_id);
    if (filters?.approver_id) query = query.eq('approver_id', filters.approver_id);
    if (filters?.target_type) query = query.eq('target_type', filters.target_type);
    if (filters?.status) query = query.eq('status', filters.status);

    const { data } = await query;
    return (data as any[]) || [];
  }

  async createApproval(data: Partial<Approval>): Promise<ApiResponse<Approval>> {
    const { data: created, error } = await supabase.from('approvals').insert(data).select().single();
    return { data: created as Approval, error: error?.message || null, success: !error };
  }

  async updateApproval(id: string, data: Partial<Approval>): Promise<ApiResponse<Approval>> {
    const { data: updated, error } = await supabase.from('approvals').update(data).eq('id', id).select().single();
    
    if (updated && !error && (updated as Approval).status === 'approved') {
        const approval = updated as Approval;
        // Trigger actual action based on target_type
        if (approval.target_type === 'reward_redemption') {
            await supabase.from('reward_redemptions').update({ status: 'approved' }).eq('id', approval.target_id);
        } else if (approval.target_type === 'task_completion') {
            await supabase.from('tasks').update({ status: 'completed', completion_date: new Date().toISOString() }).eq('id', approval.target_id);
        }
    }

    return { data: updated as Approval, error: error?.message || null, success: !error };
  }

  async deleteApproval(id: string): Promise<ApiResponse<null>> {
    const { error } = await supabase.from('approvals').delete().eq('id', id);
    return { data: null, error: error?.message || null, success: !error };
  }

  // Helpers
  private async logActivity(activity: Partial<ActivityLog>): Promise<void> {
      await supabase.from('activity_logs').insert(activity);
  }

  // ── Social Media (Posts & Statuses) ──
  // TODO: Create matching tables in Supabase for full implementation
  
  async getPosts(filters?: PostFilters): Promise<(Post & { author: User; is_liked?: boolean })[]> {
    console.warn("getPosts not fully implemented in SupabaseDataProvider");
    return [];
  }

  async createPost(data: Partial<Post>): Promise<ApiResponse<Post>> {
    console.warn("createPost not fully implemented in SupabaseDataProvider");
    return { data: null as any, error: 'Not implemented', success: false };
  }

  async updatePost(postId: string, data: Partial<Post>): Promise<ApiResponse<Post>> {
    console.warn("updatePost not fully implemented in SupabaseDataProvider");
    return { data: null as any, error: 'Not implemented', success: false };
  }

  async deletePost(postId: string): Promise<ApiResponse<null>> {
    console.warn("deletePost not fully implemented in SupabaseDataProvider");
    return { data: null, error: 'Not implemented', success: false };
  }

  async likePost(postId: string, userId: string): Promise<ApiResponse<void>> {
    console.warn("likePost not fully implemented in SupabaseDataProvider");
    return { data: undefined, error: 'Not implemented', success: false };
  }

  async unlikePost(postId: string, userId: string): Promise<ApiResponse<void>> {
    console.warn("unlikePost not fully implemented in SupabaseDataProvider");
    return { data: undefined, error: 'Not implemented', success: false };
  }

  async getPostComments(postId: string): Promise<(PostComment & { author: User })[]> {
    console.warn("getPostComments not fully implemented in SupabaseDataProvider");
    return [];
  }

  async createPostComment(data: Partial<PostComment>): Promise<ApiResponse<PostComment>> {
    console.warn("createPostComment not fully implemented in SupabaseDataProvider");
    return { data: null as any, error: 'Not implemented', success: false };
  }

  async getStatuses(): Promise<(UserStatusEntity & { author: User })[]> {
    console.warn("getStatuses not fully implemented in SupabaseDataProvider");
    return [];
  }

  async createStatus(data: Partial<UserStatusEntity>): Promise<ApiResponse<UserStatusEntity>> {
    console.warn("createStatus not fully implemented in SupabaseDataProvider");
    return { data: null as any, error: 'Not implemented', success: false };
  }

  async viewStatus(statusId: string, userId: string): Promise<ApiResponse<void>> {
    console.warn("viewStatus not fully implemented in SupabaseDataProvider");
    return { data: undefined, error: 'Not implemented', success: false };
  }

  async deleteStatus(statusId: string): Promise<ApiResponse<void>> {
    console.warn("deleteStatus not fully implemented in SupabaseDataProvider");
    return { data: undefined, error: 'Not implemented', success: false };
  }

}
