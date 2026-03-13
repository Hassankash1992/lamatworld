'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { Search, LayoutDashboard, Building2, CheckSquare, FolderKanban, Target, Repeat, Star, Gift, Shield, BarChart3, Settings, LogOut, PlusCircle, CalendarDays, BookOpen } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';

interface CommandOption {
  id: string;
  nameKey?: string;
  nameAr?: string;
  nameEn?: string;
  icon: React.ReactNode;
  action: () => void;
  section: 'navigation' | 'actions' | 'system';
  adminOnly?: boolean;
}

export default function CommandPaletteHQ() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const router = useRouter();
  const { t, isRTL } = useTranslation();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSearchQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Command Data Source
  const commands: CommandOption[] = [
    // Navigation
    { id: 'nav-dashboard', nameAr: 'لوحة التحكم', nameEn: 'Dashboard', icon: <LayoutDashboard size={18} />, action: () => router.push('/dashboard'), section: 'navigation' },
    { id: 'nav-departments', nameAr: 'الأقسام', nameEn: 'Departments', icon: <Building2 size={18} />, action: () => router.push('/departments'), section: 'navigation' },
    { id: 'nav-tasks', nameAr: 'المهام', nameEn: 'Tasks', icon: <CheckSquare size={18} />, action: () => router.push('/tasks'), section: 'navigation' },
    { id: 'nav-calendar', nameAr: 'التقويم الذكي', nameEn: 'Smart Calendar', icon: <CalendarDays size={18} />, action: () => router.push('/calendar'), section: 'navigation' },
    { id: 'nav-projects', nameAr: 'المشاريع', nameEn: 'Projects', icon: <FolderKanban size={18} />, action: () => router.push('/projects'), section: 'navigation' },
    { id: 'nav-goals', nameAr: 'الأهداف', nameEn: 'Goals', icon: <Target size={18} />, action: () => router.push('/goals'), section: 'navigation' },
    { id: 'nav-habits', nameAr: 'العادات اليومية', nameEn: 'Habits', icon: <Repeat size={18} />, action: () => router.push('/habits'), section: 'navigation' },
    { id: 'nav-store', nameAr: 'المتجر', nameEn: 'Store', icon: <Gift size={18} />, action: () => router.push('/store'), section: 'navigation' },
    { id: 'nav-points', nameAr: 'النقاط المتصدرين', nameEn: 'Points Leaderboard', icon: <Star size={18} />, action: () => router.push('/points'), section: 'navigation' },
    { id: 'nav-docs', nameAr: 'مركز المعرفة', nameEn: 'Knowledge Base', icon: <BookOpen size={18} />, action: () => router.push('/docs'), section: 'navigation' },
    
    // Admin only
    { id: 'admin-analytics', nameAr: 'التقارير الإدارية', nameEn: 'Analytics', icon: <BarChart3 size={18} />, action: () => router.push('/analytics'), section: 'navigation', adminOnly: true },
    { id: 'admin-users', nameAr: 'إدارة المستخدمين', nameEn: 'Users Management', icon: <Shield size={18} />, action: () => router.push('/users'), section: 'navigation', adminOnly: true },
    
    // Quick Actions (These could ideally open modals, but we'll route to the pages for now since modals are page-specific in some cases)
    { id: 'act-new-task', nameAr: 'إنشاء مهمة جديدة', nameEn: 'Create New Task', icon: <PlusCircle size={18} className="text-brand-500" />, action: () => { router.push('/tasks'); }, section: 'actions' },
    { id: 'act-new-habit', nameAr: 'إضافة عادة جديدة', nameEn: 'Add New Habit', icon: <PlusCircle size={18} className="text-success" />, action: () => { router.push('/habits'); }, section: 'actions' },
    
    // System
    { id: 'sys-settings', nameAr: 'الإعدادات', nameEn: 'Settings', icon: <Settings size={18} />, action: () => router.push('/settings'), section: 'system' },
    { id: 'sys-logout', nameAr: 'تسجيل الخروج', nameEn: 'Logout', icon: <LogOut size={18} className="text-error" />, action: () => logout(), section: 'system' }
  ];

  const filteredCommands = commands.filter(cmd => {
    if (cmd.adminOnly && user?.role !== 'admin') return false;
    
    if (!searchQuery) return true;
    const matchStr = (isRTL ? cmd.nameAr : cmd.nameEn) || '';
    return matchStr.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter' && filteredCommands.length > 0) {
      e.preventDefault();
      executeCommand(filteredCommands[selectedIndex]);
    }
  };

  const executeCommand = (cmd: CommandOption) => {
    setIsOpen(false);
    // Give time to close animation before routing
    setTimeout(() => {
      cmd.action();
    }, 150);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-secondary/80 backdrop-blur-sm animate-fade-in" 
        onClick={() => setIsOpen(false)}
      />
      
      {/* Palette Container */}
      <div 
        className="w-full max-w-2xl bg-surface/80 backdrop-blur-2xl rounded-2xl shadow-2xl overflow-hidden relative z-10 flex flex-col border border-white/20 dark:border-brand-500/20 animate-slide-up"
        style={{ animationDuration: '0.2s' }}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-light bg-surface-card">
          <Search size={20} className="text-tertiary" />
          <input 
            ref={inputRef}
            className="flex-1 bg-transparent border-none outline-none font-medium text-lg text-primary placeholder:text-tertiary font-arabic focus:ring-0"
            placeholder={isRTL ? "ابحث للوصول السريع أو الإجراءات..." : "Search for quick navigation or actions..."}
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 bg-surface border border-default px-2 py-1 rounded text-[10px] font-bold text-tertiary uppercase">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto max-h-[60vh] p-2 custom-scrollbar">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-secondary">
              لا توجد نتائج مطابقة لـ "{searchQuery}"
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {['navigation', 'actions', 'system'].map(sectionName => {
                const sectionItems = filteredCommands.filter(c => c.section === sectionName);
                if (sectionItems.length === 0) return null;
                
                return (
                  <div key={sectionName} className="mb-2">
                    <div className="px-3 py-1.5 text-xs font-bold text-tertiary uppercase tracking-wider">
                      {sectionName === 'navigation' ? (isRTL ? 'الوصول السريع' : 'Navigation') : 
                       sectionName === 'actions' ? (isRTL ? 'إجراءات' : 'Actions') : 
                       (isRTL ? 'النظام' : 'System')}
                    </div>
                    {sectionItems.map((cmd) => {
                      const absoluteIndex = filteredCommands.findIndex(c => c.id === cmd.id);
                      const isSelected = absoluteIndex === selectedIndex;
                      
                      return (
                        <div 
                          key={cmd.id}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                            isSelected ? 'bg-brand-500 text-white shadow-md' : 'text-secondary hover:bg-surface-hover hover:text-primary'
                          }`}
                          onClick={() => executeCommand(cmd)}
                          onMouseEnter={() => setSelectedIndex(absoluteIndex)}
                        >
                          <div className={isSelected ? 'text-white' : 'text-primary'}>
                            {cmd.icon}
                          </div>
                          <span className="font-medium font-arabic">
                            {isRTL ? cmd.nameAr : cmd.nameEn}
                          </span>
                          
                          {isSelected && (
                            <kbd className="ml-auto hidden sm:inline-flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase ml-auto ltr:ml-auto rtl:mr-auto">
                              ↵ Enter
                            </kbd>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        {/* Footer info */}
        <div className="bg-surface-hover/50 px-4 py-2 text-[11px] text-tertiary flex items-center justify-between border-t border-light font-medium">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><kbd className="bg-surface border border-default px-1.5 rounded">↑</kbd> <kbd className="bg-surface border border-default px-1.5 rounded">↓</kbd> للتنقل</span>
            <span className="flex items-center gap-1"><kbd className="bg-surface border border-default px-1.5 rounded">↵</kbd> للاختيار</span>
          </div>
          <div>لفتح اللوحة من أي مكان: <kbd className="bg-surface border border-default px-1.5 rounded">Ctrl</kbd> + <kbd className="bg-surface border border-default px-1.5 rounded">K</kbd></div>
        </div>
      </div>
    </div>
  );
}
