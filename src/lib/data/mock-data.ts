// ═══════════════════════════════════════════════════════
// LAMAT's World — Mock Seed Data
// Realistic Arabic data for development & testing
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
} from '@/types';

// ── Users ──

export const mockUsers: User[] = [
  {
    id: 'user-001',
    full_name: 'عبدالله المطيري',
    job_title: 'مدير المجتمع',
    email: 'admin@lamat.sa',
    phone: '+966500000001',
    avatar_url: '',
    role: 'admin',
    status: 'active',
    preferred_language: 'ar',
    theme_preference: 'dark',
    last_login_at: '2026-03-10T05:00:00Z',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2026-03-10T05:00:00Z',
  },
  {
    id: 'user-002',
    full_name: 'نورة الشمري',
    job_title: 'مسؤول قسم التسويق',
    email: 'noura@lamat.sa',
    phone: '+966500000002',
    avatar_url: '',
    role: 'department_head',
    status: 'active',
    preferred_language: 'ar',
    theme_preference: 'dark',
    last_login_at: '2026-03-09T14:30:00Z',
    created_at: '2025-02-15T00:00:00Z',
    updated_at: '2026-03-09T14:30:00Z',
  },
  {
    id: 'user-003',
    full_name: 'فهد القحطاني',
    job_title: 'مسؤول قسم التطوير',
    email: 'fahad@lamat.sa',
    phone: '+966500000003',
    avatar_url: '',
    role: 'department_head',
    status: 'active',
    preferred_language: 'ar',
    theme_preference: 'dark',
    last_login_at: '2026-03-10T03:00:00Z',
    created_at: '2025-02-15T00:00:00Z',
    updated_at: '2026-03-10T03:00:00Z',
  },
  {
    id: 'user-004',
    full_name: 'سارة الدوسري',
    job_title: 'مصممة جرافيك',
    email: 'sara@lamat.sa',
    phone: '+966500000004',
    avatar_url: '',
    role: 'employee',
    status: 'active',
    preferred_language: 'ar',
    theme_preference: 'light',
    last_login_at: '2026-03-09T10:00:00Z',
    created_at: '2025-04-01T00:00:00Z',
    updated_at: '2026-03-09T10:00:00Z',
  },
  {
    id: 'user-005',
    full_name: 'محمد العتيبي',
    job_title: 'مطور ويب',
    email: 'mohammed@lamat.sa',
    phone: '+966500000005',
    avatar_url: '',
    role: 'employee',
    status: 'active',
    preferred_language: 'ar',
    theme_preference: 'dark',
    last_login_at: '2026-03-10T04:00:00Z',
    created_at: '2025-05-01T00:00:00Z',
    updated_at: '2026-03-10T04:00:00Z',
  },
  {
    id: 'user-006',
    full_name: 'ريم الحربي',
    job_title: 'أخصائية تسويق',
    email: 'reem@lamat.sa',
    phone: '+966500000006',
    avatar_url: '',
    role: 'employee',
    status: 'active',
    preferred_language: 'ar',
    theme_preference: 'dark',
    last_login_at: '2026-03-09T09:00:00Z',
    created_at: '2025-06-01T00:00:00Z',
    updated_at: '2026-03-09T09:00:00Z',
  },
];

// ── Departments ──

