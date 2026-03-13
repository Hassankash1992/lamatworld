'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { useGoals } from '@/hooks/useGoals';
import GoalFormModal from '@/components/goals/GoalFormModal';
import {
  Target,
  Plus,
  Lock,
  TrendingUp,
  Trophy,
  Rocket,
  Eye,
  Crown,
  Sparkles,
  Loader2,
  GripVertical,
} from 'lucide-react';

const worldMeta = [
  {
    label: 'عالم 01',
    icon: <Target size={28} />,
    gradient: 'linear-gradient(135deg, #7C3AED 0%, #a87aff 50%, #7C3AED 100%)',
    bgPattern: 'radial-gradient(circle at 70% 30%, rgba(168,122,255,0.4) 0%, transparent 60%), radial-gradient(circle at 30% 80%, rgba(124,58,237,0.3) 0%, transparent 50%)',
  },
  {
    label: 'عالم 02',
    icon: <Rocket size={28} />,
    gradient: 'linear-gradient(135deg, #0984e3 0%, #74b9ff 50%, #0984e3 100%)',
    bgPattern: 'radial-gradient(circle at 20% 40%, rgba(116,185,255,0.4) 0%, transparent 60%), radial-gradient(circle at 80% 70%, rgba(9,132,227,0.3) 0%, transparent 50%)',
  },
  {
    label: 'عالم 03',
    icon: <Eye size={28} />,
    gradient: 'linear-gradient(135deg, #00b894 0%, #55efc4 50%, #00b894 100%)',
    bgPattern: 'radial-gradient(circle at 60% 20%, rgba(85,239,196,0.4) 0%, transparent 60%), radial-gradient(circle at 40% 80%, rgba(0,184,148,0.3) 0%, transparent 50%)',
  },
  {
    label: 'عالم 04',
    icon: <Crown size={28} />,
    gradient: 'linear-gradient(135deg, #fdcb6e 0%, #f39c12 50%, #fdcb6e 100%)',
    bgPattern: 'radial-gradient(circle at 50% 30%, rgba(253,203,110,0.4) 0%, transparent 60%), radial-gradient(circle at 50% 80%, rgba(243,156,18,0.3) 0%, transparent 50%)',
  },
];

