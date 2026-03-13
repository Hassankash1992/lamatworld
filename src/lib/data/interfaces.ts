// ═══════════════════════════════════════════════════════
// LAMAT's World — Data Layer Interfaces
// Abstract contracts for auth & data operations.
// Today: MockProvider  |  Tomorrow: SupabaseProvider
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

// ── Auth Provider ──

export interface IAuthProvider {
  login(credentials: LoginCredentials): Promise<ApiResponse<AuthSession>>;
  logout(): Promise<ApiResponse<null>>;
  getSession(): Promise<AuthSession | null>;
  getCurrentUser(): Promise<User | null>;
}

// ── Data Provider ──

export interface IDataProvider {
  // Users
  getUsers(): Promise<User[]>;
  getUserById(id: string): Promise<User | null>;
  updateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>>;
  deleteUser(id: string): Promise<ApiResponse<null>>;
  uploadAvatar(userId: string, file: File): Promise<ApiResponse<string>>;

  // Departments
  getDepartments(): Promise<Department[]>;
  getDepartmentById(id: string): Promise<Department | null>;
  createDepartment(data: Partial<Department>): Promise<ApiResponse<Department>>;
  updateDepartment(id: string, data: Partial<Department>): Promise<ApiResponse<Department>>;
  deleteDepartment(id: string): Promise<ApiResponse<null>>;
  getDepartmentMembers(departmentId: string): Promise<(DepartmentMember & { user: User })[]>;
  getAllDepartmentMembers(): Promise<DepartmentMember[]>;
  setDepartmentMember(userId: string, departmentId: string): Promise<ApiResponse<null>>;
  getDepartmentHeads(departmentId: string): Promise<(DepartmentHead & { user: User })[]>;

  // Tasks
  getTasks(filters?: TaskFilters): Promise<Task[]>;
  getTaskById(id: string): Promise<Task | null>;
  createTask(data: Partial<Task>): Promise<ApiResponse<Task>>;
  updateTask(id: string, data: Partial<Task>): Promise<ApiResponse<Task>>;
  deleteTask(id: string): Promise<ApiResponse<null>>;
  
  // Task Attachments
  uploadTaskAttachment(taskId: string, userId: string, file: File): Promise<ApiResponse<TaskAttachment>>;
  deleteTaskAttachment(attachmentId: string): Promise<ApiResponse<null>>;
  getTaskAttachments(taskId: string): Promise<TaskAttachment[]>;
  
  // Task Comments
  getTaskComments(taskId: string): Promise<(TaskComment & { user: User })[]>;
  addTaskComment(taskId: string, content: string, userId: string): Promise<ApiResponse<TaskComment>>;
  deleteTaskComment(commentId: string): Promise<ApiResponse<null>>;

  // Task Checklists
  getTaskChecklists(taskId: string): Promise<TaskChecklist[]>;
  addTaskChecklist(taskId: string, title: string): Promise<ApiResponse<TaskChecklist>>;
  updateTaskChecklist(checklistId: string, is_completed: boolean): Promise<ApiResponse<TaskChecklist>>;
  deleteTaskChecklist(checklistId: string): Promise<ApiResponse<null>>;
  
  // Task Columns
  getTaskColumns(): Promise<TaskColumn[]>;
  createTaskColumn(data: Partial<TaskColumn>): Promise<ApiResponse<TaskColumn>>;
  updateTaskColumn(id: string, data: Partial<TaskColumn>): Promise<ApiResponse<TaskColumn>>;
  deleteTaskColumn(id: string): Promise<ApiResponse<null>>;
  reorderTaskColumns(columnIds: string[]): Promise<ApiResponse<null>>;

  // Projects
  getProjects(filters?: ProjectFilters): Promise<Project[]>;
  getProjectById(id: string): Promise<Project | null>;
  createProject(data: Partial<Project>): Promise<ApiResponse<Project>>;
  updateProject(id: string, data: Partial<Project>): Promise<ApiResponse<Project>>;
  deleteProject(id: string): Promise<ApiResponse<null>>;
  getProjectMembers(projectId: string): Promise<(ProjectMember & { user: User })[]>;
  addProjectMember(projectId: string, userId: string): Promise<ApiResponse<ProjectMember>>;
  removeProjectMember(projectId: string, userId: string): Promise<ApiResponse<null>>;

  // Goals
  getGoals(filters?: GoalFilters): Promise<Goal[]>;
  getGoalById(id: string): Promise<Goal | null>;
  createGoal(data: Partial<Goal>): Promise<ApiResponse<Goal>>;
  updateGoal(id: string, data: Partial<Goal>): Promise<ApiResponse<Goal>>;
  deleteGoal(id: string): Promise<ApiResponse<null>>;
  getGoalStages(goalId: string): Promise<GoalStage[]>;
  createGoalStage(data: Partial<GoalStage>): Promise<ApiResponse<GoalStage>>;
  updateGoalStage(id: string, data: Partial<GoalStage>): Promise<ApiResponse<GoalStage>>;
  deleteGoalStage(id: string): Promise<ApiResponse<null>>;

  // Points
  getPointsLedger(userId: string): Promise<PointsEntry[]>;
  getUserTotalPoints(userId: string): Promise<number>;
  addPoints(entry: Partial<PointsEntry>): Promise<ApiResponse<PointsEntry>>;
  getLeaderboard(limit?: number): Promise<{ id: string; name: string; avatar: string; points: number; rank: number }[]>;

