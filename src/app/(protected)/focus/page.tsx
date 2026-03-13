'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { Task } from '@/types';
import { 
  Play, Pause, RotateCcw, Coffee, Focus, 
  CheckCircle2, Target, Plus, Star 
} from 'lucide-react';

type TimerMode = 'work' | 'short_break' | 'long_break';

const WORK_TIME = 25 * 60;
const SHORT_BREAK_TIME = 5 * 60;
const LONG_BREAK_TIME = 15 * 60;

export default function FocusPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  
  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isActive, setIsActive] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  // Audio refs for sound effects
  const workEndSound = useRef<HTMLAudioElement | null>(null);
  const breakEndSound = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // We would use actual MP3s here, but for now we just use a beep synthetic
    workEndSound.current = new Audio('data:audio/mp3;base64,//NExAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq');
  }, []);

  useEffect(() => {
    const fetchTasks = async () => {
      if (!user) return;
      try {
        const dp = getDataProvider();
        const allTasks = await dp.getTasks();
        const myTasks = allTasks.filter(t => (t as any).assignee_id === user.id);
        setTasks(myTasks.filter(t => t.status !== 'completed' && t.status !== 'approved'));
      } catch(err) {
        console.error(err);
      }
    };
    fetchTasks();
  }, [user]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      handleTimerComplete();
    }
    
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const handleTimerComplete = () => {
    setIsActive(false);
    
    if (mode === 'work') {
      // Play sound
      try { workEndSound.current?.play().catch(e=>console.log(e)); } catch(e){}
      
      const newSessionCount = sessionCount + 1;
      setSessionCount(newSessionCount);
      
      // Every 4th session is a long break
      if (newSessionCount % 4 === 0) {
        switchMode('long_break');
      } else {
        switchMode('short_break');
      }
      
      // Award points for completing a focus session (Mock action)
      alert('🎉 أحسنت! اكتملت جلسة التركيز وتم إضافة 10 نقاط لرصيدك.');
      
    } else {
      // Break is over
      try { workEndSound.current?.play().catch(e=>console.log(e)); } catch(e){}
      switchMode('work');
    }
  };

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode);
    setIsActive(false);
    if (newMode === 'work') setTimeLeft(WORK_TIME);
    if (newMode === 'short_break') setTimeLeft(SHORT_BREAK_TIME);
    if (newMode === 'long_break') setTimeLeft(LONG_BREAK_TIME);
  };

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    if (mode === 'work') setTimeLeft(WORK_TIME);
    if (mode === 'short_break') setTimeLeft(SHORT_BREAK_TIME);
    if (mode === 'long_break') setTimeLeft(LONG_BREAK_TIME);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getPercentage = () => {
    const total = mode === 'work' ? WORK_TIME : mode === 'short_break' ? SHORT_BREAK_TIME : LONG_BREAK_TIME;
    return 100 - ((timeLeft / total) * 100);
  };

  return (
    <div className="focus-page w-full flex flex-col gap-8 animate-fade-in relative items-center max-w-4xl mx-auto pb-10">
      
      <div className="w-full text-center mt-4">
        <h1 className="heading-1 flex items-center justify-center gap-3 text-primary relative">
          <Focus size={36} className="text-brand animate-pulse-slow drop-shadow-md" />
          غرفة التركيز (Pomodoro)
        </h1>
        <p className="text-secondary mt-3 max-w-lg mx-auto leading-relaxed">تغلب على التشتت وأنجز مهامك بتقنية الطماطم. العمل المتقطع يزيد من إنتاجيتك ويبقيك في حالة تدفق ذهني (Flow)!</p>
      </div>

      <div className="bg-surface-card/80 backdrop-blur-xl border border-white/20 dark:border-brand-500/10 shadow-2xl shadow-brand-500/5 rounded-[2.5rem] p-8 w-full max-w-lg flex flex-col items-center gap-8 relative overflow-hidden group">
        {/* Ambient background glow based on mode */}
        <div className={`absolute -top-40 -right-40 w-96 h-96 rounded-full blur-[120px] opacity-30 transition-colors duration-1000 ${
          mode === 'work' ? 'bg-brand-500' : 'bg-success-500'
        }`} />
        <div className={`absolute -bottom-40 -left-40 w-96 h-96 rounded-full blur-[120px] opacity-20 transition-colors duration-1000 ${
          mode === 'work' ? 'bg-brand-400' : 'bg-success-400'
        }`} />

        {/* Mode Selector */}
        <div className="flex bg-surface-hover rounded-full p-1.5 z-10 w-full relative">
          <button 
            className={`flex-1 py-2 text-sm font-bold rounded-full transition-all ${mode === 'work' ? 'bg-brand text-white shadow-md' : 'text-secondary hover:text-primary'} flex items-center justify-center gap-2`}
            onClick={() => switchMode('work')}
          >
            <Target size={16} /> وقت العمل
          </button>
          <button 
            className={`flex-1 py-2 text-sm font-bold rounded-full transition-all ${mode === 'short_break' ? 'bg-success text-white shadow-md' : 'text-secondary hover:text-primary'} flex items-center justify-center gap-2`}
            onClick={() => switchMode('short_break')}
          >
            <Coffee size={16} /> استراحة قصيرة
          </button>
          <button 
            className={`flex-1 py-2 text-sm font-bold rounded-full transition-all ${mode === 'long_break' ? 'bg-info text-white shadow-md' : 'text-secondary hover:text-primary'} flex items-center justify-center gap-2`}
            onClick={() => switchMode('long_break')}
          >
            <Coffee size={16} /> استراحة طويلة
          </button>
        </div>

        {/* Timer Circle */}
        <div className="relative w-64 h-64 flex items-center justify-center z-10">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="128" cy="128" r="120"
              stroke="currentColor" strokeWidth="8" fill="none"
              className="text-light"
            />
            {/* Progress circle */}
            <circle
              cx="128" cy="128" r="120"
              stroke="currentColor" strokeWidth="8" fill="none" strokeLinecap="round"
              className={`transition-all duration-1000 ease-linear ${mode === 'work' ? 'text-brand' : 'text-success'}`}
              strokeDasharray={120 * 2 * Math.PI}
              strokeDashoffset={120 * 2 * Math.PI * (1 - getPercentage() / 100)}
            />
          </svg>
          
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-6xl font-black text-primary tabular-nums tracking-tighter">
              {formatTime(timeLeft)}
            </span>
            <span className="text-secondary font-medium tracking-widest uppercase mt-1 text-sm">
              {mode === 'work' ? 'Focus' : 'Break'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6 z-10">
          <button 
            className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105 active:scale-95 ${isActive ? 'bg-secondary' : mode === 'work' ? 'bg-brand' : 'bg-success'}`}
            onClick={toggleTimer}
          >
            {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
          </button>
          <button 
            className="w-12 h-12 rounded-full bg-surface text-secondary hover:text-primary hover:bg-surface-hover flex items-center justify-center transition-all border border-default"
            onClick={resetTimer}
            title="إعادة ضبط"
          >
            <RotateCcw size={20} />
          </button>
        </div>
        
        {/* Session Stats */}
        <div className="flex items-center gap-2 text-sm text-tertiary z-10">
          <span>الجلسات المكتملة اليوم:</span>
          <div className="flex gap-1 items-center">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`w-3 h-3 rounded-full ${i <= (sessionCount % 4 || (sessionCount > 0 ? 4 : 0)) ? 'bg-brand' : 'bg-skeleton border border-default'}`} />
            ))}
          </div>
          <span className="font-bold text-primary mr-2">{sessionCount}</span>
        </div>
      </div>

      {/* Task Linker */}
      <div className="w-full max-w-lg bg-surface-card/80 backdrop-blur-md border border-white/20 dark:border-default rounded-3xl p-6 shadow-lg flex flex-col gap-4 relative overflow-hidden">
        <h3 className="heading-3 flex items-center gap-2 relative z-10">
          <CheckCircle2 size={22} className="text-brand drop-shadow-sm" />
          على ماذا تعمل الآن؟
        </h3>
        <p className="text-sm text-secondary relative z-10">اربط جلسة التركيز بمهمة محددة لتتبع الوقت المستغرق بدقة.</p>
        
        <select 
          className="input font-semibold w-full bg-surface/50 backdrop-blur-sm border-white/30 focus:border-brand-300 relative z-10"
          value={selectedTask || ''}
          onChange={(e) => setSelectedTask(e.target.value)}
        >
          <option value="">-- اختر مهمة من قائمة مهامك --</option>
          {tasks.map(t => (
            <option key={t.id} value={t.id}>{t.title} ({t.priority})</option>
          ))}
        </select>
        
        {selectedTask && (
          <div className="flex items-center justify-between p-4 bg-brand-50/80 dark:bg-brand-900/20 backdrop-blur-md border border-brand-200/50 rounded-2xl mt-2 relative z-10 shadow-sm animate-fade-in">
            <span className="text-brand-700 dark:text-brand-300 font-bold text-sm flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-500"></span>
              </span>
              المؤقت متصل بهذه المهمة
            </span>
            <button className="text-xs text-brand-600 hover:text-error-600 transition-colors underline font-bold" onClick={() => setSelectedTask(null)}>إلغاء الربط</button>
          </div>
        )}
      </div>

    </div>
  );
}