export default function GoalsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { goals, isLoading, refresh } = useGoals();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [orderedGoals, setOrderedGoals] = useState<string[]>([]);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  // Use ordered list if user has reordered, else use default
  const sortedGoals = orderedGoals.length > 0
    ? orderedGoals.map(id => goals.find(g => g.id === id)).filter(Boolean) as typeof goals
    : goals;

  // Calculate summary
  const totalProgress = goals.length > 0
    ? Math.round(goals.reduce((sum, g) => sum + g.progress_percentage, 0) / goals.length)
    : 0;
  const completedGoals = goals.filter(g => g.status === 'completed').length;
  const activeGoals = goals.filter(g => g.status === 'in_progress').length;

  // Pad to 4 world slots
  const worldSlots = Array.from({ length: Math.max(4, sortedGoals.length) }, (_, i) => sortedGoals[i] || null);

  // Drag handlers
  const handleDragStart = (idx: number) => {
    setDraggingIdx(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setDragOverIdx(idx);
  };

  const handleDrop = (targetIdx: number) => {
    if (draggingIdx === null || draggingIdx === targetIdx) return;
    
    const currentOrder = orderedGoals.length > 0 
      ? [...orderedGoals] 
      : goals.map(g => g.id);
    
    // Only reorder actual goals, not empty slots
    if (draggingIdx < currentOrder.length && targetIdx < currentOrder.length) {
      const [moved] = currentOrder.splice(draggingIdx, 1);
      currentOrder.splice(targetIdx, 0, moved);
      setOrderedGoals(currentOrder);
    }
    
    setDraggingIdx(null);
    setDragOverIdx(null);
  };

  const handleRefresh = useCallback(() => {
    refresh();
    // Reset order so new goals appear
    setOrderedGoals([]);
  }, [refresh]);

  return (
    <div className="goals-page flex flex-col gap-0">
      {/* Header */}
      <header style={{ padding: '2rem 0', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>
            الأهداف
          </h2>
          <p style={{ color: 'var(--brand-400)', fontSize: '1rem', marginTop: '0.5rem', opacity: 0.8 }}>
            تتبع تقدمك وحقق طموحاتك — اسحب البطاقات لتغيير الترتيب
          </p>
        </div>
        {(user?.role === 'admin' || user?.role === 'department_head') && (
          <button
            onClick={() => setIsFormOpen(true)}
            style={{
              background: 'rgba(124,58,237,0.15)',
              color: 'var(--brand-500)',
              border: '1px solid rgba(124,58,237,0.35)',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.9rem',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--brand-500)'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.15)'; e.currentTarget.style.color = 'var(--brand-500)'; }}
          >
            <Plus size={18} />
            إضافة هدف جديد
          </button>
        )}
      </header>

      {/* Goals Grid */}
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem 0' }}>
          <Loader2 size={32} className="animate-spin" style={{ color: 'var(--brand-500)' }} />
        </div>
      ) : (
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem', padding: '0.5rem 0 2rem' }}>
          {worldSlots.map((goal, idx) => {
            const meta = worldMeta[idx % worldMeta.length];
            const isLocked = !goal || goal.status === 'not_started';
            const isCompleted = goal?.status === 'completed';
            const isDragging = draggingIdx === idx;
            const isDragOver = dragOverIdx === idx && draggingIdx !== idx;

            return (
              <div
                key={goal?.id || `locked-${idx}`}
                draggable={!!goal}
                onDragStart={() => goal && handleDragStart(idx)}
                onDragOver={(e) => goal && handleDragOver(e, idx)}
                onDragLeave={() => setDragOverIdx(null)}
                onDrop={() => handleDrop(idx)}
                onDragEnd={() => { setDraggingIdx(null); setDragOverIdx(null); }}
                style={{
                  background: 'var(--bg-card, var(--surface-card))',
                  border: isDragOver ? '2px dashed var(--brand-400)' : '1px solid var(--border-default)',
                  borderRadius: '1rem',
                  overflow: 'hidden',
                  transition: 'all 0.3s',
                  opacity: isLocked ? 0.5 : isDragging ? 0.4 : 1,
                  filter: isLocked ? 'grayscale(1)' : 'none',
                  cursor: goal ? 'grab' : 'default',
                  transform: isDragging ? 'scale(0.95)' : isDragOver ? 'scale(1.02)' : 'scale(1)',
                  animation: 'fadeInScale 0.3s ease-out',
                }}
                onMouseEnter={e => {
                  if (!isLocked && !isDragging) {
                    e.currentTarget.style.borderColor = 'var(--brand-400)';
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(124,58,237,0.15)';
                  }
                  if (isLocked) {
                    e.currentTarget.style.filter = 'grayscale(0)';
                    e.currentTarget.style.opacity = '1';
                  }
                }}
                onMouseLeave={e => {
                  if (!isDragOver) {
                    e.currentTarget.style.borderColor = 'var(--border-default)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                  if (isLocked) {
                    e.currentTarget.style.filter = 'grayscale(1)';
                    e.currentTarget.style.opacity = '0.5';
                  }
                }}
              >
                {/* Drag handle */}
                {goal && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    padding: '0.35rem 0 0',
                    color: 'var(--text-tertiary)',
                    opacity: 0.4,
                    cursor: 'grab',
                  }}>
                    <GripVertical size={14} />
                  </div>
                )}

                {/* Card Image Area */}
                <div style={{
                  position: 'relative',
                  aspectRatio: '16/9',
                  background: meta.bgPattern + ', ' + meta.gradient,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}>
                  <div style={{ color: 'rgba(255,255,255,0.9)', transform: 'scale(2.5)', opacity: 0.3 }}>
                    {meta.icon}
                  </div>
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, var(--surface-card, #1a1726) 0%, transparent 60%)' }} />

                  <div style={{
                    position: 'absolute', top: '0.75rem', left: '0.75rem',
                    background: 'var(--brand-500)', color: '#fff',
                    padding: '0.25rem 0.75rem', borderRadius: '999px',
                    fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em',
                  }}>
                    {meta.label}
                  </div>

                  {isLocked && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(0,0,0,0.5)',
                    }}>
                      <Lock size={32} color="#fff" style={{ marginBottom: '0.5rem' }} />
                      <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.15em' }}>مغلق</span>
                    </div>
                  )}

                  {isCompleted && (
                    <div style={{
                      position: 'absolute', top: '0.75rem', right: '0.75rem',
                      background: 'var(--status-success)', color: '#fff',
                      padding: '0.25rem 0.75rem', borderRadius: '999px',
                      fontSize: '0.7rem', fontWeight: 700,
                      display: 'flex', alignItems: 'center', gap: '0.25rem',
                    }}>
                      <Sparkles size={12} /> مكتمل
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <h3 style={{
                      fontSize: '1.1rem', fontWeight: 900,
                      color: 'var(--text-primary)', margin: 0, lineHeight: 1.4,
                    }}>
                      {goal?.title || `المستوى ${idx + 1}`}
                    </h3>
                    <p style={{
                      color: 'var(--brand-400)', opacity: 0.6,
                      fontSize: '0.8rem', marginTop: '0.35rem',
                      lineHeight: 1.5,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical' as const,
                      overflow: 'hidden',
                    }}>
                      {goal?.description || 'أكمل الأهداف السابقة لفتح هذا المستوى'}
                    </p>
                  </div>

                  {/* Progress */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', fontWeight: 700 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>التقدم الحالي</span>
                      <span style={{ color: 'var(--brand-500)' }}>{goal?.progress_percentage || 0}%</span>
                    </div>
                    <div style={{
                      width: '100%', height: '0.6rem',
                      background: 'var(--surface-hover, rgba(124,58,237,0.15))',
                      borderRadius: '999px', overflow: 'hidden',
                    }}>
                      <div style={{
                        width: `${goal?.progress_percentage || 0}%`,
                        height: '100%', background: 'var(--brand-500)',
                        borderRadius: '999px', transition: 'width 0.6s ease',
                      }} />
                    </div>
                    {goal && (
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', opacity: 0.6 }}>
                        المكافأة: +{goal.total_points} نقطة
                      </p>
                    )}
                  </div>

                  {goal && !isLocked && (
                    <Link
                      href={`/goals/${goal.id}`}
                      style={{
                        color: 'var(--brand-500)', fontSize: '0.8rem', fontWeight: 600,
                        textDecoration: 'none', display: 'flex', alignItems: 'center',
                        gap: '0.25rem', marginTop: 'auto',
                      }}
                      onClick={e => e.stopPropagation()}
                    >
                      التفاصيل والمراحل ←
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Progress Summary */}
      {!isLoading && goals.length > 0 && (
        <section style={{
          padding: '1.5rem',
          background: 'rgba(124,58,237,0.06)',
          border: '1px solid rgba(124,58,237,0.15)',
          borderRadius: '1rem',
          marginBottom: '2rem',
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: '250px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                    التقدم الإجمالي للأهداف
                  </h4>
                  <p style={{ color: 'var(--brand-400)', opacity: 0.5, fontSize: '0.85rem', marginTop: '0.25rem' }}>
                    {totalProgress >= 50 ? 'أنت على الطريق الصحيح! استمر 🚀' : 'واصل الجهد لتحقيق أهدافك!'}
                  </p>
                </div>
                <span style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--brand-500)' }}>
                  {totalProgress}%
                </span>
              </div>
              <div style={{
                width: '100%', height: '1rem',
                background: 'rgba(124,58,237,0.15)',
                borderRadius: '999px', overflow: 'hidden',
              }}>
                <div style={{
                  width: `${totalProgress}%`, height: '100%',
                  background: 'var(--brand-500)',
                  borderRadius: '999px', transition: 'width 0.8s ease',
                }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                background: 'var(--surface-card)', padding: '1rem',
                borderRadius: '0.75rem', border: '1px solid rgba(124,58,237,0.1)', width: '6rem',
              }}>
                <span style={{ color: 'var(--brand-500)', fontWeight: 900, fontSize: '1.5rem' }}>{completedGoals}</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', fontWeight: 700 }}>هدف منجز</span>
              </div>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                background: 'var(--surface-card)', padding: '1rem',
                borderRadius: '0.75rem', border: '1px solid rgba(124,58,237,0.1)', width: '6rem',
              }}>
                <span style={{ color: 'var(--brand-500)', fontWeight: 900, fontSize: '1.5rem' }}>{String(activeGoals).padStart(2, '0')}</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)', fontWeight: 700 }}>عوالم نشطة</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {isFormOpen && <GoalFormModal onClose={() => setIsFormOpen(false)} onSuccess={handleRefresh} />}
    </div>
  );
}