export const mockDepartments: Department[] = [
  {
    id: 'dept-001',
    name: 'قسم التسويق',
    description: 'إدارة الحملات التسويقية والعلاقات العامة والتواصل الاجتماعي',
    icon: 'Megaphone',
    color: '#7C3AED',
    status: 'active',
    tags: ['تسويق', 'إعلانات', 'سوشال ميديا'],
    members_count: 3,
    created_by: 'user-001',
    created_at: '2025-01-15T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'dept-002',
    name: 'قسم التطوير',
    description: 'تطوير البرمجيات والمنتجات الرقمية والبنية التحتية التقنية',
    icon: 'Code2',
    color: '#3B82F6',
    status: 'active',
    tags: ['تطوير', 'برمجة', 'تقنية'],
    members_count: 2,
    created_by: 'user-001',
    created_at: '2025-01-15T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'dept-003',
    name: 'قسم العمليات',
    description: 'إدارة العمليات اليومية والتخطيط الاستراتيجي',
    icon: 'Settings',
    color: '#10B981',
    status: 'active',
    tags: ['عمليات', 'إدارة', 'تخطيط'],
    members_count: 1,
    created_by: 'user-001',
    created_at: '2025-03-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
];

// ── Department Members ──

export const mockDepartmentMembers: DepartmentMember[] = [
  { id: 'dm-001', user_id: 'user-002', department_id: 'dept-001', assigned_by: 'user-001', created_at: '2025-02-15T00:00:00Z' },
  { id: 'dm-002', user_id: 'user-004', department_id: 'dept-001', assigned_by: 'user-001', created_at: '2025-04-01T00:00:00Z' },
  { id: 'dm-003', user_id: 'user-006', department_id: 'dept-001', assigned_by: 'user-001', created_at: '2025-06-01T00:00:00Z' },
  { id: 'dm-004', user_id: 'user-003', department_id: 'dept-002', assigned_by: 'user-001', created_at: '2025-02-15T00:00:00Z' },
  { id: 'dm-005', user_id: 'user-005', department_id: 'dept-002', assigned_by: 'user-001', created_at: '2025-05-01T00:00:00Z' },
  { id: 'dm-006', user_id: 'user-001', department_id: 'dept-003', assigned_by: 'user-001', created_at: '2025-06-01T00:00:00Z' },
];

// ── Department Heads ──

export const mockDepartmentHeads: DepartmentHead[] = [
  { id: 'dh-001', user_id: 'user-002', department_id: 'dept-001', assigned_by: 'user-001', created_at: '2025-02-15T00:00:00Z' },
  { id: 'dh-002', user_id: 'user-003', department_id: 'dept-002', assigned_by: 'user-001', created_at: '2025-02-15T00:00:00Z' },
];

// ── Tasks ──

export const mockTasks: Task[] = [
  {
    id: 'task-001',
    title: 'تصميم هوية بصرية جديدة للشركة',
    description: 'إعادة تصميم الشعار والهوية البصرية الكاملة بما يشمل الألوان والخطوط والقوالب',
    department_id: 'dept-001',
    project_id: 'proj-001',
    goal_id: 'goal-001',
    goal_stage_id: 'gs-002',
    assigned_to: ['user-004'],
    created_by: 'user-002',
    priority: 'high',
    status: 'in_progress',
    points_value: 50,
    due_date: '2026-03-20T00:00:00Z',
    start_date: '2026-03-01T00:00:00Z',
    approval_required: true,
    is_recurring: false,
    labels: ['تصميم', 'هوية بصرية'],
    created_at: '2026-03-01T00:00:00Z',
    updated_at: '2026-03-08T00:00:00Z',
  },
  {
    id: 'task-002',
    title: 'إعداد خطة محتوى شهر أبريل',
    description: 'تجهيز خطة المحتوى لجميع منصات التواصل الاجتماعي لشهر أبريل',
    department_id: 'dept-001',
    project_id: 'proj-001',
    goal_id: 'goal-001',
    goal_stage_id: 'gs-002',
    assigned_to: ['user-006'],
    created_by: 'user-002',
    priority: 'medium',
    status: 'todo',
    points_value: 30,
    due_date: '2026-03-25T00:00:00Z',
    start_date: '2026-03-10T00:00:00Z',
    approval_required: true,
    is_recurring: false,
    labels: ['محتوى', 'سوشال ميديا'],
    created_at: '2026-03-05T00:00:00Z',
    updated_at: '2026-03-05T00:00:00Z',
  },
  {
    id: 'task-003',
    title: 'تطوير صفحة الهبوط للمنتج الجديد',
    description: 'بناء صفحة هبوط متجاوبة وسريعة للمنتج الجديد مع نموذج تسجيل',
    department_id: 'dept-002',
    project_id: 'proj-002',
    goal_id: 'goal-002',
    goal_stage_id: 'gs-005',
    assigned_to: ['user-005'],
    created_by: 'user-003',
    priority: 'urgent',
    status: 'overdue',
    points_value: 80,
    due_date: '2026-03-05T00:00:00Z',
    start_date: '2026-03-01T00:00:00Z',
    approval_required: true,
    is_recurring: false,
    labels: ['تطوير', 'فرونت إند'],
    created_at: '2026-03-05T00:00:00Z',
    updated_at: '2026-03-09T00:00:00Z',
  },
  {
    id: 'task-004',
    title: 'مراجعة وتحديث سياسة الأمان',
    description: 'مراجعة شاملة لسياسات الأمان والخصوصية وتحديثها وفق المعايير الجديدة',
    department_id: 'dept-002',
    project_id: 'proj-002',
    goal_id: 'goal-002',
    goal_stage_id: 'gs-005',
    assigned_to: ['user-003'],
    created_by: 'user-001',
    priority: 'high',
    status: 'waiting_review',
    points_value: 40,
    due_date: '2026-03-18T00:00:00Z',
    start_date: '2026-03-01T00:00:00Z',
    approval_required: true,
    is_recurring: false,
    labels: ['أمان', 'سياسات'],
    created_at: '2026-03-01T00:00:00Z',
    updated_at: '2026-03-10T00:00:00Z',
  },
  {
    id: 'task-005',
    title: 'تحليل أداء الحملات الإعلانية',
    description: 'تقرير شامل عن أداء الحملات الإعلانية للربع الأول',
    department_id: 'dept-001',
    project_id: 'proj-001',
    goal_id: 'goal-001',
    goal_stage_id: 'gs-001',
    assigned_to: ['user-006'],
    created_by: 'user-002',
    priority: 'low',
    status: 'completed',
    points_value: 25,
    due_date: '2026-03-05T00:00:00Z',
    start_date: '2026-02-25T00:00:00Z',
    completion_date: '2026-03-04T00:00:00Z',
    approval_required: false,
    is_recurring: false,
    labels: ['تحليل', 'تقارير'],
    created_at: '2026-02-25T00:00:00Z',
    updated_at: '2026-03-04T00:00:00Z',
  },
  {
    id: 'task-006',
    title: 'تصوير فيديو ترويجي للحملة',
    description: 'تصوير ومونتاج فيديو ترويجي لإطلاق الحملة الإعلانية الجديدة',
    department_id: 'dept-001',
    project_id: 'proj-001',
    goal_id: 'goal-001',
    goal_stage_id: 'gs-002',
    assigned_to: ['user-004'],
    created_by: 'user-002',
    priority: 'high',
    status: 'todo',
    points_value: 40,
    due_date: '2026-03-22T00:00:00Z',
    start_date: '2026-03-12T00:00:00Z',
    approval_required: true,
    is_recurring: false,
    labels: ['فيديو', 'ترويج'],
    created_at: '2026-03-10T00:00:00Z',
    updated_at: '2026-03-10T00:00:00Z',
  },
  {
    id: 'task-007',
    title: 'بحث السوق وتحليل المنافسين',
    description: 'دراسة شاملة للسوق والمنافسين وتقديم تقرير بالتوصيات',
    department_id: 'dept-001',
    project_id: 'proj-001',
    goal_id: 'goal-001',
    goal_stage_id: 'gs-001',
    assigned_to: ['user-006'],
    created_by: 'user-002',
    priority: 'medium',
    status: 'completed',
    points_value: 35,
    due_date: '2026-02-28T00:00:00Z',
    start_date: '2026-02-15T00:00:00Z',
    completion_date: '2026-02-27T00:00:00Z',
    approval_required: false,
    is_recurring: false,
    labels: ['بحث', 'تحليل'],
    created_at: '2026-02-15T00:00:00Z',
    updated_at: '2026-02-27T00:00:00Z',
  },
  {
    id: 'task-008',
    title: 'كتابة وثيقة متطلبات المنتج الأول',
    description: 'إعداد وثيقة متطلبات تفصيلية للمنتج الرقمي الأول',
    department_id: 'dept-002',
    project_id: 'proj-002',
    goal_id: 'goal-002',
    goal_stage_id: 'gs-004',
    assigned_to: ['user-003'],
    created_by: 'user-001',
    priority: 'high',
    status: 'completed',
    points_value: 50,
    due_date: '2026-02-20T00:00:00Z',
    start_date: '2026-02-01T00:00:00Z',
    completion_date: '2026-02-18T00:00:00Z',
    approval_required: true,
    is_recurring: false,
    labels: ['توثيق', 'متطلبات'],
    created_at: '2026-02-01T00:00:00Z',
    updated_at: '2026-02-18T00:00:00Z',
  },
  {
    id: 'task-009',
    title: 'تصميم واجهة المستخدم للمنتج',
    description: 'تصميم UI/UX كامل للمنتج الرقمي الأول بما يشمل جميع الشاشات',
    department_id: 'dept-002',
    project_id: 'proj-002',
    goal_id: 'goal-002',
    goal_stage_id: 'gs-005',
    assigned_to: ['user-005'],
    created_by: 'user-003',
    priority: 'urgent',
    status: 'in_progress',
    points_value: 60,
    due_date: '2026-03-28T00:00:00Z',
    start_date: '2026-03-05T00:00:00Z',
    approval_required: true,
    is_recurring: false,
    labels: ['تصميم', 'UI/UX'],
    created_at: '2026-03-05T00:00:00Z',
    updated_at: '2026-03-09T00:00:00Z',
  },
  {
    id: 'task-010',
    title: 'إعداد خطة إطلاق المنتجات',
    description: 'تجهيز خطة زمنية مفصلة لإطلاق المنتجات الرقمية الثلاثة',
    department_id: 'dept-002',
    project_id: 'proj-002',
    goal_id: 'goal-002',
    goal_stage_id: 'gs-004',
    assigned_to: ['user-003'],
    created_by: 'user-001',
    priority: 'medium',
    status: 'completed',
    points_value: 30,
    due_date: '2026-02-15T00:00:00Z',
    start_date: '2026-02-01T00:00:00Z',
    completion_date: '2026-02-14T00:00:00Z',
    approval_required: false,
    is_recurring: false,
    labels: ['تخطيط', 'إطلاق'],
    created_at: '2026-02-01T00:00:00Z',
    updated_at: '2026-02-14T00:00:00Z',
  },
];

// ── Task Comments ──

export const mockTaskComments: TaskComment[] = [
  { id: 'tc-001', task_id: 'task-001', user_id: 'user-002', content: 'يرجى الالتزام بالألوان المعتمدة في دليل الهوية', created_at: '2026-03-02T10:00:00Z' },
  { id: 'tc-002', task_id: 'task-001', user_id: 'user-004', content: 'تم إرسال أول مسودة للمراجعة', created_at: '2026-03-05T14:00:00Z' },
  { id: 'tc-003', task_id: 'task-003', user_id: 'user-003', content: 'أضف قسم الأسعار في الصفحة', created_at: '2026-03-07T09:00:00Z' },
];

// ── Task Checklists ──

export const mockTaskChecklists: TaskChecklist[] = [
  { id: 'cl-001', task_id: 'task-001', title: 'تصميم الشعار الأساسي', is_completed: true, order_num: 1, created_at: '2026-03-01T00:00:00Z' },
  { id: 'cl-002', task_id: 'task-001', title: 'اختيار لوحة الألوان', is_completed: true, order_num: 2, created_at: '2026-03-01T00:00:00Z' },
  { id: 'cl-003', task_id: 'task-001', title: 'تصميم القوالب الرسمية', is_completed: false, order_num: 3, created_at: '2026-03-01T00:00:00Z' },
  { id: 'cl-004', task_id: 'task-003', title: 'تصميم الواجهة', is_completed: true, order_num: 1, created_at: '2026-03-05T00:00:00Z' },
  { id: 'cl-005', task_id: 'task-003', title: 'برمجة الفرونت إند', is_completed: false, order_num: 2, created_at: '2026-03-05T00:00:00Z' },
  { id: 'cl-006', task_id: 'task-003', title: 'ربط نموذج التسجيل', is_completed: false, order_num: 3, created_at: '2026-03-05T00:00:00Z' },
];

// ── Projects ──

export const mockProjects: Project[] = [
  {
    id: 'proj-001',
    name: 'إعادة إطلاق الهوية البصرية',
    description: 'مشروع شامل لإعادة تصميم وإطلاق الهوية البصرية الجديدة للشركة',
    department_id: 'dept-001',
    owner_id: 'user-002',
    status: 'active',
    priority: 'high',
    start_date: '2026-02-01T00:00:00Z',
    due_date: '2026-04-30T00:00:00Z',
    progress_percentage: 35,
    color: '#7C3AED',
    tags: ['هوية', 'تسويق', 'تصميم'],
    created_by: 'user-001',
    created_at: '2026-02-01T00:00:00Z',
    updated_at: '2026-03-08T00:00:00Z',
  },
  {
    id: 'proj-002',
    name: 'تطوير المنصة الرقمية V2',
    description: 'تطوير النسخة الثانية من المنصة الرقمية بتقنيات حديثة',
    department_id: 'dept-002',
    owner_id: 'user-003',
    status: 'active',
    priority: 'urgent',
    start_date: '2026-01-15T00:00:00Z',
    due_date: '2026-06-30T00:00:00Z',
    progress_percentage: 20,
    color: '#3B82F6',
    tags: ['تطوير', 'منصة', 'برمجة'],
    created_by: 'user-001',
    created_at: '2026-01-15T00:00:00Z',
    updated_at: '2026-03-09T00:00:00Z',
  },
];

// ── Project Members ──

export const mockProjectMembers: ProjectMember[] = [
  { id: 'pm-001', project_id: 'proj-001', user_id: 'user-002', created_at: '2026-02-01T00:00:00Z' },
  { id: 'pm-002', project_id: 'proj-001', user_id: 'user-004', created_at: '2026-02-05T00:00:00Z' },
  { id: 'pm-003', project_id: 'proj-001', user_id: 'user-005', created_at: '2026-02-10T00:00:00Z' },
  { id: 'pm-004', project_id: 'proj-002', user_id: 'user-003', created_at: '2026-01-15T00:00:00Z' },
  { id: 'pm-005', project_id: 'proj-002', user_id: 'user-005', created_at: '2026-01-20T00:00:00Z' },
];

// ── Goals ──

export const mockGoals: Goal[] = [
  {
    id: 'goal-001',
    title: 'رفع الوعي بالعلامة التجارية بنسبة 40%',
    description: 'تحقيق زيادة 40% في الوعي بالعلامة التجارية عبر جميع القنوات',
    department_id: 'dept-001',
    owner_id: 'user-002',
    status: 'in_progress',
    progress_percentage: 45,
    start_date: '2026-01-01T00:00:00Z',
    end_date: '2026-06-30T00:00:00Z',
    total_points: 200,
    created_by: 'user-001',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-03-08T00:00:00Z',
  },
  {
    id: 'goal-002',
    title: 'إطلاق 3 منتجات رقمية جديدة',
    description: 'تطوير وإطلاق 3 منتجات رقمية خلال النصف الأول من العام',
    department_id: 'dept-002',
    owner_id: 'user-003',
    status: 'in_progress',
    progress_percentage: 20,
    start_date: '2026-01-01T00:00:00Z',
    end_date: '2026-06-30T00:00:00Z',
    total_points: 300,
    created_by: 'user-001',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-03-05T00:00:00Z',
  },
];

// ── Goal Stages ──

export const mockGoalStages: GoalStage[] = [
  { id: 'gs-001', goal_id: 'goal-001', title: 'تحليل الوضع الحالي', order_num: 1, status: 'completed', unlock_after_previous: false, points_reward: 50, badge_label: 'محلل', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-02-01T00:00:00Z' },
  { id: 'gs-002', goal_id: 'goal-001', title: 'إطلاق الحملة الأولى', order_num: 2, status: 'active', unlock_after_previous: true, points_reward: 75, badge_label: 'مطلق', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-03-01T00:00:00Z' },
  { id: 'gs-003', goal_id: 'goal-001', title: 'قياس النتائج والتحسين', order_num: 3, status: 'locked', unlock_after_previous: true, points_reward: 75, badge_label: 'خبير', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
  { id: 'gs-004', goal_id: 'goal-002', title: 'تحديد المنتجات وتخطيطها', order_num: 1, status: 'completed', unlock_after_previous: false, points_reward: 50, created_at: '2026-01-01T00:00:00Z', updated_at: '2026-02-15T00:00:00Z' },
  { id: 'gs-005', goal_id: 'goal-002', title: 'تطوير المنتج الأول', order_num: 2, status: 'active', unlock_after_previous: true, points_reward: 100, created_at: '2026-01-01T00:00:00Z', updated_at: '2026-03-01T00:00:00Z' },
];

// ── Points ──

export const mockPointsEntries: PointsEntry[] = [
  { id: 'pt-001', user_id: 'user-004', amount: 25, reason: 'إكمال تحليل أداء الحملات', source_type: 'task', source_id: 'task-005', awarded_by: 'user-002', created_at: '2026-03-04T00:00:00Z' },
  { id: 'pt-002', user_id: 'user-005', amount: 50, reason: 'إكمال مرحلة التخطيط', source_type: 'goal_stage', source_id: 'gs-004', awarded_by: 'user-001', created_at: '2026-02-15T00:00:00Z' },
  { id: 'pt-003', user_id: 'user-006', amount: 25, reason: 'إكمال تقرير الحملات', source_type: 'task', source_id: 'task-005', awarded_by: 'user-002', created_at: '2026-03-04T00:00:00Z' },
  { id: 'pt-004', user_id: 'user-005', amount: 10, reason: 'مكافأة الالتزام', source_type: 'bonus', awarded_by: 'user-001', created_at: '2026-03-01T00:00:00Z' },
];

// ── Habits ──

export const mockHabits: Habit[] = [
  { id: 'habit-001', title: 'إضافة 10 خدمات للمنصة', description: 'التأكد من توفير خدمات ومقدمي خدمات جدد في مجتمع لمات', frequency: 'weekly', department_id: undefined, user_id: undefined, is_template: true, points_value: 20, created_by: 'user-001', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
  { id: 'habit-002', title: 'متابعة أداء منصة لمات', description: 'تفقد تحليلات المنصة والتأكد من عدم وجود أخطاء للمستخدمين', frequency: 'daily', department_id: 'dept-002', user_id: undefined, is_template: false, points_value: 10, created_by: 'user-003', created_at: '2026-01-15T00:00:00Z', updated_at: '2026-01-15T00:00:00Z' },
  { id: 'habit-003', title: 'نشر 5 بوستات تسويقية', description: 'مشاركة محتوى تسويقي تفاعلي لزيادة وعي المجتمع بـ "لمات"', frequency: 'weekly', department_id: undefined, user_id: undefined, is_template: true, points_value: 15, created_by: 'user-001', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
];

// ── Habit Logs ──

export const mockHabitLogs: HabitLog[] = [
  { id: 'hl-001', habit_id: 'habit-001', user_id: 'user-005', completed_at: '2026-03-09T08:00:00Z', streak_count: 12 },
  { id: 'hl-002', habit_id: 'habit-002', user_id: 'user-005', completed_at: '2026-03-09T12:00:00Z', streak_count: 5 },
  { id: 'hl-003', habit_id: 'habit-001', user_id: 'user-004', completed_at: '2026-03-09T09:00:00Z', streak_count: 8 },
];

// ── Notifications ──

export const mockNotifications: Notification[] = [
  { id: 'notif-001', user_id: 'user-001', title: 'مهمة جديدة بانتظار الموافقة', message: 'فهد القحطاني أكمل مراجعة سياسة الأمان وينتظر موافقتك', type: 'task', action_url: '/tasks/task-004', is_read: false, created_at: '2026-03-10T03:00:00Z' },
  { id: 'notif-002', user_id: 'user-001', title: 'تقدم في الهدف', message: 'هدف رفع الوعي بالعلامة التجارية وصل إلى 45%', type: 'goal', action_url: '/goals/goal-001', is_read: false, created_at: '2026-03-09T14:00:00Z' },
  { id: 'notif-003', user_id: 'user-004', title: 'تعليق جديد على مهمتك', message: 'نورة الشمري علّقت على مهمة تصميم الهوية البصرية', type: 'task', action_url: '/tasks/task-001', is_read: false, created_at: '2026-03-09T10:00:00Z' },
  { id: 'notif-004', user_id: 'user-005', title: 'نقاط جديدة!', message: 'حصلت على 10 نقاط مكافأة الالتزام', type: 'points', action_url: '/points', is_read: true, created_at: '2026-03-01T00:00:00Z' },
  { id: 'notif-005', user_id: 'user-001', title: 'مهمة متأخرة', message: 'مهمة تطوير صفحة الهبوط تجاوزت الموعد المحدد', type: 'task', action_url: '/tasks/task-003', is_read: true, created_at: '2026-03-08T00:00:00Z' },
];

// ── Activity Logs ──

export const mockActivityLogs: ActivityLog[] = [
  { id: 'log-001', actor_id: 'user-004', action: 'updated_task_status', target_type: 'task', target_id: 'task-001', metadata: { from: 'todo', to: 'in_progress' }, created_at: '2026-03-08T00:00:00Z' },
  { id: 'log-002', actor_id: 'user-003', action: 'completed_task', target_type: 'task', target_id: 'task-004', metadata: { points: 40 }, created_at: '2026-03-10T03:00:00Z' },
  { id: 'log-003', actor_id: 'user-002', action: 'created_task', target_type: 'task', target_id: 'task-002', metadata: {}, created_at: '2026-03-05T00:00:00Z' },
  { id: 'log-004', actor_id: 'user-001', action: 'awarded_points', target_type: 'user', target_id: 'user-005', metadata: { amount: 10, reason: 'مكافأة الالتزام' }, created_at: '2026-03-01T00:00:00Z' },
];

// ── Mock passwords (for auth only) ──

export const mockPasswords: Record<string, string> = {
  'admin@lamat.sa': 'admin123',
  'noura@lamat.sa': 'head123',
  'fahad@lamat.sa': 'head123',
  'sara@lamat.sa': 'emp123',
  'mohammed@lamat.sa': 'emp123',
  'reem@lamat.sa': 'emp123',
};
