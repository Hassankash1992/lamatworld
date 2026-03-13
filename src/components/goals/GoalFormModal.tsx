'use client';

import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';

interface GoalFormModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function GoalFormModal({ onClose, onSuccess }: GoalFormModalProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    total_points: 100,
    start_date: '',
    end_date: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('يرجى تعبئة عنوان الهدف');
      return;
    }

    setIsSubmitting(true);
    try {
      const dp = getDataProvider();
      const result = await dp.createGoal({
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        total_points: formData.total_points,
        start_date: formData.start_date || undefined,
        end_date: formData.end_date || undefined,
        department_id: (user as any)?.department_id || '',
        owner_id: user?.id || '',
        created_by: user?.id || '',
      });

      if (!result.success) {
        setError(result.error || 'فشل في إنشاء الهدف');
        return;
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError('حدث خطأ غير متوقع');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div 
        className="bg-surface-card w-full max-w-lg rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
        style={{ animation: 'fadeInScale 0.2s ease-out' }}
      >
        <div className="px-6 py-4 border-b border-light flex justify-between items-center bg-surface-hover">
          <h2 className="heading-3 m-0">إضافة هدف جديد</h2>
          <button className="btn btn-ghost btn-icon p-1" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex flex-col gap-4">
          {error && <div className="p-3 bg-error/10 text-error border border-error/20 rounded-lg text-sm">{error}</div>}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">
              عنوان الهدف <span className="text-error">*</span>
            </label>
            <input 
              type="text" 
              className="input" 
              placeholder="مثال: تحقيق نمو بنسبة 20% في المبيعات"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">وصف الهدف</label>
            <textarea 
              className="input min-h-[80px] resize-none" 
              placeholder="اكتب تفاصيل الهدف هنا..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-secondary">نقاط المكافأة</label>
            <input 
              type="number" 
              className="input" 
              min="0" step="10"
              value={formData.total_points}
              onChange={e => setFormData({...formData, total_points: Number(e.target.value)})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">تاريخ البداية</label>
              <input 
                type="date" 
                className="input"
                value={formData.start_date}
                onChange={e => setFormData({...formData, start_date: e.target.value})}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">تاريخ النهاية</label>
              <input 
                type="date" 
                className="input"
                value={formData.end_date}
                onChange={e => setFormData({...formData, end_date: e.target.value})}
              />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-light flex justify-end gap-3">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting}>
              إلغاء
            </button>
            <button type="submit" className="btn btn-primary min-w-[120px]" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'إضافة الهدف'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
