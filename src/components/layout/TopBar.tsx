'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { getDataProvider } from '@/lib/data/provider';
import { Bell, Sun, Moon, Globe, Search, Loader2 } from 'lucide-react';
import '@/styles/components/TopBar.css';

export default function TopBar() {
  const { t, language, setLanguage, isRTL } = useTranslation();
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<{ type: string; id: string; title: string }[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (user) {
      const dataProvider = getDataProvider();
      dataProvider.getUnreadCount(user.id).then(setUnreadCount);
    }
  }, [user]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    const name = user?.full_name.split(' ')[0] || '';
    if (hour < 12) return t('topbar.greetingMorning', { name });
    if (hour < 18) return t('topbar.greetingAfternoon', { name });
    return t('topbar.greetingEvening', { name });
  };

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const searchTimer = setTimeout(async () => {
      setIsSearching(true);
      const dp = getDataProvider();
      const [tasks, projects, goals] = await Promise.all([
        dp.getTasks(), dp.getProjects(), dp.getGoals()
      ]);
      
      const q = searchQuery.toLowerCase();
      const results: { type: string; id: string; title: string }[] = [];
      
      tasks.filter(t => t.title.toLowerCase().includes(q)).slice(0, 3).forEach(t => 
        results.push({ type: 'task', id: t.id, title: t.title })
      );
      projects.filter(p => p.name.toLowerCase().includes(q)).slice(0, 3).forEach(p => 
        results.push({ type: 'project', id: p.id, title: p.name })
      );
      goals.filter(g => g.title.toLowerCase().includes(q)).slice(0, 3).forEach(g => 
        results.push({ type: 'goal', id: g.id, title: g.title })
      );
      
      setSearchResults(results);
      setIsSearching(false);
    }, 300);
    return () => clearTimeout(searchTimer);
  }, [searchQuery]);

  const handleSelectResult = (type: string, id: string) => {
    setShowSearch(false);
    setSearchQuery('');
    if (type === 'task') router.push(`/tasks/${id}`);
    else if (type === 'project') router.push(`/projects/${id}`);
    else if (type === 'goal') router.push(`/goals/${id}`);
  };

  return (
    <header className="topbar">
      <div className="topbar__right">
        <div className="topbar__greeting">
          <h2 className="topbar__greeting-text">{getGreeting()}</h2>
          <p className="topbar__greeting-sub">{t('dashboard.welcomeBack')}</p>
        </div>
      </div>

      <div className="topbar__left">
        {/* Search */}
        <div className={`topbar__search ${showSearch ? 'topbar__search--open' : ''} relative`}>
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => {
              if (showSearch && searchQuery) handleSelectResult(searchResults[0]?.type, searchResults[0]?.id);
              else {
                setShowSearch(!showSearch);
                setTimeout(() => searchRef.current?.focus(), 100);
              }
            }}
            aria-label={t('common.search')}
          >
            <Search size={20} />
          </button>
          {showSearch && (
            <div className="flex items-center">
              <input
                ref={searchRef}
                type="text"
                className="topbar__search-input input"
                placeholder={t('common.search')}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              {isSearching && <Loader2 size={16} className="animate-spin text-tertiary ml-2 absolute left-10" />}
              
              {/* Search Dropdown */}
              {searchQuery.trim() && (
                <div className="absolute top-full mt-2 w-full min-w-[300px] left-0 md:bg-surface-card bg-surface-hover border border-default rounded-xl shadow-xl overflow-hidden z-50">
                  {searchResults.length === 0 && !isSearching ? (
                    <div className="p-4 text-center text-secondary text-sm">لا توجد نتائج مطابقة</div>
                  ) : (
                    <ul className="flex flex-col">
                      {searchResults.map(res => (
                        <li key={`${res.type}-${res.id}`}>
                          <button
                            className="w-full text-start px-4 py-3 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-900/20 active:bg-surface-active transition-colors flex items-center gap-3 border-b border-light last:border-0"
                            onClick={() => handleSelectResult(res.type, res.id)}
                            onMouseDown={e => e.preventDefault()} // prevent blur on input
                          >
                            <span className="text-xs font-bold px-2 py-0.5 rounded bg-surface-hover text-tertiary uppercase min-w-[50px] text-center">
                              {res.type === 'task' ? 'مهمة' : res.type === 'project' ? 'مشروع' : 'هدف'}
                            </span>
                            <span className="text-sm font-medium truncate">{res.title}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Language toggle */}
        <button
          className="btn btn-ghost btn-icon"
          onClick={toggleLanguage}
          aria-label={t('settings.language')}
          title={language === 'ar' ? 'English' : 'العربية'}
        >
          <Globe size={20} />
        </button>

        {/* Theme toggle */}
        <button
          className="btn btn-ghost btn-icon"
          onClick={toggleTheme}
          aria-label={t('settings.theme')}
          title={isDark ? t('settings.light') : t('settings.dark')}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <button 
          className="topbar__notif-btn btn btn-ghost btn-icon" 
          aria-label={t('topbar.notifications')}
          onClick={() => window.dispatchEvent(new Event('open-notifications'))}
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="topbar__notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </button>

        {/* User avatar */}
        {user && (
          <div className="topbar__avatar avatar avatar-sm">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={user.full_name} />
            ) : (
              user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2)
            )}
          </div>
        )}
      </div>
    </header>
  );
}
