'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  LayoutDashboard,
  Building2,
  CheckSquare,
  FolderKanban,
  Target,
  Repeat,
  Bell,
  Star,
  User,
  Settings,
  Info,
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Gift,
  BarChart3,
  Shield,
  Focus,
  CalendarDays,
  BookOpen,
} from 'lucide-react';
import '@/styles/components/Sidebar.css';

interface NavItem {
  id: string;
  labelKey: string;
  href: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { id: 'dashboard', labelKey: 'sidebar.dashboard', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'departments', labelKey: 'sidebar.departments', href: '/departments', icon: <Building2 size={20} /> },
  { id: 'tasks', labelKey: 'sidebar.tasks', href: '/tasks', icon: <CheckSquare size={20} /> },
  { id: 'calendar', labelKey: 'sidebar.calendar', href: '/calendar', icon: <CalendarDays size={20} /> },
  { id: 'projects', labelKey: 'sidebar.projects', href: '/projects', icon: <FolderKanban size={20} /> },
  { id: 'goals', labelKey: 'sidebar.goals', href: '/goals', icon: <Target size={20} /> },
  { id: 'habits', labelKey: 'sidebar.habits', href: '/habits', icon: <Repeat size={20} /> },
  { id: 'focus', labelKey: 'sidebar.focus', href: '/focus', icon: <Focus size={20} /> },
  { id: 'notifications', labelKey: 'sidebar.notifications', href: '/notifications', icon: <Bell size={20} /> },
  { id: 'points', labelKey: 'sidebar.points', href: '/points', icon: <Star size={20} /> },
  { id: 'store', labelKey: 'sidebar.store', href: '/store', icon: <Gift size={20} /> },
  { id: 'profile', labelKey: 'sidebar.profile', href: '/profile', icon: <User size={20} /> },
  { id: 'settings', labelKey: 'sidebar.settings', href: '/settings', icon: <Settings size={20} /> },
  { id: 'docs', labelKey: 'sidebar.docs', href: '/docs', icon: <BookOpen size={20} /> },
  { id: 'approvals', labelKey: 'sidebar.approvals', href: '/approvals', icon: <CheckSquare size={20} />, adminOnly: true },
  { id: 'analytics', labelKey: 'sidebar.analytics', href: '/analytics', icon: <BarChart3 size={20} />, adminOnly: true },
  { id: 'users', labelKey: 'sidebar.users', href: '/users', icon: <Shield size={20} />, adminOnly: true },
  { id: 'audit', labelKey: 'sidebar.auditLogs', href: '/audit', icon: <FileText size={20} />, adminOnly: true },
  { id: 'about', labelKey: 'sidebar.about', href: '/about', icon: <Info size={20} /> },
];

export default function Sidebar() {
  const { t, isRTL } = useTranslation();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const filteredItems = navItems.filter(item => {
    if (item.adminOnly && user?.role !== 'admin') return false;
    return true;
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(w => w[0])
      .join('')
      .slice(0, 2);
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile toggle button */}
      <button
        className="sidebar-mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle sidebar"
      >
        <LayoutDashboard size={20} />
      </button>

      <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${mobileOpen ? 'sidebar--mobile-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar__logo">
          <div className="sidebar__logo-icon">
            <Sparkles size={24} />
          </div>
          {!collapsed && (
            <div className="sidebar__logo-text">
              <span className="sidebar__logo-title">{t('common.appName')}</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar__nav">
          <ul className="sidebar__nav-list">
            {filteredItems.map(item => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={`sidebar__nav-link ${isActive ? 'sidebar__nav-link--active' : ''}`}
                    onClick={(e) => {
                      if (item.id === 'notifications') {
                        e.preventDefault();
                        window.dispatchEvent(new Event('open-notifications'));
                      }
                      setMobileOpen(false);
                    }}
                    title={collapsed ? t(item.labelKey) : undefined}
                  >
                    <span className="sidebar__nav-icon">{item.icon}</span>
                    {!collapsed && <span className="sidebar__nav-label">{t(item.labelKey)}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User section */}
        <div className="sidebar__footer">
          {user && (
            <div className="sidebar__user">
              <div className="avatar avatar-sm">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.full_name} />
                ) : (
                  getInitials(user.full_name)
                )}
              </div>
              {!collapsed && (
                <div className="sidebar__user-info">
                  <span className="sidebar__user-name">{user.full_name}</span>
                  <span className="sidebar__user-role">{t(`roles.${user.role}`)}</span>
                </div>
              )}
            </div>
          )}

          <button
            className="sidebar__nav-link sidebar__logout-btn"
            onClick={logout}
            title={t('auth.logout')}
          >
            <span className="sidebar__nav-icon"><LogOut size={20} /></span>
            {!collapsed && <span className="sidebar__nav-label">{t('auth.logout')}</span>}
          </button>

          {/* Collapse toggle */}
          <button
            className="sidebar__collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
          >
            {isRTL ? (
              collapsed ? <ChevronLeft size={18} /> : <ChevronRight size={18} />
            ) : (
              collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