  // Habits
  getHabits(filters?: HabitFilters): Promise<Habit[]>;
  getHabitById(id: string): Promise<Habit | null>;
  createHabit(data: Partial<Habit>): Promise<ApiResponse<Habit>>;
  updateHabit(id: string, data: Partial<Habit>): Promise<ApiResponse<Habit>>;
  deleteHabit(id: string): Promise<ApiResponse<null>>;
  getHabitLogs(habitId: string, userId: string): Promise<HabitLog[]>;
  logHabit(habitId: string, userId: string): Promise<ApiResponse<HabitLog>>;

  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;
  getUnreadCount(userId: string): Promise<number>;
  markAsRead(notificationId: string): Promise<ApiResponse<null>>;
  markAllAsRead(userId: string): Promise<ApiResponse<null>>;

  // Activity Logs
  getActivityLogs(filters?: ActivityLogFilters): Promise<(ActivityLog & { actor: User })[]>;

  // Store & Rewards
  getStoreRewards(filters?: RewardFilters): Promise<Reward[]>;
  getRewardById(id: string): Promise<Reward | null>;
  createReward(data: Partial<Reward>): Promise<ApiResponse<Reward>>;
  updateReward(id: string, data: Partial<Reward>): Promise<ApiResponse<Reward>>;
  deleteReward(id: string): Promise<ApiResponse<null>>;
  redeemReward(rewardId: string, userId: string): Promise<ApiResponse<RewardRedemption>>;
  getRewardRedemptions(filters?: RedemptionFilters): Promise<(RewardRedemption & { user: User; reward: Reward })[]>;

  // Settings & Security
  updatePassword(userId: string, currentPass: string, newPass: string): Promise<ApiResponse<null>>;
  logoutAllDevices(userId: string): Promise<ApiResponse<null>>;
  updateNotificationSettings(userId: string, settings: any): Promise<ApiResponse<any>>;

  // Dashboard
  getDashboardStats(userId: string, role: string): Promise<DashboardStats>;

  // Chat
  getConversations(filters?: ChatFilters): Promise<ChatConversation[]>;
  getMessages(conversationId: string): Promise<ChatMessage[]>;
  sendMessage(message: Partial<ChatMessage>): Promise<ApiResponse<ChatMessage>>;
  deleteMessage(messageId: string): Promise<ApiResponse<null>>;
  createGroupConversation(data: Partial<ChatConversation>): Promise<ApiResponse<ChatConversation>>;
  updateGroupConversation(id: string, data: Partial<ChatConversation>): Promise<ApiResponse<ChatConversation>>;
  deleteGroupConversation(id: string): Promise<ApiResponse<null>>;

  // Social Network (Posts & Statuses)
  getPosts(filters?: PostFilters): Promise<(Post & { author: User; is_liked?: boolean })[]>;
  createPost(data: Partial<Post>): Promise<ApiResponse<Post>>;
  updatePost(postId: string, data: Partial<Post>): Promise<ApiResponse<Post>>;
  deletePost(postId: string): Promise<ApiResponse<null>>;
  likePost(postId: string, userId: string): Promise<ApiResponse<void>>;
  unlikePost(postId: string, userId: string): Promise<ApiResponse<void>>;
  getPostComments(postId: string): Promise<(PostComment & { author: User })[]>;
  createPostComment(data: Partial<PostComment>): Promise<ApiResponse<PostComment>>;
  
  getStatuses(): Promise<(UserStatusEntity & { author: User })[]>;
  createStatus(data: Partial<UserStatusEntity>): Promise<ApiResponse<UserStatusEntity>>;
  viewStatus(statusId: string, userId: string): Promise<ApiResponse<void>>;
  deleteStatus(statusId: string): Promise<ApiResponse<void>>;

  // Analytics & Reports
  getDepartmentStats(): Promise<{ name: string; completedTasks: number; totalTasks: number; efficiency: number }[]>;
  getTopPerformers(limit?: number): Promise<{ id: string; name: string; role: string; points: number; avatar: string }[]>;
  getUserAnalytics(userId: string): Promise<any>;

  // Approvals
  getApprovals(filters?: ApprovalFilters): Promise<(Approval & { requester: User; approver?: User })[]>;
  createApproval(data: Partial<Approval>): Promise<ApiResponse<Approval>>;
  updateApproval(id: string, data: Partial<Approval>): Promise<ApiResponse<Approval>>;
  deleteApproval(id: string): Promise<ApiResponse<null>>;
}

// ── Filter Types ──

export interface TaskFilters {
  department_id?: string;
  assigned_to?: string;
  status?: string;
  priority?: string;
  project_id?: string;
}

export interface ProjectFilters {
  department_id?: string;
  status?: string;
  owner_id?: string;
}

export interface ChatFilters {
  user_id?: string;
}

export interface GoalFilters {
  department_id?: string;
  owner_id?: string;
  status?: string;
}

export interface HabitFilters {
  department_id?: string;
  user_id?: string;
  frequency?: string;
}

export interface ActivityLogFilters {
  actor_id?: string;
  target_type?: string;
  limit?: number;
}

export interface RewardFilters {
  status?: string;
  min_points?: number;
  max_points?: number;
}

export interface RedemptionFilters {
  user_id?: string;
  status?: string;
}

export interface ApprovalFilters {
  requester_id?: string;
  approver_id?: string;
  target_type?: string;
  status?: string;
}

export interface PostFilters {
  author_id?: string;
  limit?: number;
}
