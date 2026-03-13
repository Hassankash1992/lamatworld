'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Habit, User } from '@/types';
import { getDataProvider } from '@/lib/data/provider';
import { useAuth } from '@/components/providers/AuthProvider';

interface HabitFormModalProps {
  onClose: () => void;
  onSuccess?: () => void;
  onCreateHabit: (data: Partial<Habit>) => Promise<void>;
  onUpdateHabit: (id: string, data: Partial<Habit>) => Promise<void>;
  habitToEdit?: Habit | null;
}

export default function HabitFormModal({ onClose, onSuccess, onCreateHabit, onUpdateHabit, habitToEdit }: HabitFormModalProps) {
  const { user: currentUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState<User[]>([]);

  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    frequency: 'daily' | 'weekly' | 'monthly';
    points_value: number;
    user_id?: string;
  }>({
    title: '',
    description: '',
    frequency: 'daily',
    points_value: 10,
    user_id: '',
  });

  useEffect(() => {
    if (currentUser?.role === 'admin' || currentUser?.role === 'department_head') {
      getDataProvider().getUsers().then(data => setUsers(data));
    }
  }, [currentUser]);

  useEffect(() => {
    if (habitToEdit) {
      setFormData({
        title: habitToEdit.title,
        description: habitToEdit.description || '',
        frequency: habitToEdit.frequency as 'daily' | 'weekly' | 'monthly',
        points_value: habitToEdit.points_value || 10,
        user_id: habitToEdit.user_id || '',
      });
    }
  }, [habitToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!formData.title.trim()) {
      setError('يرجى تعبئة الحقول الإلزامية (العنوان)');
      setIsSubmitting(false);
      return;
    }

    try {
      const payload: Partial<Habit> = {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        frequency: formData.frequency,
        points_value: formData.points_value,
        user_id: formData.user_id && formData.user_id !== '' ? formData.user_id : undefined,
      };

      if (habitToEdit) {
        await onUpdateHabit(habitToEdit.id, payload);
      } else {
        await onCreateHabit(payload);
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError('حدث خطأ أثناء الحفظ. حاول مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isAdminOrHead = currentUser?.role === 'admin' || currentUser?.role === 'department_head';

  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 999999,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '1rem',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    animation: 'habitModalFadeIn 0.2s ease-out',
    direction: 'rtl',
    fontFamily: "'Tajawal', sans-serif",
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#0F0C17',
    width: '100%', maxWidth: '28rem',
    borderRadius: '1rem',
    boxShadow: '0 0 40px rgba(124, 58, 237, 0.15)',
    display: 'flex', flexDirection: 'column',
    overflow: 'hidden',
    border: '1px solid rgba(124, 58, 237, 0.3)',
    animation: 'habitModalSlideUp 0.3s ease-out forwards',
    maxHeight: '90vh', overflowY: 'auto',
  };

  const headerStyle: React.CSSProperties = {
    padding: '1rem 1.5rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#181427',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    backgroundColor: '#1A162B',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '0.75rem',
    padding: '0.875rem 1rem',
    color: '#fff', fontSize: '1rem',
    outline: 'none', transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.875rem', fontWeight: 600,
    color: '#d1d5db', marginBottom: '0.5rem', display: 'block',
  };

  const modalJSX = (
    <div style={overlayStyle} onClick={onClose}>
      <div style={cardStyle} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={headerStyle}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', margin: 0 }}>
            {habitToEdit ? 'تعديل العادة' : 'إضافة عادة جديدة'}
          </h2>
          <button
            type="button"
            style={{ color: '#9ca3af', background: 'none', border: 'none', padding: '0.25rem', borderRadius: '0.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            onClick={onClose}
            onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#9ca3af'; e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', backgroundColor: '#0F0C17' }}>
          {error && <div style={{ padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '0.5rem', fontSize: '0.875rem' }}>{error}</div>}

          {/* Title */}
          <div>
            <label style={labelStyle}>اسم العادة <span style={{ color: '#ef4444' }}>*</span></label>
            <input
              type="text"
              style={inputStyle}
              placeholder="مثال: قراءة صفحتين من كتاب"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              onFocus={e => { e.currentTarget.style.borderColor = '#7C3AED'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(124,58,237,0.3)'; }}
              onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.boxShadow = 'none'; }}
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle}>الوصف (اختياري)</label>
            <textarea
              style={{ ...inputStyle, minHeight: '4rem', resize: 'vertical' }}
              placeholder="وصف قصير للعادة..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              onFocus={e => { e.currentTarget.style.borderColor = '#7C3AED'; }}
              onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; }}
            />
          </div>

          {/* Frequency + Points side by side */}
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>التكرار</label>
              <select
                style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' as const }}
                value={formData.frequency}
                onChange={e => setFormData({...formData, frequency: e.target.value as 'daily' | 'weekly' | 'monthly'})}
                onFocus={e => { e.currentTarget.style.borderColor = '#7C3AED'; }}
                onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; }}
              >
                <option value="daily">يومياً</option>
                <option value="weekly">أسبوعياً</option>
                <option value="monthly">شهرياً</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>النقاط ⭐</label>
              <input
                type="number"
                style={{ ...inputStyle, textAlign: 'center' }}
                value={formData.points_value}
                min={1}
                max={100}
                onChange={e => setFormData({...formData, points_value: Math.max(1, parseInt(e.target.value) || 1)})}
                onFocus={e => { e.currentTarget.style.borderColor = '#7C3AED'; }}
                onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; }}
              />
            </div>
          </div>

          {/* Employee Assignment */}
          {isAdminOrHead && (
            <div>
              <label style={labelStyle}>تعيين للموظف (اختياري)</label>
              <select
                style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' as const }}
                value={formData.user_id || ''}
                onChange={e => setFormData({...formData, user_id: e.target.value})}
                onFocus={e => { e.currentTarget.style.borderColor = '#7C3AED'; }}
                onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; }}
              >
                <option value="">-- للجميع (كقالب عام) --</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.full_name} ({u.job_title})</option>
                ))}
              </select>
              <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>إذا لم تختر أحداً، ستكون العادة متاحة للجميع.</p>
            </div>
          )}

          {/* Actions */}
          <div style={{ marginTop: '1rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              style={{ padding: '0.625rem 1.25rem', borderRadius: '0.75rem', fontWeight: 500, color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.95rem' }}
              onClick={onClose}
              disabled={isSubmitting}
              onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = '#9ca3af'; e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              style={{
                padding: '0.625rem 1.5rem', borderRadius: '0.75rem', fontWeight: 500,
                color: '#fff', backgroundColor: '#7C3AED', border: 'none',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 10px 15px -3px rgba(124, 58, 237, 0.2)',
                opacity: isSubmitting ? 0.5 : 1, minWidth: '120px', fontSize: '0.95rem', transition: 'all 0.2s',
              }}
              disabled={isSubmitting}
              onMouseEnter={e => { if (!isSubmitting) { e.currentTarget.style.backgroundColor = '#6D28D9'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(124, 58, 237, 0.4)'; } }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#7C3AED'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(124, 58, 237, 0.2)'; }}
            >
              {isSubmitting ? 'جاري الحفظ...' : (habitToEdit ? 'تحديث العادة' : 'إضافة العادة')}
            </button>
          </div>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes habitModalFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes habitModalSlideUp { from { opacity: 0; transform: translateY(15px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
      `}} />
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalJSX, document.body);
  }
  return null;
}
