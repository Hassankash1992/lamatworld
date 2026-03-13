'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { Task } from '@/types';
import { 
  Calendar as CalendarIcon, ChevronRight, ChevronLeft, 
  Plus, CheckCircle2, Clock, CalendarClock 
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function CalendarPage() {
  const { t, isRTL } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const dp = getDataProvider();
        // Admins might want to see all tasks, but let's stick to the user's tasks + maybe team tasks for now.
        // For simplicity and to guarantee we see data, we'll fetch all tasks in mock but filter generally
        const allTasks = await dp.getTasks();
        const relevantTasks = user.role === 'admin' ? allTasks : allTasks.filter(t => (t as any).assignee_id === user.id);
        
        // Filter tasks that actually have a due_date
        setTasks(relevantTasks.filter(t => t.due_date));
      } catch(err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTasks();
  }, [user]);

  // Calendar Logic
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const daysInPrevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  // Adjust for week starting on Sunday (0) vs Monday (1)
  const startingEmptyCells = firstDayOfMonth; 
  
  const totalCells = Math.ceil((startingEmptyCells + daysInMonth) / 7) * 7;
  const endingEmptyCells = Math.max(0, totalCells - (startingEmptyCells + daysInMonth));
  
  const monthNamesAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const weekDaysAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const weekDaysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const today = new Date();

  // Helper to color tasks by priority with a Google-Calendar-like pill look
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-error-50 text-error-700 border-error-200 hover:bg-error-100 dark:bg-error-500/10 dark:text-error-400 dark:border-error-500/20';
      case 'medium': return 'bg-warning-50 text-warning-700 border-warning-200 hover:bg-warning-100 dark:bg-warning-500/10 dark:text-warning-400 dark:border-warning-500/20';
      case 'low': return 'bg-info-50 text-info-700 border-info-200 hover:bg-info-100 dark:bg-info-500/10 dark:text-info-400 dark:border-info-500/20';
      default: return 'bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100 dark:bg-brand-500/20 dark:text-brand-300 dark:border-brand-500/30';
    }
  };

  const statusIcons = {
    todo: <Clock size={12} strokeWidth={3} />,
    in_progress: <CalendarClock size={12} strokeWidth={3} />,
    waiting_review: <Clock size={12} strokeWidth={3} className="text-warning-500" />,
    approved: <CheckCircle2 size={12} strokeWidth={3} className="text-success-500" />,
    completed: <CheckCircle2 size={12} strokeWidth={3} className="text-success-500" />
  };

  return (
    <div className="calendar-page w-full flex flex-col gap-6 animate-fade-in pb-10">
      
      {/* Header */}
      <div className="page-header flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-l from-brand-600/5 to-transparent p-6 rounded-3xl border border-brand-500/20 backdrop-blur-md relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3"></div>
        <h1 className="heading-1 flex items-center gap-4 relative z-10 text-brand-800 dark:text-brand-100">
          <div className="p-3 bg-white dark:bg-brand-900 rounded-2xl shadow-sm border border-brand-100 dark:border-brand-800">
            <CalendarIcon className="text-brand drop-shadow-sm" size={28} strokeWidth={2.5} />
          </div>
          {isRTL ? 'التقويم الشامل' : 'Smart Calendar'}
        </h1>
        <div className="actions flex items-center gap-3 relative z-10">
          <button 
            className="px-5 py-2.5 bg-white dark:bg-surface-card border border-default rounded-xl font-bold text-secondary hover:text-brand-600 hover:border-brand-200 hover:bg-brand-50 shadow-sm transition-all text-sm"
            onClick={() => setCurrentDate(new Date())}
          >
            {isRTL ? 'اليوم' : 'Today'}
          </button>
          <button className="btn btn-primary flex items-center gap-2 shadow-lg shadow-brand-500/30 transition-all hover:-translate-y-0.5" onClick={() => router.push('/tasks')}>
            <Plus size={18} strokeWidth={3} /> {isRTL ? 'إضافة موعد أو خطة' : 'New Event'}
          </button>
        </div>
      </div>

      <div className="bg-surface-card border border-default rounded-3xl shadow-xl overflow-hidden flex flex-col">
        
        {/* Calendar Controls */}
        <div className="flex items-center justify-between p-6 border-b border-light bg-surface/50 backdrop-blur-sm">
          <h2 className="text-2xl font-black text-primary m-0 w-auto min-w-[200px] flex items-center gap-3">
            {isRTL ? monthNamesAr[currentDate.getMonth()] : monthNamesEn[currentDate.getMonth()]} 
            <span className="text-brand-600 font-bold bg-brand-50 px-3 py-1 rounded-lg text-lg border border-brand-100 dark:bg-brand-900/40 dark:border-brand-800">{currentDate.getFullYear()}</span>
          </h2>
          <div className="flex items-center gap-1 bg-surface border border-light p-1 rounded-xl shadow-inner">
            <button 
              onClick={isRTL ? nextMonth : prevMonth} 
              className="p-2 rounded-lg hover:bg-white dark:hover:bg-brand-900 transition-colors text-secondary hover:text-primary hover:shadow-sm"
            >
              <ChevronRight size={20} className={isRTL ? 'transform rotate-180' : ''} />
            </button>
            <div className="w-[1px] h-4 bg-light mx-1"></div>
            <button 
              onClick={isRTL ? prevMonth : nextMonth} 
              className="p-2 rounded-lg hover:bg-white dark:hover:bg-brand-900 transition-colors text-secondary hover:text-primary hover:shadow-sm"
            >
              <ChevronLeft size={20} className={isRTL ? 'transform rotate-180' : ''} />
            </button>
          </div>
        </div>

        {/* Days Header */}
        <div 
          style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }} 
          className="bg-surface border-b border-light"
        >
          {(isRTL ? weekDaysAr : weekDaysEn).map((day, idx) => (
            <div key={idx} className={`py-3 text-center text-xs font-bold text-secondary uppercase whitespace-nowrap ${
              idx !== (isRTL ? weekDaysAr : weekDaysEn).length - 1 ? (isRTL ? 'border-l border-light' : 'border-r border-light') : ''
            }`}>
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div 
          style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }} 
          className="bg-surface-card"
        >
          {/* Empty cells before 1st of month (Previous Month) */}
          {Array.from({ length: startingEmptyCells }).map((_, i) => {
            const dateNumber = daysInPrevMonth - startingEmptyCells + i + 1;
            return (
              <div key={`prev-${i}`} className={`min-h-[130px] p-2 flex flex-col gap-1 bg-surface/50 border-b border-light ${
                (i + 1) % 7 !== 0 ? (isRTL ? 'border-l' : 'border-r') : ''
              }`}>
                <span className="text-sm font-medium text-tertiary/50 mt-1 mx-1">
                  {dateNumber}
                </span>
              </div>
            );
          })}
          
          {/* Actual days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dateNumber = i + 1;
            const absoluteIndex = startingEmptyCells + i + 1;
            const isToday = 
              dateNumber === today.getDate() && 
              currentDate.getMonth() === today.getMonth() && 
              currentDate.getFullYear() === today.getFullYear();
            
            // Find tasks for this day
            const dayTasks = tasks.filter(t => {
              if (!t.due_date) return false;
              const taskDate = new Date(t.due_date);
              return taskDate.getDate() === dateNumber && 
                     taskDate.getMonth() === currentDate.getMonth() && 
                     taskDate.getFullYear() === currentDate.getFullYear();
            });

            return (
              <div 
                key={dateNumber} 
                className={`min-h-[130px] p-1.5 flex flex-col gap-1 border-b border-light hover:bg-surface-hover/80 transition-colors cursor-pointer group relative ${
                  absoluteIndex % 7 !== 0 ? (isRTL ? 'border-l' : 'border-r') : ''
                } ${isToday ? 'bg-brand-50/10' : ''}`}
                onClick={() => {
                   console.log('Clicked date', new Date(currentDate.getFullYear(), currentDate.getMonth(), dateNumber));
                }}
              >
                {isToday && <div className="absolute top-0 left-0 right-0 h-1 bg-brand-500"></div>}
                <div className="flex justify-between items-start mb-1 px-1 mt-1">
                  <span className={`flex items-center justify-center text-sm font-bold w-7 h-7 rounded-full
                    ${isToday ? 'bg-brand text-white shadow-sm' : 'text-primary'}
                  `}>
                    {dateNumber}
                  </span>
                  <div className="opacity-0 group-hover:opacity-100 text-tertiary hover:text-brand-500 transition-opacity p-1">
                    <Plus size={16} />
                  </div>
                </div>
                
                <div className="flex flex-col gap-1 flex-1 overflow-y-auto custom-scrollbar">
                  {dayTasks.map(task => (
                    <div 
                      key={task.id} 
                      className={`text-[11px] font-bold py-1 px-2 rounded flex items-center gap-1.5 border transition-all ${getPriorityColor(task.priority)} ${task.status === 'completed' || task.status === 'approved' ? 'opacity-50 line-through' : ''}`}
                      title={task.title}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="flex-shrink-0">{statusIcons[task.status as keyof typeof statusIcons]}</span>
                      <span className="truncate flex-1">{task.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Empty cells after end of month (Next Month) */}
          {Array.from({ length: endingEmptyCells }).map((_, i) => {
            const dateNumber = i + 1;
            const absoluteIndex = startingEmptyCells + daysInMonth + i + 1;
            return (
              <div key={`next-${i}`} className={`min-h-[130px] p-2 flex flex-col gap-1 bg-surface/50 border-b border-light ${
                absoluteIndex % 7 !== 0 ? (isRTL ? 'border-l' : 'border-r') : ''
              }`}>
                <span className="text-sm font-medium text-tertiary/50 mt-1 mx-1">
                  {dateNumber}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
