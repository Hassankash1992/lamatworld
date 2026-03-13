// ═══════════════════════════════════════════════════════
// LAMAT's World — TypeScript Type Definitions
// ═══════════════════════════════════════════════════════

// ── Enums ──

export type UserRole = 'admin' | 'department_head' | 'employee';
export type UserStatus = 'active' | 'inactive' | 'suspended';
export type DepartmentStatus = 'active' | 'inactive' | 'archived';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = string; // Changed to string to allow custom dynamic statuses

export interface TaskColumn {
  id: string; // The status ID (e.g. 'todo', 'in_progress', or custom)
  label: string; // The display name
  color: string;
  order: number;
}
export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'archived';
export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'cancelled';
export type StageStatus = 'locked' | 'active' | 'completed';
export type HabitFrequency = 'daily' | 'weekly' | 'monthly';
export type PointSourceType = 'task' | 'habit' | 'manual' | 'goal_stage' | 'bonus';
export type NotificationType = 'task' | 'project' | 'goal' | 'points' | 'system' | 'department';
export type RewardStatus = 'active' | 'inactive' | 'out_of_stock';
export type RedemptionStatus = 'pending' | 'approved' | 'rejected' | 'fulfilled';
export type ConversationType = 'direct' | 'group';

// ── Entities ──

export interface User {
  id: string;
  full_name: string;
  job_title: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  status: UserStatus;
  preferred_language: 'ar' | 'en';
  theme_preference: 'light' | 'dark';
  last_login_at?: string;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  status: DepartmentStatus;
  tags?: string[];
  members_count?: number;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface DepartmentMember {
  id: string;
  user_id: string;
  department_id: string;
  assigned_by?: string;
  created_at: string;
}

export interface DepartmentHead {
  id: string;
  user_id: string;
  department_id: string;
  assigned_by?: string;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  department_id: string;
  project_id?: string;
  goal_id?: string;
  goal_stage_id?: string;
  assigned_to: string[];
  created_by: string;
  reviewed_by?: string;
  priority: TaskPriority;
  status: TaskStatus;
  points_value: number;
  due_date?: string;
  start_date?: string;
  estimated_time?: number;
  completion_date?: string;
  approval_required: boolean;
  is_recurring: boolean;
  recurrence_rule?: Record<string, unknown>;
  internal_notes?: string;
  labels?: string[];
  created_at: string;
  updated_at: string;
}

export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

export interface TaskAttachment {
  id: string;
  task_id: string;
  user_id: string;
  file_name: string;
  file_url: string;
  file_size: number;
  file_type: string;
  created_at: string;
}

export interface TaskChecklist {
  id: string;
  task_id: string;
  title: string;
  is_completed: boolean;
  order_num: number;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  department_id: string;
  owner_id: string;
  status: ProjectStatus;
  priority: TaskPriority;
  start_date?: string;
  due_date?: string;
  progress_percentage: number;
  color?: string;
  tags?: string[];
  notes?: string;
  created_by: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  created_at: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  department_id: string;
  owner_id: string;
  status: GoalStatus;
  progress_percentage: number;
  start_date?: string;
  end_date?: string;
  project_id?: string;
  final_level_name?: string;
  total_points: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface GoalStage {
  id: string;
  goal_id: string;
  title: string;
  description?: string;
  order_num: number;
  status: StageStatus;
  unlock_after_previous: boolean;
  points_reward: number;
  badge_label?: string;
  created_at: string;
  updated_at: string;
}

export interface PointsEntry {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  source_type: PointSourceType;
  source_id?: string;
  awarded_by?: string;
  created_at: string;
}

export interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency: HabitFrequency;
  department_id?: string;
  user_id?: string;
  is_template: boolean;
  points_value: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  completed_at: string;
  streak_count: number;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  action_url?: string;
  is_read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  actor_id: string;
  action: string;
  target_type: string;
  target_id: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  points_cost: number;
  icon?: string;
  image_url?: string;
  stock?: number; // if undefined, infinite
  status: RewardStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface RewardRedemption {
  id: string;
  reward_id: string;
  user_id: string;
  status: RedemptionStatus;
  points_spent: number;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Approval {
  id: string;
  requester_id: string;
  approver_id?: string;
  target_type: 'task_completion' | 'reward_redemption' | 'points_adjustment';
  target_id: string;
  status: 'pending' | 'approved' | 'rejected';
  requester_comment?: string;
  approver_comment?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// ── Social Media (Posts & Statuses) ──
export type StatusType = 'text' | 'image' | 'video';

export interface UserStatusEntity {
  id: string;
  user_id: string;
  type: StatusType;
  content?: string; // Text content if type is text, or caption for media
  media_url?: string;
  expires_at: string; // Typically 24 hours after creation
  viewers: string[]; // List of user IDs who have seen it
  display_mode?: 'cover' | 'contain';
  created_at: string;
}

export type PostStatus = 'published' | 'draft';

export interface Post {
  id: string;
  author_id: string;
  title?: string;
  content: string;
  attachments?: string[]; // Array of media URLs
  likes_count: number;
  comments_count: number;
  status: PostStatus;
  locked_by_admin?: boolean;
  created_at: string;
  updated_at: string;
}

export interface PostComment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
}

export interface PostLike {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}


export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  attachment_url?: string;
  attachment_name?: string;
  attachment_type?: string;
  created_at: string;
  is_read: boolean;
  reply_to_id?: string;
  is_deleted?: boolean;
}

export interface ChatConversation {
  id: string;
  type: ConversationType;
  title?: string;
  avatar_url?: string;
  participants: string[]; // user IDs
  created_by?: string;
  created_at: string;
  last_message?: ChatMessage;
}

// ── Auth Types ──

export interface AuthSession {
  user: User;
  token: string;
  expires_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// ── API Response Types ──

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ── Dashboard Stats ──

export interface DashboardStats {
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  overdue_tasks: number;
  total_points: number;
  active_projects: number;
  team_members: number;
  active_goals: number;
}
