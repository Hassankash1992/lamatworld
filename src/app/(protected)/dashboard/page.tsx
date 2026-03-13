'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTranslation } from '@/lib/i18n';
import { useSocialFeed } from '@/hooks/useSocialFeed';
import StoriesBar from '@/components/social/StoriesBar';
import StoryViewer from '@/components/social/StoryViewer';
import CreateStoryModal from '@/components/social/CreateStoryModal';
import CreatePostBox from '@/components/social/CreatePostBox';
import Feed from '@/components/social/Feed';
import { getDataProvider } from '@/lib/data/provider';
import type { DashboardStats, Task } from '@/types';
import {
  CheckSquare,
  Clock,
  AlertTriangle,
  Star,
  FolderKanban,
  Users,
  Target,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import '@/styles/components/Dashboard.css';
import '@/styles/components/SocialFeed.css';

export default function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  // Dashboard stats
  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [recentTasks, setRecentTasks] = React.useState<Task[]>([]);
  const [recentGoals, setRecentGoals] = React.useState<any[]>([]);
  const [isDashLoading, setIsDashLoading] = React.useState(true);

  // Social feed
  const {
    posts,
    statusGroups,
    isLoading: isSocialLoading,
    isPostLoading,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    addComment,
    getPostComments,
    createStatus,
    markStatusViewed,
  } = useSocialFeed();

  // Story viewer state
  const [storyViewerOpen, setStoryViewerOpen] = useState(false);
  const [storyGroupIndex, setStoryGroupIndex] = useState(0);
  const [createStoryOpen, setCreateStoryOpen] = useState(false);

  React.useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const dataProvider = getDataProvider();
      const [dashStats, tasks, goals] = await Promise.all([
        dataProvider.getDashboardStats(user.id, user.role),
        dataProvider.getTasks(),
        dataProvider.getGoals(),
      ]);
      setStats(dashStats);
      setRecentTasks(tasks.slice(0, 4));
      setRecentGoals(goals.slice(0, 3));
      setIsDashLoading(false);
    };
    fetchData();
  }, [user]);

  const handleStoryClick = (groupIndex: number) => {
    setStoryGroupIndex(groupIndex);
    setStoryViewerOpen(true);
  };

  const handleCreateStory = async (data: { type: 'text' | 'image'; content?: string; media_url?: string }) => {
    await createStatus(data);
  };

  if (isDashLoading || !stats) {
    return (
      <div className="dashboard">
        <div className="dashboard__header">
          <div className="skeleton" style={{ width: 200, height: 32 }} />
          <div className="skeleton" style={{ width: 120, height: 16 }} />
        </div>
        <div className="dashboard__grid">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card">
              <div className="skeleton" style={{ width: '100%', height: 100 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    { key: 'totalTasks', value: stats.total_tasks, icon: <CheckSquare size={22} />, color: 'var(--brand-500)', bg: 'var(--brand-100)', href: '/tasks' },
    { key: 'completedTasks', value: stats.completed_tasks, icon: <TrendingUp size={22} />, color: 'var(--status-success)', bg: 'var(--status-success-bg)', href: '/tasks' },
    { key: 'pendingTasks', value: stats.pending_tasks, icon: <Clock size={22} />, color: 'var(--status-warning)', bg: 'var(--status-warning-bg)', href: '/tasks' },
    { key: 'overdueTasks', value: stats.overdue_tasks, icon: <AlertTriangle size={22} />, color: 'var(--status-error)', bg: 'var(--status-error-bg)', href: '/tasks' },
    { key: 'totalPoints', value: stats.total_points, icon: <Star size={22} />, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', href: '/points' },
    { key: 'activeProjects', value: stats.active_projects, icon: <FolderKanban size={22} />, color: 'var(--status-info)', bg: 'var(--status-info-bg)', href: '/projects' },
    { key: 'teamMembers', value: stats.team_members, icon: <Users size={22} />, color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.1)', href: '/departments' },
    { key: 'activeGoals', value: stats.active_goals, icon: <Target size={22} />, color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', href: '/goals' },
  ];

  const getPriorityClass = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'badge-error';
      case 'high': return 'badge-warning';
      case 'medium': return 'badge-info';
      default: return 'badge-success';
    }
  };



  return (
    <div className="social-dashboard">
      {/* Header */}
      <div className="dashboard__header">
        <h1 className="heading-2">{t('dashboard.title')}</h1>
      </div>

      {/* Stories Bar */}
      <div className="social-dashboard__stories">
        <StoriesBar
          groups={statusGroups}
          currentUserId={user?.id}
          onStoryClick={handleStoryClick}
          onAddStory={() => setCreateStoryOpen(true)}
        />
      </div>

      {/* Two-column layout: Feed + Widgets */}
      <div className="social-dashboard__main">
        {/* Feed Column */}
        <div className="social-dashboard__feed-col">
          <CreatePostBox onSubmit={createPost} isLoading={isPostLoading} />
          <Feed
            posts={posts}
            isLoading={isSocialLoading}
            onLike={toggleLike}
            onComment={addComment}
            onUpdate={updatePost}
            onDelete={deletePost}
            getComments={getPostComments}
          />
        </div>

        {/* Widgets Column */}
        <div className="social-dashboard__widgets-col">
          {/* Stats Grid (compact) */}
          <div className="card" style={{ padding: 'var(--space-4)' }}>
            <h3 className="heading-3" style={{ marginBottom: 'var(--space-4)' }}>📊 نظرة عامة</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              {statCards.slice(0, 4).map((card) => (
                <Link
                  href={card.href}
                  key={card.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    padding: 'var(--space-2) var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-hover)',
                    textDecoration: 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-sm)', background: card.bg, color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {card.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>{card.value}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>{t(`dashboard.${card.key}`)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Tasks Widget */}
          <div className="card" style={{ padding: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
              <h3 className="heading-3" style={{ fontSize: 'var(--text-base)' }}>📋 {t('dashboard.recentTasks')}</h3>
              <Link href="/tasks" className="btn btn-ghost btn-sm" style={{ fontSize: '11px' }}>
                {t('common.viewAll')} <ArrowUpRight size={12} />
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {recentTasks.map((task) => (
                <Link
                  href={`/tasks/${task.id}`}
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--space-2)',
                    padding: 'var(--space-2) var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-hover)',
                    textDecoration: 'none',
                    transition: 'background 0.15s ease',
                  }}
                >
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{task.title}</span>
                  <span className={`badge ${getPriorityClass(task.priority)}`} style={{ fontSize: '10px', flexShrink: 0 }}>
                    {t(`tasks.priorities.${task.priority}`)}
                  </span>
                </Link>
              ))}
              {recentTasks.length === 0 && (
                <div style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
                  لا توجد مهام
                </div>
              )}
            </div>
          </div>

          {/* Goals Widget */}
          <div className="card" style={{ padding: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
              <h3 className="heading-3" style={{ fontSize: 'var(--text-base)' }}>
                <Target size={16} style={{ verticalAlign: 'middle', marginLeft: 6 }} />
                الأهداف النشطة
              </h3>
              <Link href="/goals" className="btn btn-ghost btn-sm" style={{ fontSize: '11px' }}>
                {t('common.viewAll')} <ArrowUpRight size={12} />
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {recentGoals.length > 0 ? (
                recentGoals.map((goal: any) => (
                  <Link
                    href={`/goals/${goal.id}`}
                    key={goal.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-3)',
                      padding: 'var(--space-3)',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--surface-hover)',
                      textDecoration: 'none',
                    }}
                  >
                    <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, var(--brand-400), var(--brand-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                      {goal.icon ? <span style={{ fontSize: 14 }}>{goal.icon}</span> : <Target size={14} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{goal.title}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 4 }}>
                        <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--border-default)', overflow: 'hidden' }}>
                          <div style={{ width: `${goal.progress_percentage || goal.progress || 0}%`, height: '100%', background: 'linear-gradient(to left, var(--brand-400), var(--brand-600))', borderRadius: 2 }} />
                        </div>
                        <span style={{ fontSize: '10px', color: 'var(--brand-500)', fontWeight: 600 }}>{goal.progress_percentage || goal.progress || 0}%</span>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>
                  لا توجد أهداف نشطة
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card" style={{ padding: 'var(--space-4)' }}>
            <h3 className="heading-3" style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-3)' }}>⚡ إحصائيات سريعة</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {statCards.slice(4).map((card) => (
                <Link
                  href={card.href}
                  key={card.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-2) var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    textDecoration: 'none',
                    transition: 'background 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <span style={{ color: card.color }}>{card.icon}</span>
                    <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{t(`dashboard.${card.key}`)}</span>
                  </div>
                  <span style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>{card.value}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Story Viewer Overlay */}
      {storyViewerOpen && (
        <StoryViewer
          groups={statusGroups}
          initialGroupIndex={storyGroupIndex}
          onClose={() => setStoryViewerOpen(false)}
          onViewed={markStatusViewed}
        />
      )}

      {/* Create Story Modal */}
      <CreateStoryModal
        isOpen={createStoryOpen}
        onClose={() => setCreateStoryOpen(false)}
        onSubmit={handleCreateStory}
      />
    </div>
  );
}
