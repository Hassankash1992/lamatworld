// ═══════════════════════════════════════════════════════
// LAMAT's World — Mock Data Provider
// Implements IAuthProvider + IDataProvider using in-memory data
// Swap this for SupabaseProvider when ready
// ═══════════════════════════════════════════════════════

import type {
  User,
  Department,
  DepartmentMember,
  DepartmentHead,
  Task,
  TaskComment,
  TaskChecklist,
  Project,
  ProjectMember,
  Goal,
  GoalStage,
  PointsEntry,
  Habit,
  HabitLog,
  Notification,
  ActivityLog,
  AuthSession,
  LoginCredentials,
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

import type {
  IAuthProvider,
  IDataProvider,
  TaskFilters,
  ProjectFilters,
  GoalFilters,
  HabitFilters,
  ActivityLogFilters,
  RewardFilters,
  RedemptionFilters,
  ChatFilters,
  ApprovalFilters,
  PostFilters,
} from './interfaces';

import {
  getAuthProvider
} from './provider';

import {
  mockUsers,
  mockDepartments,
  mockDepartmentMembers,
  mockDepartmentHeads,
  mockTasks,
  mockTaskComments,
  mockTaskChecklists,
  mockProjects,
  mockProjectMembers,
  mockGoals,
  mockGoalStages,
  mockPointsEntries,
  mockHabits,
  mockHabitLogs,
  mockNotifications,
  mockActivityLogs,
  mockPasswords,
} from './mock-data';

// Helper: simulate async DB call
const delay = (ms: number = 100) => new Promise(resolve => setTimeout(resolve, ms));

// Helper: generate an ID
const genId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;

const SESSION_KEY = 'lamat-session';

// ── Auth Provider ──

export class MockAuthProvider implements IAuthProvider {
  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthSession>> {
    await delay(300);

    const expectedPassword = mockPasswords[credentials.email];
    if (!expectedPassword || expectedPassword !== credentials.password) {
      return { data: null, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة', success: false };
    }

    const user = mockUsers.find(u => u.email === credentials.email);
    if (!user || user.status !== 'active') {
      return { data: null, error: 'الحساب غير نشط', success: false };
    }

    const session: AuthSession = {
      user,
      token: `mock-token-${user.id}-${Date.now()}`,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    return { data: session, error: null, success: true };
  }

  async logout(): Promise<ApiResponse<null>> {
    await delay(100);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(SESSION_KEY);
    }
    return { data: null, error: null, success: true };
  }

  async getSession(): Promise<AuthSession | null> {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      const session = JSON.parse(raw) as AuthSession;
      if (new Date(session.expires_at) < new Date()) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return session;
    } catch {
      return null;
    }
  }

  async getCurrentUser(): Promise<User | null> {
    const session = await this.getSession();
    return session?.user || null;
  }
}

// ── Data Provider ──

export class MockDataProvider implements IDataProvider {
  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const storedConvs = localStorage.getItem('lamat_chat_convs');
        if (storedConvs) this.chatConversations = JSON.parse(storedConvs);
        const storedMsgs = localStorage.getItem('lamat_chat_msgs');
        if (storedMsgs) this.chatMessages = JSON.parse(storedMsgs);
        const storedCols = localStorage.getItem('lamat_task_cols');
        if (storedCols) this.taskColumns = JSON.parse(storedCols);
      } catch (e) {
        console.error('Failed to parse state from local storage', e);
      }
    }
  }

  private async getCurrentUser() {
    return await getAuthProvider().getCurrentUser();
  }

  private saveState() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('lamat_chat_convs', JSON.stringify(this.chatConversations));
        localStorage.setItem('lamat_chat_msgs', JSON.stringify(this.chatMessages));
        localStorage.setItem('lamat_task_cols', JSON.stringify(this.taskColumns));
      } catch (e: any) {
        console.warn('Could not save state to localStorage:', e);
        if (e.name === 'QuotaExceededError') {
          console.warn('LocalStorage quota exceeded.');
        }
      }
    }
  }

  private users = [...mockUsers];
  private departments = [...mockDepartments];
  private departmentMembers = [...mockDepartmentMembers];
  private departmentHeads = [...mockDepartmentHeads];
  private tasks = [...mockTasks];
  
  // Custom Task Columns
  private taskColumns: TaskColumn[] = [
    { id: 'todo', label: 'للتنفيذ', color: 'var(--text-secondary)', order: 1 },
    { id: 'in_progress', label: 'قيد التنفيذ', color: 'var(--status-info)', order: 2 },
    { id: 'waiting_review', label: 'بانتظار المراجعة', color: 'var(--status-warning)', order: 3 },
    { id: 'completed', label: 'مكتملة', color: 'var(--status-success)', order: 4 },
  ];

  private taskComments = [...mockTaskComments];
  private taskChecklists = [...mockTaskChecklists];
  private projects = [...mockProjects];
  private projectMembers = [...mockProjectMembers];
  private goals = [...mockGoals];
  private goalStages = [...mockGoalStages];
  private pointsEntries = [...mockPointsEntries];
  private habits = [...mockHabits];
  private habitLogs = [...mockHabitLogs];
  private notifications = [...mockNotifications];
  private activityLogs = [...mockActivityLogs];
  private taskAttachments: TaskAttachment[] = [];
  private approvals: Approval[] = [];
  
  // Social Media state
  private posts: Post[] = [
    {
      id: 'post-1',
      author_id: 'user-001', // admin
      content: 'صباح الخير للجميع، كيف تجري الأمور اليوم؟ 😊',
      likes_count: 2,
      comments_count: 1,
      status: 'published',
      created_at: new Date(Date.now() - 3600000).toISOString(),
      updated_at: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'post-2',
      author_id: 'user-002', // noura
      content: 'مشروع التسويق الجديد يبدو رائعاً حقاً!',
      attachments: ['https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'],
      likes_count: 5,
      comments_count: 0,
      status: 'published',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date(Date.now() - 86400000).toISOString(),
    }
  ];
  private postComments: PostComment[] = [
    {
      id: 'comment-1',
      post_id: 'post-1',
      author_id: 'user-005', // mohammed
      content: 'صباح النور، كل شيء ممتاز!',
      created_at: new Date(Date.now() - 1800000).toISOString(),
    }
  ];
  private postLikes: PostLike[] = [
    { id: 'like-1', post_id: 'post-1', user_id: 'user-005', created_at: new Date().toISOString() },
    { id: 'like-2', post_id: 'post-1', user_id: 'user-003', created_at: new Date().toISOString() },
    { id: 'like-3', post_id: 'post-2', user_id: 'user-001', created_at: new Date().toISOString() }
  ];
  private userStatuses: UserStatusEntity[] = [
    {
      id: 'status-1',
      user_id: 'user-001', // admin
      type: 'text',
      content: 'يوم مليء بالإنجازات! 💪',
      expires_at: new Date(Date.now() + 86400000).toISOString(),
      viewers: [],
      created_at: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: 'status-2',
      user_id: 'user-005', // mohammed
      type: 'image',
      content: 'صباح القهوة ☕️',
      media_url: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
      expires_at: new Date(Date.now() + 86400000).toISOString(),
      viewers: ['user-001'],
      created_at: new Date(Date.now() - 10800000).toISOString(),
    }
  ];

  // Chat state
  private chatConversations: ChatConversation[] = [
    {
      id: 'chat-1',
      type: 'direct',
      participants: ['u-1', 'u-2'],
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      last_message: {
        id: 'msg-1',
        conversation_id: 'chat-1',
        sender_id: 'u-2',
        content: 'السلام عليكم، هل انتهيت من تصميم واجهة المستخدم؟',
        created_at: new Date(Date.now() - 3600000).toISOString(),
        is_read: true,
      }
    },
    {
      id: 'chat-2',
      type: 'group',
      title: 'فريق التطوير',
      participants: ['u-1', 'u-2', 'u-3'],
      created_by: 'u-1',
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      last_message: {
        id: 'msg-2',
        conversation_id: 'chat-2',
        sender_id: 'u-3',
        content: 'تم رفع التحديثات الجديدة على السيرفر.',
        created_at: new Date(Date.now() - 1200000).toISOString(),
        is_read: false,
      }
    }
  ];

  private chatMessages: ChatMessage[] = [
    {
      id: 'msg-0',
      conversation_id: 'chat-1',
      sender_id: 'u-1',
      content: 'مرحباً أحمد، كيف حالك؟',
      created_at: new Date(Date.now() - 7200000).toISOString(),
      is_read: true,
    },
    {
      id: 'msg-1',
      conversation_id: 'chat-1',
      sender_id: 'u-2',
      content: 'السلام عليكم، هل انتهيت من تصميم واجهة المستخدم؟',
      created_at: new Date(Date.now() - 3600000).toISOString(),
      is_read: true,
    },
    {
      id: 'msg-3',
      conversation_id: 'chat-2',
      sender_id: 'u-1',
      content: 'شباب، هل الجميع جاهز للاجتماع غداً؟',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      is_read: true,
    },
    {
      id: 'msg-2',
      conversation_id: 'chat-2',
      sender_id: 'u-3',
      content: 'تم رفع التحديثات الجديدة على السيرفر.',
      created_at: new Date(Date.now() - 1200000).toISOString(),
      is_read: false,
    }
  ];

  // Gamification Store state
  private rewards: Reward[] = [
    {
      id: 'rew-1',
      title: 'كوبون قهوة',
      description: 'كوبون مجاني لشراء قهوتك المفضلة من المقهى القريب',
      points_cost: 500,
      icon: 'Coffee',
      stock: 10,
      status: 'active',
      created_by: 'admin-1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'rew-2',
      title: 'نصف يوم إجازة',
      description: 'اختر نصف يوم واخرج مبكراً للاستراحة',
      points_cost: 3000,
      icon: 'Sun',
      stock: 5,
      status: 'active',
      created_by: 'admin-1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'rew-3',
      title: 'سماعات احترافية',
      description: 'سماعات لاسلكية حديثة لعزل الضوضاء خلال العمل',
      points_cost: 15000,
      icon: 'Headphones',
      stock: 0,
      status: 'out_of_stock',
      created_by: 'admin-1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  ];
  private rewardRedemptions: RewardRedemption[] = [];

  // ── Users ──
  async getUsers(): Promise<User[]> {
    await delay();
    return [...this.users];
  }

  async getUserById(id: string): Promise<User | null> {
    await delay();
    return this.users.find(u => u.id === id) || null;
  }

  async updateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
    await delay();
    const idx = this.users.findIndex(u => u.id === id);
    if (idx === -1) return { data: null, error: 'المستخدم غير موجود', success: false };
    this.users[idx] = { ...this.users[idx], ...data, updated_at: new Date().toISOString() };
    return { data: this.users[idx], error: null, success: true };
  }

  async deleteUser(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.users = this.users.filter(u => u.id !== id);
    return { data: null, error: null, success: true };
  }

  async uploadAvatar(userId: string, file: File): Promise<ApiResponse<string>> {
    await delay();
    const tempUrl = URL.createObjectURL(file);
    await this.updateUser(userId, { avatar_url: tempUrl });
    return { data: tempUrl, error: null, success: true };
  }

  // ── Departments ──
  async getDepartments(): Promise<Department[]> {
    await delay();
    return [...this.departments];
  }

  async getDepartmentById(id: string): Promise<Department | null> {
    await delay();
    return this.departments.find(d => d.id === id) || null;
  }

  async createDepartment(data: Partial<Department>): Promise<ApiResponse<Department>> {
    await delay();
    const dept: Department = {
      id: genId('dept'),
      name: data.name || '',
      description: data.description,
      icon: data.icon,
      color: data.color,
      status: 'active',
      tags: data.tags || [],
      members_count: 0,
      created_by: data.created_by,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.departments.push(dept);
    return { data: dept, error: null, success: true };
  }

  async updateDepartment(id: string, data: Partial<Department>): Promise<ApiResponse<Department>> {
    await delay();
    const idx = this.departments.findIndex(d => d.id === id);
    if (idx === -1) return { data: null, error: 'القسم غير موجود', success: false };
    this.departments[idx] = { ...this.departments[idx], ...data, updated_at: new Date().toISOString() };
    return { data: this.departments[idx], error: null, success: true };
  }

  async deleteDepartment(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.departments = this.departments.filter(d => d.id !== id);
    return { data: null, error: null, success: true };
  }

  async getDepartmentMembers(departmentId: string): Promise<(DepartmentMember & { user: User })[]> {
    await delay();
    return this.departmentMembers
      .filter(dm => dm.department_id === departmentId)
      .map(dm => ({ ...dm, user: this.users.find(u => u.id === dm.user_id)! }))
      .filter(dm => dm.user);
  }

  async getAllDepartmentMembers(): Promise<DepartmentMember[]> {
    await delay();
    return [...this.departmentMembers];
  }

  async setDepartmentMember(userId: string, departmentId: string): Promise<ApiResponse<null>> {
    await delay();
    // Remove user from any other departments
    this.departmentMembers = this.departmentMembers.filter(dm => dm.user_id !== userId);
    if (departmentId) {
      this.departmentMembers.push({
        id: genId('dm'),
        department_id: departmentId,
        user_id: userId,
        created_at: new Date().toISOString()
      });
    }
    this.saveState();
    return { data: null, error: null, success: true };
  }

  async getDepartmentHeads(departmentId: string): Promise<(DepartmentHead & { user: User })[]> {
    await delay();
    return this.departmentHeads
      .filter(dh => dh.department_id === departmentId)
      .map(dh => ({ ...dh, user: this.users.find(u => u.id === dh.user_id)! }))
      .filter(dh => dh.user);
  }

  // ── Tasks ──
  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    await delay();
    let result = [...this.tasks];
    
    // Role based filtering logic
    const currentUser = await getAuthProvider().getCurrentUser();
    if (currentUser) {
      if (currentUser.role === 'employee') {
        result = result.filter(t => t.assigned_to.includes(currentUser.id) || t.created_by === currentUser.id);
      } else if (currentUser.role === 'department_head') {
        // Find departments this user heads
        const headedDepts = this.departmentHeads.filter(dh => dh.user_id === currentUser.id).map(dh => dh.department_id);
        result = result.filter(t => headedDepts.includes(t.department_id) || t.created_by === currentUser.id || t.assigned_to.includes(currentUser.id));
      }
      // If admin, they see all tasks (no filter applied here)
    }

    if (filters) {
      if (filters.department_id) result = result.filter(t => t.department_id === filters.department_id);
      if (filters.assigned_to) result = result.filter(t => t.assigned_to.includes(filters.assigned_to!));
      if (filters.status) result = result.filter(t => t.status === filters.status);
      if (filters.priority) result = result.filter(t => t.priority === filters.priority);
      if (filters.project_id) result = result.filter(t => t.project_id === filters.project_id);
    }
    return result;
  }

  async getTaskById(id: string): Promise<Task | null> {
    await delay();
    return this.tasks.find(t => t.id === id) || null;
  }

  async createTask(data: Partial<Task>): Promise<ApiResponse<Task>> {
    await delay();
    const task: Task = {
      id: genId('task'),
      title: data.title || '',
      description: data.description,
      department_id: data.department_id || '',
      assigned_to: data.assigned_to || [],
      created_by: data.created_by || '',
      priority: data.priority || 'medium',
      status: data.status || 'todo',
      points_value: data.points_value || 0,
      due_date: data.due_date,
      start_date: data.start_date,
      approval_required: data.approval_required ?? true,
      is_recurring: false,
      labels: data.labels || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.tasks.push(task);
    return { data: task, error: null, success: true };
  }

  async updateTask(id: string, data: Partial<Task>): Promise<ApiResponse<Task>> {
    await delay();
    const idx = this.tasks.findIndex(t => t.id === id);
    if (idx === -1) return { data: null, error: 'المهمة غير موجودة', success: false };
    this.tasks[idx] = { ...this.tasks[idx], ...data, updated_at: new Date().toISOString() };
    return { data: this.tasks[idx], error: null, success: true };
  }

  async deleteTask(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.tasks = this.tasks.filter(t => t.id !== id);
    return { data: null, error: null, success: true };
  }

  // ── Task Attachments ──
  async uploadTaskAttachment(taskId: string, userId: string, file: File): Promise<ApiResponse<TaskAttachment>> {
    await delay();
    const attachment: TaskAttachment = {
      id: genId('att'),
      task_id: taskId,
      user_id: userId,
      file_name: file.name,
      file_url: URL.createObjectURL(file),
      file_size: file.size,
      file_type: file.type,
      created_at: new Date().toISOString(),
    };
    this.taskAttachments.push(attachment);
    return { data: attachment, error: null, success: true };
  }

  async deleteTaskAttachment(attachmentId: string): Promise<ApiResponse<null>> {
    await delay();
    this.taskAttachments = this.taskAttachments.filter(a => a.id !== attachmentId);
    return { data: null, error: null, success: true };
  }

  async getTaskAttachments(taskId: string): Promise<TaskAttachment[]> {
    await delay();
    return this.taskAttachments.filter(a => a.task_id === taskId);
  }


  async getTaskComments(taskId: string): Promise<(TaskComment & { user: User })[]> {
    await delay();
    return this.taskComments
      .filter(c => c.task_id === taskId)
      .map(c => ({ ...c, user: this.users.find(u => u.id === c.user_id)! }))
      .filter(c => c.user);
  }

  async addTaskComment(taskId: string, content: string, userId: string): Promise<ApiResponse<TaskComment>> {
    await delay();
    const comment: TaskComment = { id: genId('tc'), task_id: taskId, user_id: userId, content, created_at: new Date().toISOString() };
    this.taskComments.push(comment);
    return { data: comment, error: null, success: true };
  }

  async deleteTaskComment(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.taskComments = this.taskComments.filter(c => c.id !== id);
    return { data: null, error: null, success: true };
  }

  async getTaskChecklists(taskId: string): Promise<TaskChecklist[]> {
    await delay();
    return this.taskChecklists.filter(c => c.task_id === taskId).sort((a, b) => a.order_num - b.order_num);
  }

  async addTaskChecklist(taskId: string, title: string): Promise<ApiResponse<TaskChecklist>> {
    await delay();
    const existing = this.taskChecklists.filter(c => c.task_id === taskId);
    const orderNum = existing.length > 0 ? Math.max(...existing.map(c => c.order_num)) + 1 : 1;
    const checklist: TaskChecklist = {
      id: genId('chk'),
      task_id: taskId,
      title,
      is_completed: false,
      order_num: orderNum,
      created_at: new Date().toISOString(),
    };
    this.taskChecklists.push(checklist);
    return { data: checklist, error: null, success: true };
  }

  async updateTaskChecklist(id: string, is_completed: boolean): Promise<ApiResponse<TaskChecklist>> {
    await delay();
    const idx = this.taskChecklists.findIndex(c => c.id === id);
    if (idx === -1) return { data: null, error: 'لم يتم العثور على المهمة الداخلية', success: false };
    this.taskChecklists[idx] = { ...this.taskChecklists[idx], is_completed };
    return { data: this.taskChecklists[idx], error: null, success: true };
  }

  async deleteTaskChecklist(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.taskChecklists = this.taskChecklists.filter(c => c.id !== id);
    return { data: null, error: null, success: true };
  }

  // ── Custom Task Columns ──
  async getTaskColumns(): Promise<TaskColumn[]> {
    await delay();
    return [...this.taskColumns].sort((a, b) => a.order - b.order);
  }

  async createTaskColumn(data: Partial<TaskColumn>): Promise<ApiResponse<TaskColumn>> {
    await delay();
    const newCol: TaskColumn = {
      id: genId('col'),
      label: data.label || 'جديد',
      color: data.color || '#9ca3af', // default gray
      order: data.order || this.taskColumns.length + 1,
    };
    this.taskColumns.push(newCol);
    this.saveState();
    return { data: newCol, error: null, success: true };
  }

  async updateTaskColumn(id: string, data: Partial<TaskColumn>): Promise<ApiResponse<TaskColumn>> {
    await delay();
    const idx = this.taskColumns.findIndex(c => c.id === id);
    if (idx === -1) return { data: null, error: 'العمود غير موجود', success: false };
    this.taskColumns[idx] = { ...this.taskColumns[idx], ...data };
    this.saveState();
    return { data: this.taskColumns[idx], error: null, success: true };
  }

  async deleteTaskColumn(id: string): Promise<ApiResponse<null>> {
    await delay();
    if (['todo', 'in_progress', 'waiting_review', 'completed'].includes(id)) {
      return { data: null, error: 'لا يمكن حذف الأعمدة الأساسية', success: false };
    }
    this.taskColumns = this.taskColumns.filter(c => c.id !== id);
    this.saveState();
    return { data: null, error: null, success: true };
  }

  async reorderTaskColumns(columnIds: string[]): Promise<ApiResponse<null>> {
    await delay();
    columnIds.forEach((id, index) => {
      const col = this.taskColumns.find(c => c.id === id);
      if (col) col.order = index + 1;
    });
    this.saveState();
    return { data: null, error: null, success: true };
  }

  // ── Projects ──
  async getProjects(filters?: ProjectFilters): Promise<Project[]> {
    await delay();
    let result = [...this.projects];
    if (filters) {
      if (filters.department_id) result = result.filter(p => p.department_id === filters.department_id);
      if (filters.status) result = result.filter(p => p.status === filters.status);
      if (filters.owner_id) result = result.filter(p => p.owner_id === filters.owner_id);
    }
    return result.map(p => {
      const pTasks = this.tasks.filter(t => t.project_id === p.id);
      const compl = pTasks.filter(t => t.status === 'completed' || t.status === 'approved').length;
      return { ...p, progress_percentage: pTasks.length ? Math.round((compl / pTasks.length) * 100) : 0 };
    });
  }

  async getProjectById(id: string): Promise<Project | null> {
    await delay();
    const p = this.projects.find(p => p.id === id);
    if (!p) return null;
    const pTasks = this.tasks.filter(t => t.project_id === p.id);
    const compl = pTasks.filter(t => t.status === 'completed' || t.status === 'approved').length;
    return { ...p, progress_percentage: pTasks.length ? Math.round((compl / pTasks.length) * 100) : 0 };
  }

  async createProject(data: Partial<Project>): Promise<ApiResponse<Project>> {
    await delay();
    const project: Project = {
      id: genId('proj'),
      name: data.name || '',
      description: data.description,
      department_id: data.department_id || '',
      owner_id: data.owner_id || '',
      status: data.status || 'planning',
      priority: data.priority || 'medium',
      start_date: data.start_date,
      due_date: data.due_date,
      progress_percentage: 0,
      color: data.color,
      tags: data.tags || [],
      created_by: data.created_by || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.projects.push(project);
    return { data: project, error: null, success: true };
  }

  async updateProject(id: string, data: Partial<Project>): Promise<ApiResponse<Project>> {
    await delay();
    const idx = this.projects.findIndex(p => p.id === id);
    if (idx === -1) return { data: null, error: 'المشروع غير موجود', success: false };
    this.projects[idx] = { ...this.projects[idx], ...data, updated_at: new Date().toISOString() };
    return { data: this.projects[idx], error: null, success: true };
  }

  async deleteProject(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.projects = this.projects.filter(p => p.id !== id);
    return { data: null, error: null, success: true };
  }

  async getProjectMembers(projectId: string): Promise<(ProjectMember & { user: User })[]> {
    await delay();
    return this.projectMembers
      .filter(pm => pm.project_id === projectId)
      .map(pm => ({ ...pm, user: this.users.find(u => u.id === pm.user_id)! }))
      .filter(pm => pm.user);
  }

  async addProjectMember(projectId: string, userId: string): Promise<ApiResponse<ProjectMember>> {
    await delay();
    const existing = this.projectMembers.find(pm => pm.project_id === projectId && pm.user_id === userId);
    if (existing) return { data: null, error: 'المستخدم موجود مسبقاً في المشروع', success: false };
    
    const newMember: ProjectMember = {
      id: genId('pm'),
      project_id: projectId,
      user_id: userId,
      created_at: new Date().toISOString()
    };
    this.projectMembers.push(newMember);
    this.saveState();
    return { data: newMember, error: null, success: true };
  }

  async removeProjectMember(projectId: string, userId: string): Promise<ApiResponse<null>> {
    await delay();
    this.projectMembers = this.projectMembers.filter(pm => !(pm.project_id === projectId && pm.user_id === userId));
    this.saveState();
    return { data: null, error: null, success: true };
  }

  // ── Goals ──
  async getGoals(filters?: GoalFilters): Promise<Goal[]> {
    await delay();
    let result = [...this.goals];
    if (filters) {
      if (filters.department_id) result = result.filter(g => g.department_id === filters.department_id);
      if (filters.owner_id) result = result.filter(g => g.owner_id === filters.owner_id);
      if (filters.status) result = result.filter(g => g.status === filters.status);
    }
    return result.map(g => {
      const gTasks = this.tasks.filter(t => t.goal_id === g.id);
      const compl = gTasks.filter(t => t.status === 'completed' || t.status === 'approved').length;
      return { ...g, progress_percentage: gTasks.length ? Math.round((compl / gTasks.length) * 100) : 0 };
    });
  }

  async getGoalById(id: string): Promise<Goal | null> {
    await delay();
    const g = this.goals.find(g => g.id === id);
    if (!g) return null;
    const gTasks = this.tasks.filter(t => t.goal_id === g.id);
    const compl = gTasks.filter(t => t.status === 'completed' || t.status === 'approved').length;
    return { ...g, progress_percentage: gTasks.length ? Math.round((compl / gTasks.length) * 100) : 0 };
  }

  async createGoal(data: Partial<Goal>): Promise<ApiResponse<Goal>> {
    await delay();
    const goal: Goal = {
      id: genId('goal'),
      title: data.title || '',
      description: data.description,
      department_id: data.department_id || '',
      owner_id: data.owner_id || '',
      status: 'not_started',
      progress_percentage: 0,
      start_date: data.start_date,
      end_date: data.end_date,
      total_points: data.total_points || 0,
      created_by: data.created_by || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.goals.push(goal);
    return { data: goal, error: null, success: true };
  }

  async updateGoal(id: string, data: Partial<Goal>): Promise<ApiResponse<Goal>> {
    await delay();
    const idx = this.goals.findIndex(g => g.id === id);
    if (idx === -1) return { data: null, error: 'الهدف غير موجود', success: false };
    this.goals[idx] = { ...this.goals[idx], ...data, updated_at: new Date().toISOString() };
    return { data: this.goals[idx], error: null, success: true };
  }

  async deleteGoal(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.goals = this.goals.filter(g => g.id !== id);
    return { data: null, error: null, success: true };
  }

  async getGoalStages(goalId: string): Promise<GoalStage[]> {
    await delay();
    return this.goalStages.filter(s => s.goal_id === goalId).sort((a, b) => a.order_num - b.order_num);
  }

  async createGoalStage(data: Partial<GoalStage>): Promise<ApiResponse<GoalStage>> {
    await delay();
    const existingStages = this.goalStages.filter(s => s.goal_id === data.goal_id);
    const stage: GoalStage = {
      id: genId('gs'),
      goal_id: data.goal_id || '',
      title: data.title || '',
      description: data.description,
      order_num: data.order_num || existingStages.length + 1,
      status: 'locked',
      unlock_after_previous: true,
      points_reward: data.points_reward || 50,
      badge_label: data.badge_label,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.goalStages.push(stage);
    return { data: stage, error: null, success: true };
  }

  async updateGoalStage(id: string, data: Partial<GoalStage>): Promise<ApiResponse<GoalStage>> {
    await delay();
    const idx = this.goalStages.findIndex(s => s.id === id);
    if (idx === -1) return { data: null, error: 'المرحلة غير موجودة', success: false };
    this.goalStages[idx] = { ...this.goalStages[idx], ...data, updated_at: new Date().toISOString() };
    return { data: this.goalStages[idx], error: null, success: true };
  }

  async deleteGoalStage(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.goalStages = this.goalStages.filter(s => s.id !== id);
    return { data: null, error: null, success: true };
  }

  // ── Points ──
  async getPointsLedger(userId: string): Promise<PointsEntry[]> {
    await delay();
    return this.pointsEntries.filter(p => p.user_id === userId);
  }

  async getUserTotalPoints(userId: string): Promise<number> {
    await delay();
    return this.pointsEntries.filter(p => p.user_id === userId).reduce((sum, p) => sum + p.amount, 0);
  }

  async addPoints(entry: Partial<PointsEntry>): Promise<ApiResponse<PointsEntry>> {
    await delay();
    const pt: PointsEntry = {
      id: genId('pt'),
      user_id: entry.user_id || '',
      amount: entry.amount || 0,
      reason: entry.reason || '',
      source_type: entry.source_type || 'manual',
      source_id: entry.source_id,
      awarded_by: entry.awarded_by,
      created_at: new Date().toISOString(),
    };
    this.pointsEntries.push(pt);
    return { data: pt, error: null, success: true };
  }

  async getLeaderboard(limit: number = 10): Promise<{ id: string; name: string; avatar: string; points: number; rank: number }[]> {
    await delay();
    const userPoints = new Map<string, number>();
    
    // Calculate points for all users
    this.users.forEach(u => userPoints.set(u.id, 0));
    this.pointsEntries.forEach(p => {
      userPoints.set(p.user_id, (userPoints.get(p.user_id) || 0) + p.amount);
    });

    const sortedUsers = Array.from(userPoints.entries())
      .sort((a, b) => b[1] - a[1]) // highest first
      .map((entry, index) => {
        const user = this.users.find(u => u.id === entry[0]);
        const name = user?.full_name || 'مستخدم غير معروف';
        const avatar = name.charAt(0);
        return {
          id: entry[0],
          name,
          avatar,
          points: entry[1],
          rank: index + 1,
        };
      });

    return sortedUsers.slice(0, limit);
  }

  // ── Habits ──
  async getHabits(filters?: HabitFilters): Promise<Habit[]> {
    await delay();
    let result = [...this.habits];
    if (filters) {
      if (filters.department_id) result = result.filter(h => h.department_id === filters.department_id);
      if (filters.user_id) result = result.filter(h => h.user_id === filters.user_id);
      if (filters.frequency) result = result.filter(h => h.frequency === filters.frequency);
    }
    return result;
  }

  async getHabitById(id: string): Promise<Habit | null> {
    await delay();
    return this.habits.find(h => h.id === id) || null;
  }

  async createHabit(data: Partial<Habit>): Promise<ApiResponse<Habit>> {
    await delay();
    const habit: Habit = {
      id: genId('habit'),
      title: data.title || '',
      description: data.description,
      frequency: data.frequency || 'daily',
      department_id: data.department_id,
      user_id: data.user_id,
      is_template: data.is_template || false,
      points_value: data.points_value || 0,
      created_by: data.created_by || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.habits.push(habit);
    return { data: habit, error: null, success: true };
  }

  async updateHabit(id: string, data: Partial<Habit>): Promise<ApiResponse<Habit>> {
    await delay();
    const idx = this.habits.findIndex(h => h.id === id);
    if (idx === -1) return { data: null, error: 'العادة غير موجودة', success: false };
    this.habits[idx] = { ...this.habits[idx], ...data, updated_at: new Date().toISOString() };
    return { data: this.habits[idx], error: null, success: true };
  }

  async deleteHabit(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.habits = this.habits.filter(h => h.id !== id);
    // Also cleanup logs
    this.habitLogs = this.habitLogs.filter(l => l.habit_id !== id);
    return { data: null, error: null, success: true };
  }

  async getHabitLogs(habitId: string, userId: string): Promise<HabitLog[]> {
    await delay();
    return this.habitLogs.filter(l => l.habit_id === habitId && l.user_id === userId);
  }

  async logHabit(habitId: string, userId: string): Promise<ApiResponse<HabitLog>> {
    await delay();
    const todayStr = new Date().toISOString().split('T')[0];
    const userLogs = this.habitLogs.filter(l => l.habit_id === habitId && l.user_id === userId);
    
    // Check if logged today
    const todayLogIndex = this.habitLogs.findIndex(l => 
      l.habit_id === habitId && 
      l.user_id === userId && 
      l.completed_at.startsWith(todayStr)
    );

    if (todayLogIndex !== -1) {
      // Toggle OFF: Remove today's log
      const removedLog = this.habitLogs[todayLogIndex];
      this.habitLogs.splice(todayLogIndex, 1);
      return { data: removedLog, error: null, success: true }; 
    } else {
      // Toggle ON: Add today's log
      const lastLog = userLogs.sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime())[0];
      
      let newStreak = 1;
      if (lastLog) {
        const lastDate = new Date(lastLog.completed_at);
        const todayDate = new Date();
        const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays <= 1) { // consecutive day (or same day which is handled above)
          newStreak = lastLog.streak_count + 1;
        }
      }

      const log: HabitLog = {
        id: genId('hl'),
        habit_id: habitId,
        user_id: userId,
        completed_at: new Date().toISOString(),
        streak_count: newStreak,
      };
      this.habitLogs.push(log);
      return { data: log, error: null, success: true };
    }
  }

  // ── Notifications ──
  async getNotifications(userId: string): Promise<Notification[]> {
    await delay();
    return this.notifications.filter(n => n.user_id === userId).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async getUnreadCount(userId: string): Promise<number> {
    await delay();
    return this.notifications.filter(n => n.user_id === userId && !n.is_read).length;
  }

  async markAsRead(notificationId: string): Promise<ApiResponse<null>> {
    await delay();
    const notif = this.notifications.find(n => n.id === notificationId);
    if (notif) notif.is_read = true;
    return { data: null, error: null, success: true };
  }

  async markAllAsRead(userId: string): Promise<ApiResponse<null>> {
    await delay();
    this.notifications.filter(n => n.user_id === userId).forEach(n => (n.is_read = true));
    return { data: null, error: null, success: true };
  }

  // ── Activity Logs ──
  async getActivityLogs(filters?: ActivityLogFilters): Promise<(ActivityLog & { actor: User })[]> {
    await delay();
    let result = [...this.activityLogs];
    if (filters) {
      if (filters.actor_id) result = result.filter(l => l.actor_id === filters.actor_id);
      if (filters.target_type) result = result.filter(l => l.target_type === filters.target_type);
      if (filters.limit) result = result.slice(0, filters.limit);
    }
    return result
      .map(l => ({ ...l, actor: this.users.find(u => u.id === l.actor_id)! }))
      .filter(l => l.actor);
  }

  // ── Store & Rewards ──
  async getStoreRewards(filters?: RewardFilters): Promise<Reward[]> {
    await delay();
    let result = [...this.rewards];
    if (filters) {
      if (filters.status) result = result.filter(r => r.status === filters.status);
      if (filters.min_points !== undefined) result = result.filter(r => r.points_cost >= filters.min_points!);
      if (filters.max_points !== undefined) result = result.filter(r => r.points_cost <= filters.max_points!);
    }
    return result;
  }

  async getRewardById(id: string): Promise<Reward | null> {
    await delay();
    return this.rewards.find(r => r.id === id) || null;
  }

  async createReward(data: Partial<Reward>): Promise<ApiResponse<Reward>> {
    await delay();
    const reward: Reward = {
      id: `rew-${Date.now()}`,
      title: data.title || 'مكافأة جديدة',
      description: data.description || '',
      points_cost: data.points_cost || 100,
      icon: data.icon,
      image_url: data.image_url,
      stock: data.stock,
      status: data.status || 'active',
      created_by: data.created_by || 'system',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.rewards = [reward, ...this.rewards];
    return { data: reward, error: null, success: true };
  }

  async updateReward(id: string, data: Partial<Reward>): Promise<ApiResponse<Reward>> {
    await delay();
    const idx = this.rewards.findIndex(r => r.id === id);
    if (idx === -1) return { data: null, error: 'المكافأة غير موجودة', success: false };
    
    this.rewards[idx] = { ...this.rewards[idx], ...data, updated_at: new Date().toISOString() };
    return { data: this.rewards[idx], error: null, success: true };
  }

  async deleteReward(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.rewards = this.rewards.filter(r => r.id !== id);
    return { data: null, error: null, success: true };
  }

  async redeemReward(rewardId: string, userId: string): Promise<ApiResponse<RewardRedemption>> {
    await delay();
    const reward = this.rewards.find(r => r.id === rewardId);
    if (!reward || reward.status !== 'active') return { data: null, error: 'المكافأة غير متاحة', success: false };
    if (reward.stock !== undefined && reward.stock <= 0) return { data: null, error: 'نفذت الكمية', success: false };

    // Need to check points logic 
    const totalPoints = this.pointsEntries.filter(p => p.user_id === userId).reduce((s, p) => s + p.amount, 0);
    if (totalPoints < reward.points_cost) return { data: null, error: 'نقاطك لا تكفي', success: false };

    // Deduct points
    this.pointsEntries.push({
      id: `pts-${Date.now()}`,
      user_id: userId,
      amount: -reward.points_cost,
      reason: `استرداد مكافأة: ${reward.title}`,
      source_type: 'bonus',
      created_at: new Date().toISOString(),
    });

    // Update stock if applicable
    if (reward.stock !== undefined) {
      reward.stock -= 1;
      if (reward.stock === 0) reward.status = 'out_of_stock';
    }

    const redemption: RewardRedemption = {
      id: `red-${Date.now()}`,
      reward_id: reward.id,
      user_id: userId,
      status: 'pending',
      points_spent: reward.points_cost,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.rewardRedemptions = [redemption, ...this.rewardRedemptions];

    return { data: redemption, error: null, success: true };
  }

  async getRewardRedemptions(filters?: RedemptionFilters): Promise<(RewardRedemption & { user: User; reward: Reward })[]> {
    await delay();
    let result = [...this.rewardRedemptions];
    if (filters) {
      if (filters.user_id) result = result.filter(r => r.user_id === filters.user_id);
      if (filters.status) result = result.filter(r => r.status === filters.status);
    }
    return result.map(red => ({
      ...red,
      user: this.users.find(u => u.id === red.user_id)!,
      reward: this.rewards.find(r => r.id === red.reward_id)!
    }));
  }

  // ── Settings & Security ──
  async updatePassword(userId: string, currentPass: string, newPass: string): Promise<ApiResponse<null>> {
    await delay();
    return { data: null, error: null, success: true };
  }

  async logoutAllDevices(userId: string): Promise<ApiResponse<null>> {
    await delay();
    return { data: null, error: null, success: true };
  }

  async updateNotificationSettings(userId: string, settings: any): Promise<ApiResponse<any>> {
    await delay();
    return { data: settings, error: null, success: true };
  }

  // ── Dashboard ──
  async getDashboardStats(userId: string, role: string): Promise<DashboardStats> {
    await delay();
    const userTasks = role === 'admin' ? this.tasks : this.tasks.filter(t => t.assigned_to.includes(userId));
    const totalPoints = this.pointsEntries.filter(p => p.user_id === userId).reduce((s, p) => s + p.amount, 0);

    return {
      total_tasks: userTasks.length,
      completed_tasks: userTasks.filter(t => ['completed', 'approved'].includes(t.status)).length,
      pending_tasks: userTasks.filter(t => ['todo', 'in_progress', 'waiting_review'].includes(t.status)).length,
      overdue_tasks: userTasks.filter(t => t.status === 'overdue').length,
      total_points: totalPoints,
      active_projects: this.projects.filter(p => p.status === 'active').length,
      team_members: this.users.filter(u => u.status === 'active').length,
      active_goals: this.goals.filter(g => g.status === 'in_progress').length,
    };
  }

  // ── Chat ──
  async getConversations(filters?: ChatFilters): Promise<ChatConversation[]> {
    await delay();
    if (filters?.user_id) {
      return this.chatConversations.filter(c => c.participants.includes(filters.user_id!));
    }
    return [...this.chatConversations];
  }

  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    await delay();
    return this.chatMessages.filter(m => m.conversation_id === conversationId).sort((a,b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }

  async sendMessage(message: Partial<ChatMessage>): Promise<ApiResponse<ChatMessage>> {
    await delay();
    const newMsg: ChatMessage = {
      id: genId('msg'),
      conversation_id: message.conversation_id!,
      sender_id: message.sender_id!,
      content: message.content || '',
      attachment_url: message.attachment_url,
      attachment_name: message.attachment_name,
      attachment_type: message.attachment_type,
      reply_to_id: message.reply_to_id,
      created_at: new Date().toISOString(),
      is_read: false,
    };
    this.chatMessages.push(newMsg);

    const convIndex = this.chatConversations.findIndex(c => c.id === message.conversation_id);
    if (convIndex !== -1) {
      this.chatConversations[convIndex].last_message = newMsg;
    }

    this.saveState();
    return { data: newMsg, error: null, success: true };
  }

  async deleteMessage(messageId: string): Promise<ApiResponse<null>> {
    await delay();
    const idx = this.chatMessages.findIndex(m => m.id === messageId);
    if (idx === -1) return { data: null, error: 'الرسالة غير موجودة', success: false };
    
    // Instead of completely removing, we mark it as deleted to keep conversation structure intact
    this.chatMessages[idx] = { ...this.chatMessages[idx], is_deleted: true, content: 'تم حذف هذه الرسالة', attachment_url: undefined };
    this.saveState();
    return { data: null, error: null, success: true };
  }

  async createGroupConversation(data: Partial<ChatConversation>): Promise<ApiResponse<ChatConversation>> {
    await delay();
    const newConv: ChatConversation = {
      id: genId('chat'),
      type: 'group',
      title: data.title,
      avatar_url: data.avatar_url,
      participants: data.participants || [],
      created_by: data.created_by,
      created_at: new Date().toISOString(),
    };
    this.chatConversations.unshift(newConv);
    this.saveState();
    return { data: newConv, error: null, success: true };
  }

  async updateGroupConversation(id: string, data: Partial<ChatConversation>): Promise<ApiResponse<ChatConversation>> {
    await delay();
    const idx = this.chatConversations.findIndex(c => c.id === id);
    if (idx === -1) return { data: null, error: 'المحادثة غير موجودة', success: false };
    
    this.chatConversations[idx] = { ...this.chatConversations[idx], ...data };
    this.saveState();
    return { data: this.chatConversations[idx], error: null, success: true };
  }

  async deleteGroupConversation(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.chatConversations = this.chatConversations.filter(c => c.id !== id);
    this.chatMessages = this.chatMessages.filter(m => m.conversation_id !== id);
    this.saveState();
    return { data: null, error: null, success: true };
  }

  // Analytics & Reports
  async getDepartmentStats(): Promise<{ name: string; completedTasks: number; totalTasks: number; efficiency: number }[]> {
      return this.departments.map(d => {
          const deptTasks = this.tasks.filter(t => t.department_id === d.id);
          const completed = deptTasks.filter(t => t.status === 'completed').length;
          const efficiency = deptTasks.length ? Math.round((completed / deptTasks.length) * 100) : 0;
          return { name: d.name, completedTasks: completed, totalTasks: deptTasks.length, efficiency };
      });
  }

  async getTopPerformers(limit: number = 5): Promise<{ id: string; name: string; role: string; points: number; avatar: string }[]> {
      // Assuming getLeaderboard is an existing method that returns a list of users with points
      const leaderboard = await this.getLeaderboard(limit); 
      return leaderboard.map(l => ({
          id: l.id,
          name: l.name,
          role: this.users.find(u => u.id === l.id)?.job_title || '',
          points: l.points,
          avatar: l.avatar
      }));
  }

  async getUserAnalytics(userId: string): Promise<any> {
      // Assuming getUserTotalPoints is an existing method
      const points = await this.getUserTotalPoints(userId);
      const tasksCount = this.tasks.filter(t => t.assigned_to.includes(userId)).length;
      return { points, tasksCount };
  }

  // Approvals
  async getApprovals(filters?: ApprovalFilters): Promise<(Approval & { requester: User; approver?: User })[]> {
    await delay();
    let result = [...this.approvals];
    if (filters) {
      if (filters.requester_id) result = result.filter(a => a.requester_id === filters.requester_id);
      if (filters.approver_id) result = result.filter(a => a.approver_id === filters.approver_id);
      if (filters.target_type) result = result.filter(a => a.target_type === filters.target_type);
      if (filters.status) result = result.filter(a => a.status === filters.status);
    }
    return result.map(a => ({
      ...a,
      requester: this.users.find(u => u.id === a.requester_id)!,
      approver: a.approver_id ? this.users.find(u => u.id === a.approver_id) : undefined
    }));
  }

  async createApproval(data: Partial<Approval>): Promise<ApiResponse<Approval>> {
    await delay();
    const approval: Approval = {
      id: genId('appr'),
      requester_id: data.requester_id || '',
      approver_id: data.approver_id,
      target_type: data.target_type || 'task_completion',
      target_id: data.target_id || '',
      status: 'pending',
      requester_comment: data.requester_comment,
      metadata: data.metadata,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.approvals.unshift(approval);
    return { data: approval, error: null, success: true };
  }

  async updateApproval(id: string, data: Partial<Approval>): Promise<ApiResponse<Approval>> {
    await delay();
    const idx = this.approvals.findIndex(a => a.id === id);
    if (idx === -1) return { data: null, error: 'Request not found', success: false };
    
    this.approvals[idx] = { ...this.approvals[idx], ...data, updated_at: new Date().toISOString() };
    
    // Trigger action if approved
    if (this.approvals[idx].status === 'approved') {
      const appr = this.approvals[idx];
      if (appr.target_type === 'reward_redemption') {
        const redIdx = this.rewardRedemptions.findIndex(r => r.id === appr.target_id);
        if (redIdx !== -1) this.rewardRedemptions[redIdx].status = 'approved';
      } else if (appr.target_type === 'task_completion') {
        const taskIdx = this.tasks.findIndex(t => t.id === appr.target_id);
        if (taskIdx !== -1) {
          this.tasks[taskIdx].status = 'completed';
          this.tasks[taskIdx].completion_date = new Date().toISOString();
        }
      }
    }

    return { data: this.approvals[idx], error: null, success: true };
  }

  async deleteApproval(id: string): Promise<ApiResponse<null>> {
    await delay();
    this.approvals = this.approvals.filter(a => a.id !== id);
    return { data: null, error: null, success: true };
  }

  // ── Social Media (Posts & Statuses) ──
  
  async getPosts(filters?: PostFilters): Promise<(Post & { author: User; is_liked?: boolean })[]> {
    await delay();
    let result = [...this.posts];
    
    const currentUser = await this.getCurrentUser();
    
    // Visibility logic:
    // 1. Everyone sees 'published' posts
    // 2. Author sees their own 'draft' posts
    // 3. Admin sees 'draft' posts of employees
    result = result.filter(p => {
      if (p.status === 'published') return true;
      if (!currentUser) return false;
      if (p.author_id === currentUser.id) return true;
      if (currentUser.role === 'admin') {
        const author = this.users.find(u => u.id === p.author_id);
        return author?.role === 'employee';
      }
      return false;
    });

    // Filter by author if requested (after visibility check)
    if (filters?.author_id) {
      result = result.filter(p => p.author_id === filters.author_id);
    }
    
    return result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map(post => {
      const author = this.users.find(u => u.id === post.author_id)!;
      const is_liked = currentUser ? this.postLikes.some(l => l.post_id === post.id && l.user_id === currentUser.id) : false;
      return { ...post, author, is_liked };
    });
  }

  async createPost(data: Partial<Post>): Promise<ApiResponse<Post>> {
    await delay();
    const currentUser = await this.getCurrentUser();
    if (!currentUser && !data.author_id) {
        return { data: null, error: 'User not authenticated', success: false };
    }
    
    const newPost: Post = {
      id: genId('post'),
      author_id: data.author_id || currentUser!.id,
      content: data.content || '',
      attachments: data.attachments,
      likes_count: 0,
      comments_count: 0,
      status: data.status || 'published',
      locked_by_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    this.posts.unshift(newPost);
    this.saveState();
    return { data: newPost, error: null, success: true };
  }

  async updatePost(postId: string, data: Partial<Post>): Promise<ApiResponse<Post>> {
    await delay();
    const idx = this.posts.findIndex(p => p.id === postId);
    if (idx === -1) return { data: null, error: 'المنشور غير موجود', success: false };
    
    const currentUser = await this.getCurrentUser();
    const existingPost = this.posts[idx];
    let updatedData = { ...data };

    // Handle Option B: Status Lockdown
    if (data.status && data.status !== existingPost.status) {
      if (currentUser?.role === 'admin') {
        // Admin is changing status -> update lockdown state
        updatedData.locked_by_admin = (data.status === 'draft');
      } else if (existingPost.locked_by_admin) {
        // Author is trying to change status but it's locked by admin
        return { 
          data: null, 
          error: 'لا يمكنك تغيير حالة هذا المنشور لأنه مقفل من قبل الإدارة', 
          success: false 
        };
      }
    }
    
    this.posts[idx] = { 
      ...this.posts[idx], 
      ...updatedData, 
      updated_at: new Date().toISOString() 
    };
    this.saveState();
    return { data: this.posts[idx], error: null, success: true };
  }

  async deletePost(postId: string): Promise<ApiResponse<null>> {
    await delay();
    this.posts = this.posts.filter(p => p.id !== postId);
    this.postLikes = this.postLikes.filter(l => l.post_id !== postId);
    this.postComments = this.postComments.filter(c => c.post_id !== postId);
    this.saveState();
    return { data: null, error: null, success: true };
  }

  async likePost(postId: string, userId: string): Promise<ApiResponse<void>> {
    await delay();
    const existingLike = this.postLikes.find(l => l.post_id === postId && l.user_id === userId);
    if (!existingLike) {
      this.postLikes.push({ id: genId('like'), post_id: postId, user_id: userId, created_at: new Date().toISOString() });
      const postIdx = this.posts.findIndex(p => p.id === postId);
      if (postIdx !== -1) {
        this.posts[postIdx].likes_count += 1;
        this.saveState();
      }
    }
    return { data: undefined, error: null, success: true };
  }

  async unlikePost(postId: string, userId: string): Promise<ApiResponse<void>> {
    await delay();
    const existingLikeIdx = this.postLikes.findIndex(l => l.post_id === postId && l.user_id === userId);
    if (existingLikeIdx !== -1) {
      this.postLikes.splice(existingLikeIdx, 1);
      const postIdx = this.posts.findIndex(p => p.id === postId);
      if (postIdx !== -1) {
        this.posts[postIdx].likes_count = Math.max(0, this.posts[postIdx].likes_count - 1);
        this.saveState();
      }
    }
    return { data: undefined, error: null, success: true };
  }

  async getPostComments(postId: string): Promise<(PostComment & { author: User })[]> {
    await delay();
    const comments = this.postComments.filter(c => c.post_id === postId);
    comments.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    
    return comments.map(comment => {
      const author = this.users.find(u => u.id === comment.author_id)!;
      return { ...comment, author };
    });
  }

  async createPostComment(data: Partial<PostComment>): Promise<ApiResponse<PostComment>> {
    await delay();
    const currentUser = await this.getCurrentUser();
    if (!currentUser && !data.author_id) {
        return { data: null, error: 'User not authenticated', success: false };
    }
    
    const newComment: PostComment = {
      id: genId('comment'),
      post_id: data.post_id!,
      author_id: data.author_id || currentUser!.id,
      content: data.content || '',
      created_at: new Date().toISOString(),
    };
    
    this.postComments.push(newComment);
    
    const postIdx = this.posts.findIndex(p => p.id === data.post_id);
    if (postIdx !== -1) {
      this.posts[postIdx].comments_count += 1;
      this.saveState();
    }
    
    return { data: newComment, error: null, success: true };
  }

  async getStatuses(): Promise<(UserStatusEntity & { author: User })[]> {
    await delay();
    const now = new Date();
    // Filter out expired statuses
    let activeStatuses = this.userStatuses.filter(s => new Date(s.expires_at) > now);
    
    // Sort by created at descending
    activeStatuses.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    return activeStatuses.map(status => {
      const author = this.users.find(u => u.id === status.user_id)!;
      return { ...status, author };
    });
  }

  async createStatus(data: Partial<UserStatusEntity>): Promise<ApiResponse<UserStatusEntity>> {
    await delay();
    const currentUser = await this.getCurrentUser();
    if (!currentUser && !data.user_id) {
        return { data: null, error: 'User not authenticated', success: false };
    }

    const newStatus: UserStatusEntity = {
      id: genId('status'),
      user_id: data.user_id || currentUser!.id,
      type: data.type || 'text',
      content: data.content,
      media_url: data.media_url,
      display_mode: data.display_mode || 'cover',
      expires_at: data.expires_at || new Date(Date.now() + 86400000).toISOString(),
      viewers: [],
      created_at: new Date().toISOString(),
    };
    
    this.userStatuses.push(newStatus);
    this.saveState();
    return { data: newStatus, error: null, success: true };
  }

  async viewStatus(statusId: string, userId: string): Promise<ApiResponse<void>> {
    await delay(50); // fast response
    const statusIdx = this.userStatuses.findIndex(s => s.id === statusId);
    if (statusIdx !== -1) {
      if (!this.userStatuses[statusIdx].viewers.includes(userId)) {
        this.userStatuses[statusIdx].viewers.push(userId);
        this.saveState();
      }
    }
    return { data: undefined, error: null, success: true };
  }

  async deleteStatus(statusId: string): Promise<ApiResponse<void>> {
    await delay();
    const initialLen = this.userStatuses.length;
    this.userStatuses = this.userStatuses.filter(s => s.id !== statusId);
    if (this.userStatuses.length !== initialLen) {
      this.saveState();
    }
    return { data: undefined, error: null, success: true };
  }

}
