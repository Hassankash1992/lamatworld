'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { useProjects } from '@/hooks/useProjects';
import ProjectFormModal from '@/components/projects/ProjectFormModal';
import { FolderKanban, Plus, Search, Filter, Calendar, CheckSquare, Clock } from 'lucide-react';
import '@/styles/components/Projects.css';

export default function ProjectsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { projects, isLoading, refresh } = useProjects();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === '' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return 'badge-info';
      case 'completed': return 'badge-success';
      case 'on_hold': return 'badge-warning';
      default: return 'badge-brand';
    }
  };

  if (isLoading) {
    return (
      <div className="projects-page">
        <div className="page-header skeleton h-12 w-full mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="card skeleton h-48"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="projects-page">
      <div className="page-header">
        <h1 className="heading-2 flex items-center gap-3">
          <FolderKanban className="text-brand" />
          {t('sidebar.projects')}
        </h1>
        {(user?.role === 'admin' || user?.role === 'department_head') && (
          <button className="btn btn-primary" onClick={() => setIsFormOpen(true)}>
            <Plus size={18} />
            إضافة مشروع
          </button>
        )}
      </div>

      <div className="page-actions mb-8 flex gap-4">
        <div className="search-bar w-full max-w-md">
          <Search size={18} className="search-icon text-tertiary absolute top-1/2 -translate-y-1/2 right-3" />
          <input
            type="text"
            className="input w-full pr-10"
            placeholder={t('common.search')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="relative hidden sm:block">
          <select
            className="input pr-10 appearance-none bg-surface-card min-w-[160px]"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="">كل الحالات</option>
            <option value="active">نشط</option>
            <option value="completed">مكتمل</option>
            <option value="on_hold">متوقف</option>
          </select>
          <Filter size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-tertiary pointer-events-none" />
        </div>
      </div>

      <div className="projects-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map(project => (
          <Link href={`/projects/${project.id}`} key={project.id} className="project-card block bg-surface-card border border-default rounded-xl p-5 hover:border-brand-500 hover:shadow-lg transition-all">
            <div className="flex justify-between items-start mb-4">
              <span className={`badge ${getStatusColor(project.status)} text-xs`}>
                {t(`common.${project.status}`)}
              </span>
              <div className="flex -space-x-2 space-x-reverse">
                {/* Mock Avatars */}
                {[...Array(Math.min(3, Math.floor(Math.random() * 5) + 1))].map((_, i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-brand-200 border-2 border-surface-card flex items-center justify-center text-xs font-bold text-brand-700">
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
              </div>
            </div>
            
            <h3 className="text-lg font-bold text-primary mb-2 truncate">{project.name}</h3>
            <p className="text-sm text-secondary line-clamp-2 mb-6 min-h-[40px]">
              {project.description}
            </p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-secondary">نسبة الإنجاز</span>
                  <span className="text-primary">{project.progress_percentage}%</span>
                </div>
                <div className="w-full bg-surface-hover rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-brand-500 h-full rounded-full transition-all duration-1000" 
                    style={{ width: `${project.progress_percentage}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-tertiary pt-4 border-t border-light">
                <div className="flex items-center gap-1" title="تاريخ البدء">
                  <Calendar size={14} />
                  {project.start_date ? new Date(project.start_date).toLocaleDateString('ar-SA') : 'غير محدد'}
                </div>
                {project.due_date && new Date(project.due_date) < new Date() && project.status !== 'completed' ? (
                  <div className="flex items-center gap-1 text-error" title="متأخر">
                    <Clock size={14} /> متأخر
                  </div>
                ) : (
                  project.due_date ? (
                  <div className="flex items-center gap-1" title="تاريخ الانتهاء">
                    <Calendar size={14} />
                    {new Date(project.due_date).toLocaleDateString('ar-SA')}
                  </div>
                  ) : null
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
      {isFormOpen && <ProjectFormModal onClose={() => setIsFormOpen(false)} onSuccess={refresh} />}
    </div>
  );
}
