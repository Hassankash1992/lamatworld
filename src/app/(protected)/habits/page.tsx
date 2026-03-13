'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useHabits, HabitWithStreak } from '@/hooks/useGoals';
import HabitFormModal from '@/components/habits/HabitFormModal';
import { Repeat, Plus, Check, Flame, Star, Trophy, Search, Edit2, Trash2, CalendarDays, CalendarCheck, ChevronDown } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import '@/styles/components/HabitsPage.css';
import { Habit } from '@/types';

export default function HabitsPage() {
  const { t } = useTranslation();
  const { habits, isLoading, toggleHabitCompletion, refresh, deleteHabit, createHabit, updateHabit } = useHabits();
  const { user } = useAuth();
  
  // Only admins or department heads can manage habits
  const canManageHabits = user?.role === 'admin' || user?.role === 'department_head';

  const [completingId, setCompletingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [habitToEdit, setHabitToEdit] = useState<Habit | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleToggle = async (id: string) => {
    setCompletingId(id);
    await toggleHabitCompletion(id);
    setCompletingId(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه العادة نهائياً؟')) {
      await deleteHabit(id);
    }
  };

  // Generate current week days (Sunday to Saturday)
  const currentWeekDays = useMemo(() => {
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const firstDay = new Date(today);
    firstDay.setDate(today.getDate() - today.getDay()); // Sunday (0) start
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(firstDay);
      d.setDate(firstDay.getDate() + i);
      const isToday = d.getTime() === today.getTime();
      const isPast = d.getTime() < today.getTime();
      const isFuture = d.getTime() > today.getTime();
      
      days.push({
        dateStr: d.toISOString().split('T')[0],
        dayName: d.toLocaleDateString('ar-SA', { weekday: 'narrow' }),
        dateNum: d.getDate(),
        isToday,
        isPast,
        isFuture,
      });
    }
    return days;
  }, []);

  // Generate 4 weeks for the monthly tracker
  const currentMonthWeeks = useMemo(() => {
    const weeks = [];
    const today = new Date();
    const currentWeekNum = Math.ceil(today.getDate() / 7);
    
    for (let i = 1; i <= 4; i++) {
      weeks.push({
        id: i,
        name: `أسبوع ${i}`,
        isCurrent: i === Math.min(currentWeekNum, 4),
        isPast: i < Math.min(currentWeekNum, 4),
        isFuture: i > Math.min(currentWeekNum, 4),
      });
    }
    return weeks;
  }, []);

  // Generate 4 months for the monthly tracker
  const currentYearMonths = useMemo(() => {
    const months = [];
    const today = new Date();
    const currentMonthNum = today.getMonth(); // 0-11
    
    for (let i = 0; i < 4; i++) {
      const targetMonth = currentMonthNum - 3 + i;
      const d = new Date(today.getFullYear(), targetMonth, 1);
      const isCurrent = i === 3;
      const isPast = i < 3;
      months.push({
        name: d.toLocaleDateString('ar-SA', { month: 'short' }),
        isCurrent,
        isPast,
        isFuture: false, // only showing up to current month for simplicity
      });
    }
    return months;
  }, []);

  // Filter by search
  const filteredHabits = useMemo(() => {
    if (!searchQuery.trim()) return habits;
    const q = searchQuery.trim().toLowerCase();
    return habits.filter(h => h.title.toLowerCase().includes(q));
  }, [habits, searchQuery]);

  // Split habits
  const incompleteHabits = useMemo(() => filteredHabits.filter(h => !h.is_completed_today), [filteredHabits]);
  const completedHabits = useMemo(() => filteredHabits.filter(h => h.is_completed_today), [filteredHabits]);
  const [expandedCompletedId, setExpandedCompletedId] = useState<string | null>(null);
  const completedSectionRef = useRef<HTMLDivElement>(null);

  // Click outside to collapse expanded completed habit
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (expandedCompletedId && completedSectionRef.current && !completedSectionRef.current.contains(e.target as Node)) {
        setExpandedCompletedId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [expandedCompletedId]);

  const renderHabitCard = (habit: HabitWithStreak, isCompleted: boolean, isShrunk: boolean = false) => {
    const streakActive = habit.current_streak >= 2;

    if (isShrunk) {
      const isExpanded = expandedCompletedId === habit.id;
      return (
        <div key={habit.id} className="w-full">
          {/* Compact row item */}
          <div
            onClick={() => setExpandedCompletedId(isExpanded ? null : habit.id)}
            className={`cursor-pointer group select-none flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 active:scale-[0.99] ${
              isExpanded 
                ? 'bg-success/10 border border-success/30' 
                : 'bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/10'
            }`}
          >
            {/* Check icon */}
            <div className="w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10B981, #059669)', boxShadow: '0 2px 8px rgba(16,185,129,0.3)' }}>
              <Check size={18} className="text-white" strokeWidth={3} />
            </div>
            {/* Title */}
            <span className={`text-sm font-semibold flex-1 truncate transition-colors ${ isExpanded ? 'text-success' : 'text-white/80 group-hover:text-white' }`}>{habit.title}</span>
            {/* Badges */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className="text-[0.7rem] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1" style={{ background: 'rgba(251,191,36,0.1)', color: '#FBBF24' }}>
                <Star size={9} fill="currentColor" /> +{habit.points_value}
              </span>
              {habit.current_streak > 0 && (
                <span className="text-[0.7rem] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1" style={{ background: 'rgba(239,68,68,0.1)', color: '#F87171' }}>
                  <Flame size={9} /> {habit.current_streak}
                </span>
              )}
            </div>
            {/* Arrow */}
            <ChevronDown size={16} className={`text-white/30 transition-transform duration-200 flex-shrink-0 ${ isExpanded ? 'rotate-180 text-success' : '' }`} />
          </div>
          {/* Expanded detail panel */}
          {isExpanded && (
            <div className="mt-2 animate-fade-in">
              {renderHabitCard(habit, true, false)}
            </div>
          )}
        </div>
      );
    }

    return (
      <div 
        key={habit.id} 
        id={`habit-card-${habit.id}`}
        className={`habit-card animate-fade-in ${
          isCompleted ? 'habit-card-completed' : 'habit-card-incomplete'
        }`}
      >
        {/* Left Side: Toggle Button */}
        <button
          onClick={() => {
            if (isCompleted && expandedCompletedId === habit.id) {
              setExpandedCompletedId(null);
            }
            handleToggle(habit.id);
          }}
          disabled={completingId === habit.id}
          className={`habit-toggle ${
              completingId === habit.id ? 'opacity-50 cursor-wait' : ''
          } ${
            isCompleted ? 'habit-toggle-completed' : 'habit-toggle-incomplete'
          }`}
          aria-label="Toggle Habit Completion"
        >
          <Check size={32} className={`habit-toggle-check ${isCompleted ? 'habit-toggle-check-completed text-current' : 'habit-toggle-check-incomplete'}`} strokeWidth={3} />
        </button>
        
        {/* Center Content: Title & Stats */}
        <div className="habit-details">
          <div className="flex justify-between items-start">
            <h3 className={`habit-title ${
              isCompleted ? 'habit-title-completed' : 'habit-title-incomplete'
            }`}>
              {habit.title}
            </h3>
            
            <div className="flex gap-1">
              {canManageHabits && (
                <>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setHabitToEdit(habit as Habit); setIsFormOpen(true); }}
                    className="p-1.5 text-secondary hover:text-brand bg-black/10 hover:bg-black/20 rounded-lg transition-colors"
                    title="تعديل"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(habit.id); }}
                    className="p-1.5 text-secondary hover:text-error bg-black/10 hover:bg-black/20 rounded-lg transition-colors"
                    title="حذف"
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              )}
            </div>
          </div>
          
          <div className="habit-stats">
            {/* Streak Indicator */}
            <div className={`habit-streak ${
              streakActive ? 'habit-streak-active' : 'habit-streak-inactive'
            }`}>
              <Flame size={16} className={streakActive ? 'animate-pulse' : ''} /> 
              {habit.current_streak} {t('habits.consecutive')}
            </div>
            
            {/* Total Logs Indicator */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-black/20 border border-white/5 rounded-lg text-sm font-semibold text-brand-100">
              <CalendarCheck size={14} className="text-brand-300" />
              {t('habits.totalDays', { days: (habit.total_logs || 0).toString() })}
            </div>

            {/* Points Indicator */}
            <div className="habit-points">
              <Star size={14} fill="currentColor" /> +{habit.points_value} {t('habits.point')}
            </div>
          </div>
        </div>

        {/* Right Side: Tracker */}
        <div className="habit-weekly">
          {habit.frequency === 'monthly' ? (
            // Monthly Tracker Layout
            currentYearMonths.map((month, idx) => {
              const isMonthCompleted = month.isCurrent ? isCompleted : false; 
              const currentIdx = currentYearMonths.findIndex(m => m.isCurrent);
              const monthsAgo = currentIdx - idx;
              let simulatedComplete = false;
              if (month.isPast) {
                  simulatedComplete = isCompleted ? (monthsAgo < habit.current_streak) : (monthsAgo <= habit.current_streak);
              }
              const finalIsCompleted = isMonthCompleted || simulatedComplete;

              return (
                <div key={idx} className="weekly-day" style={{ minWidth: '40px' }}>
                  <span className={`weekly-day-name ${
                    month.isCurrent ? 'weekly-day-name-today' : 'weekly-day-name-other'
                  }`}>
                    {month.name}
                  </span>
                  <div className={`weekly-day-bubble ${
                    finalIsCompleted ? 'weekly-day-completed' : 
                    month.isPast && !finalIsCompleted ? 'weekly-day-missed' :
                    month.isFuture ? 'weekly-day-future' :
                    month.isCurrent ? 'weekly-day-today' : 'weekly-day-other'
                  }`} style={{ width: '2.5rem', borderRadius: '0.4rem' }}>
                    {finalIsCompleted ? <Check size={16} strokeWidth={4} /> : (month.isPast && !finalIsCompleted ? <span className="text-current font-bold">X</span> : (month.isFuture ? <span className="text-current font-bold">-</span> : <span className="text-current font-bold opacity-30">-</span>))}
                  </div>
                </div>
              );
            })
          ) : habit.frequency === 'weekly' ? (
            // Weekly Tracker Layout
            currentMonthWeeks.map((week, idx) => {
              const isWeekCompleted = week.isCurrent ? isCompleted : false; 
              const currentIdx = currentMonthWeeks.findIndex(w => w.isCurrent);
              const weeksAgo = currentIdx - idx;
              let simulatedComplete = false;
              if (week.isPast) {
                  simulatedComplete = isCompleted ? (weeksAgo < habit.current_streak) : (weeksAgo <= habit.current_streak);
              }
              const finalIsCompleted = isWeekCompleted || simulatedComplete;

              return (
                <div key={idx} className="weekly-day" style={{ minWidth: '40px' }}>
                  <span className={`weekly-day-name ${
                    week.isCurrent ? 'weekly-day-name-today' : 'weekly-day-name-other'
                  }`}>
                    {week.name}
                  </span>
                  <div className={`weekly-day-bubble ${
                    finalIsCompleted ? 'weekly-day-completed' : 
                    week.isPast && !finalIsCompleted ? 'weekly-day-missed' : 
                    week.isFuture ? 'weekly-day-future' :
                    week.isCurrent ? 'weekly-day-today' : 'weekly-day-other'
                  }`} style={{ width: '2.5rem', borderRadius: '0.4rem' }}>
                    {finalIsCompleted ? <Check size={16} strokeWidth={4} /> : (week.isPast && !finalIsCompleted ? <span className="text-current font-bold">X</span> : (week.isFuture ? <span className="text-current font-bold">-</span> : <span className="text-current font-bold opacity-30">-</span>))}
                  </div>
                </div>
              );
            })
          ) : (
            // Daily Tracker Layout
            currentWeekDays.map((day, idx) => {
              const isDayCompleted = day.isToday ? isCompleted : false; 
              const todayIdx = currentWeekDays.findIndex(d => d.isToday);
              const daysAgo = todayIdx - idx;
              let simulatedComplete = false;
              if (day.isPast) {
                  simulatedComplete = isCompleted ? (daysAgo < habit.current_streak) : (daysAgo <= habit.current_streak);
              }
              
              const finalIsCompleted = isDayCompleted || simulatedComplete;

              return (
                <div key={idx} className="weekly-day">
                  <span className={`weekly-day-name ${
                    day.isToday ? 'weekly-day-name-today' : 'weekly-day-name-other'
                  }`}>
                    {day.dayName}
                  </span>
                  <div className={`weekly-day-bubble ${
                    finalIsCompleted ? 'weekly-day-completed' : 
                    day.isPast && !finalIsCompleted ? 'weekly-day-missed' :
                    day.isFuture ? 'weekly-day-future' :
                    day.isToday ? 'weekly-day-today' : 'weekly-day-other'
                  }`}>
                    {finalIsCompleted ? <Check size={16} strokeWidth={4} /> : (day.isPast && !finalIsCompleted ? <span className="text-current font-bold">X</span> : (day.isFuture ? <span className="text-current font-bold">-</span> : <span className="text-current font-bold opacity-30">-</span>))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="habits-page-wrapper">
      {/* Background Decoration */}
      <div className="habits-bg-decoration">
        <div className="habits-blur-1"></div>
        <div className="habits-blur-2"></div>
      </div>

      {/* Header */}
      <header className="habits-header">
        <div>
          <h2 className="habits-header-title">
            {t('habits.welcome', { name: user?.full_name?.split(' ')[0] || '' })}
          </h2>
          <p className="habits-header-subtitle">{t('habits.subtitle')}</p>
        </div>
        <div className="habits-header-actions">
          <div className="habits-search-container">
            <Search className="habits-search-icon" size={18} />
            <input 
              className="habits-search-input" 
              placeholder={t('habits.search')} 
              type="text" 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          {canManageHabits && (
            <button 
              onClick={() => {
                setHabitToEdit(null);
                setIsFormOpen(true);
              }}
              className="habits-add-btn"
            >
              <Plus size={20} />
              {t('habits.create')}
            </button>
          )}
        </div>
      </header>

      {/* Dashboard Content */}
      <div className="habits-content">
        {/* Character Mascot Fallback (Using Trophy Icon) */}
        <div className="habits-mascot">
           <div className="habits-mascot-glow"></div>
           <Trophy className="habits-mascot-icon" strokeWidth={1} />
        </div>

        <div className="habits-list-container">
          
          {isLoading ? (
            [1,2,3].map(i => (
              <div key={i} className="habit-skeleton"></div>
            ))
          ) : incompleteHabits.length === 0 && completedHabits.length === 0 ? (
            <div className="habits-empty">
              <div className="habits-empty-icon">
                <Repeat size={40} />
              </div>
              <h3 className="habits-empty-title">{t('habits.emptyTitle')}</h3>
              <p className="habits-empty-desc">{t('habits.emptyDesc')}</p>
              {canManageHabits && (
                <button 
                  className="habits-add-btn" 
                  style={{ marginTop: '1.5rem', padding: '0.75rem 2rem' }}
                  onClick={() => {
                    setHabitToEdit(null);
                    setIsFormOpen(true);
                  }}
                >
                  {t('habits.create')}
                </button>
              )}
            </div>
          ) : (
            incompleteHabits.map(habit => renderHabitCard(habit, false))
          )}
        </div>

        {/* Completed Habits Section */}
        {completedHabits.length > 0 && (
          <div ref={completedSectionRef} className="mt-8 border-t border-white/10 pt-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-success">
              <Check className="text-success" size={20} />
              {t('habits.completedToday')} ({completedHabits.length})
            </h3>
            <div className="flex flex-col gap-2">
              {completedHabits.map(habit => renderHabitCard(habit, true, true))}
            </div>
          </div>
        )}
      </div>

      {isFormOpen && <HabitFormModal habitToEdit={habitToEdit} onClose={() => setIsFormOpen(false)} onSuccess={refresh} onCreateHabit={createHabit} onUpdateHabit={updateHabit} />}
    </div>
  );
}
