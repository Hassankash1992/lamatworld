'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useProjects } from '@/hooks/useProjects';

interface ProjectFormModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ProjectFormModal({ onClose, onSuccess }: ProjectFormModalProps) {
  const { t } = useTranslation();
  const { createProject } = useProjects();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    department_id: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!formData.name || !formData.department_id) {
      setError('الرجاء إدخال اسم المشروع واختيار القسم.');
      setIsSubmitting(false);
      return;
    }

    const { success, error: submitError } = await createProject({
      ...formData,
      status: 'active',
      start_date: new Date().toISOString(),
      due_date: new Date(Date.now() + 86400000 * 30).toISOString(), // +30 days mock
      progress_percentage: 0
    });

    setIsSubmitting(false);

    if (success) {
      onSuccess?.();
      onClose();
    } else {
      setError(submitError || 'حدث خطأ غير متوقع');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" onClick={onClose}>
      <div 
        className="bg-surface-card w-full max-w-lg rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-light flex justify-between items-center bg-surface-hover">
          <h2 className="heading-3 m-0">إضافة مشروع جديد</h2>
          <button className="btn btn-ghost btn-icon p-1" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex flex-col gap-4">
          {error && <div className="p-3 bg-error/10 text-error border border-error/20 rounded-lg text-sm">{error}</div>}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">
              اسم المشروع <span className="text-error">*</span>
            </label>
            <input 
              type="text" 
              className="input" 
              placeholder="مثال: تطوير البوابة الداخلية"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">الهدف أو الوصف</label>
            <textarea 
              className="input min-h-[100px] resize-none" 
              placeholder="صف باختصار أهداف هذا المشروع..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">
              القسم المالك <span className="text-error">*</span>
            </label>
            <select 
              className="input cursor-pointer"
              value={formData.department_id}
              onChange={e => setFormData({...formData, department_id: e.target.value})}
            >
              <option value="" disabled>اختر القسم...</option>
              <option value="d-1">الإدارة</option>
              <option value="d-2">تكنولوجيا المعلومات</option>
              <option value="d-3">الموارد البشرية</option>
              <option value="d-4">التسويق</option>
            </select>
          </div>

          <div className="mt-4 pt-4 border-t border-light flex justify-end gap-3">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting}>
              إلغاء
            </button>
            <button type="submit" className="btn btn-primary min-w-[120px]" disabled={isSubmitting}>
              {isSubmitting ? <span className="loading"></span> : 'انشاء المشروع'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
