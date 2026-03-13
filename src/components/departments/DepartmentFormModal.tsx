'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useDepartments } from '@/hooks/useDepartments';

interface DepartmentFormModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function DepartmentFormModal({ onClose, onSuccess }: DepartmentFormModalProps) {
  const { createDepartment } = useDepartments();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#3b82f6', // Default blue brand color
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!formData.name) {
      setError('الرجاء إدخال اسم القسم.');
      setIsSubmitting(false);
      return;
    }

    const { success, error: submitError } = await createDepartment({
      ...formData,
      icon: 'Building2' // Hardcoded icon for simple mock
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
        className="bg-surface-card w-full max-w-md rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-light flex justify-between items-center bg-surface-hover">
          <h2 className="heading-3 m-0">إنشاء قسم جديد</h2>
          <button className="btn btn-ghost btn-icon p-1" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex flex-col gap-4">
          {error && <div className="p-3 bg-error/10 text-error border border-error/20 rounded-lg text-sm">{error}</div>}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">
              اسم القسم <span className="text-error">*</span>
            </label>
            <input 
              type="text" 
              className="input" 
              placeholder="مثال: قسم الجودة"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">الوصف (إختياري)</label>
            <textarea 
              className="input min-h-[80px] resize-none" 
              placeholder="..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="flex flex-col gap-1.5">
             <label className="text-sm font-semibold text-secondary">اللون التعريفي</label>
             <div className="flex items-center gap-3">
               <input 
                 type="color" 
                 className="w-12 h-12 p-1 rounded cursor-pointer border border-default bg-surface-card"
                 value={formData.color}
                 onChange={e => setFormData({...formData, color: e.target.value})}
               />
               <span className="text-sm font-mono text-tertiary uppercase">{formData.color}</span>
             </div>
          </div>

          <div className="mt-4 pt-4 border-t border-light flex justify-end gap-3">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting}>
              إلغاء
            </button>
            <button type="submit" className="btn btn-primary min-w-[120px]" disabled={isSubmitting}>
              {isSubmitting ? <span className="loading"></span> : 'حفظ القسم'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
