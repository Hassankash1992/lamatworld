'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { useDepartments } from '@/hooks/useDepartments';
import DepartmentFormModal from '@/components/departments/DepartmentFormModal';
import { Building2, Plus, Users, ArrowUpRight, Search, Activity, Megaphone, Code2, Settings } from 'lucide-react';
import '@/styles/components/Departments.css';

// Map icon strings to components for display
const iconMap: Record<string, React.ReactNode> = {
  'Megaphone': <Megaphone size={24} />,
  'Code2': <Code2 size={24} />,
  'Settings': <Settings size={24} />,
};

export default function DepartmentsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { departments, isLoading, refresh } = useDepartments();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  const filteredDepartments = departments.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.description && d.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const isAdmin = user?.role === 'admin';

  if (isLoading) {
    return (
      <div className="departments-page">
        <div className="page-header">
          <div className="skeleton" style={{ width: 150, height: 32 }} />
          {isAdmin && <div className="skeleton" style={{ width: 120, height: 40, borderRadius: 8 }} />}
        </div>
        <div className="departments-grid">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card skeleton-card">
              <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 12, marginBottom: 16 }} />
              <div className="skeleton" style={{ width: '80%', height: 20, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: '100%', height: 16, marginBottom: 24 }} />
              <div className="skeleton" style={{ width: '40%', height: 24, borderRadius: 12 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="departments-page">
      <div className="page-header">
        <h1 className="heading-2 flex items-center gap-3">
          <Building2 className="text-brand" />
          {t('departments.title')}
        </h1>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setIsFormOpen(true)}>
            <Plus size={18} />
            {t('departments.create')}
          </button>
        )}
      </div>

      <div className="page-actions">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="input"
            placeholder={t('common.search')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredDepartments.length === 0 ? (
        <div className="empty-state">
          <Building2 size={48} className="empty-icon text-tertiary" />
          <h3 className="heading-3 mt-4">{t('common.noData')}</h3>
          <p className="text-secondary mt-2">لم يتم العثور على أقسام مطابقة للبحث</p>
        </div>
      ) : (
        <div className="departments-grid">
          {filteredDepartments.map(dept => (
            <Link href={`/departments/${dept.id}`} key={dept.id} className="card card-interactive dept-card">
              <div className="dept-card__header">
                <div 
                  className="dept-icon-wrapper"
                  style={{ backgroundColor: `${dept.color || 'var(--brand-500)'}15`, color: dept.color || 'var(--brand-500)' }}
                >
                  {dept.icon && iconMap[dept.icon] ? iconMap[dept.icon] : <Building2 size={24} />}
                </div>
                <ArrowUpRight size={20} className="text-tertiary dept-arrow" />
              </div>
              
              <div className="dept-card__body">
                <h3 className="heading-3 dept-title">{dept.name}</h3>
                <p className="text-small dept-desc">{dept.description || 'لا يوجد وصف'}</p>
              </div>
              
              <div className="dept-card__footer">
                <div className="dept-stat">
                  <Users size={16} className="text-secondary" />
                  <span className="text-small font-medium">{dept.members_count || 0} أعضاء</span>
                </div>
                {dept.tags && dept.tags.length > 0 && (
                  <div className="dept-tags">
                    {dept.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="badge badge-brand">{tag}</span>
                    ))}
                    {dept.tags.length > 2 && (
                      <span className="badge badge-brand">+{dept.tags.length - 2}</span>
                    )}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
      {isFormOpen && <DepartmentFormModal onClose={() => setIsFormOpen(false)} onSuccess={refresh} />}
    </div>
  );
}
