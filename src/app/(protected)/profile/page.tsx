'use client';

import React, { useState, useRef } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import { User, Mail, Phone, Lock, Camera, ShieldX, KeyRound, Bell, Loader2 } from 'lucide-react';

export default function ProfilePage() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState({ text: '', type: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock form state
  const [formData, setFormData] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    jobTitle: user?.job_title || ''
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSaving(true);
    setSaveMessage({ text: '', type: '' });
    
    try {
      const dp = getDataProvider();
      const res = await dp.updateUser(user.id, {
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        job_title: formData.jobTitle
      });

      if (res.success) {
        updateUser({
          full_name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          job_title: formData.jobTitle
        });
        setSaveMessage({ text: 'تم تحديث الملف الشخصي بنجاح', type: 'success' });
        setIsEditing(false);
      } else {
        setSaveMessage({ text: res.error || 'حدث خطأ أثناء الحفظ', type: 'error' });
      }
    } catch (err: any) {
      setSaveMessage({ text: err.message || 'حدث خطأ', type: 'error' });
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveMessage({ text: '', type: '' }), 3000);
    }
  };

  if (!user) return null;

  return (
    <div className="profile-page max-w-4xl mx-auto w-full flex flex-col gap-6">
      <div className="page-header">
        <h1 className="heading-2 flex items-center gap-3">
          <User className="text-brand" />
          {t('sidebar.profile')}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Avatar & Status */}
        <div className="flex flex-col gap-6">
          <div className="bg-surface-card border border-default rounded-xl p-6 flex flex-col items-center text-center">
            <div className="relative group mb-4">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-surface-card shadow-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-3xl font-bold">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
                ) : (
                  user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2)
                )}
              </div>
              <button 
                className="absolute bottom-0 right-0 p-2 bg-surface-card border border-default rounded-full shadow-md text-secondary hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={16} />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={async (e) => {
                  if (e.target.files && e.target.files[0] && user) {
                    setIsSaving(true);
                    setSaveMessage({ text: '', type: '' });
                    
                    try {
                      const dp = getDataProvider();
                      const res = await dp.uploadAvatar(user.id, e.target.files[0]);
                      
                      if (res.success && res.data) {
                        updateUser({ avatar_url: res.data });
                        setSaveMessage({ text: 'تم تحديث الصورة الشخصية بنجاح', type: 'success' });
                      } else {
                        setSaveMessage({ text: res.error || 'حدث خطأ أثناء رفع الصورة', type: 'error' });
                      }
                    } catch (err: any) {
                      setSaveMessage({ text: err.message || 'حدث خطأ', type: 'error' });
                    } finally {
                      setIsSaving(false);
                      setTimeout(() => setSaveMessage({ text: '', type: '' }), 3000);
                    }
                  }
                }}
              />
            </div>
            <h2 className="heading-3 mb-1">{user.full_name}</h2>
            <p className="text-secondary text-sm mb-3">{user.job_title}</p>
            <span className={`badge ${
              user.role === 'admin' ? 'badge-error' : 
              user.role === 'department_head' ? 'badge-warning' : 'badge-success'
            }`}>
              {t(`roles.${user.role}`)}
            </span>
          </div>

          <div className="bg-surface-card border border-default rounded-xl p-6">
            <h3 className="font-semibold mb-4 text-sm flex items-center gap-2">
              <ShieldX size={16} className="text-error" /> {t('profile.security')}
            </h3>
            <button className="btn btn-outline w-full justify-start mb-3">
              <KeyRound size={16} /> {t('profile.changePassword')}
            </button>
            <button className="btn btn-outline w-full justify-start text-error border-error/20 hover:bg-error/10 hover:border-error/40">
               {t('profile.logoutAll')}
            </button>
          </div>
        </div>

        {/* Right Col: Form */}
        <div className="lg:col-span-2">
          <div className="bg-surface-card border border-default rounded-xl p-6 sm:p-8 relative">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-light">
              <h2 className="heading-3 m-0">{t('profile.personalInfo')}</h2>
              <button 
                className={`btn btn-sm ${isEditing ? 'btn-ghost text-error' : 'btn-secondary'}`}
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? t('common.cancel') : t('common.edit')}
              </button>
            </div>

            {saveMessage.text && (
              <div className={`p-3 mb-6 rounded-md text-sm ${saveMessage.type === 'success' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
                {saveMessage.text}
              </div>
            )}

            <form className="flex flex-col gap-5" onSubmit={handleSave}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-secondary">الاسم الكامل</label>
                  <div className="relative">
                    <User size={16} className="absolute top-1/2 right-3 -translate-y-1/2 text-tertiary" />
                    <input 
                      type="text" 
                      className="input w-full pr-10" 
                      value={formData.fullName}
                      onChange={e => setFormData({...formData, fullName: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-secondary">المسمى الوظيفي</label>
                  <input 
                    type="text" 
                    className="input w-full" 
                    value={formData.jobTitle}
                    onChange={e => setFormData({...formData, jobTitle: e.target.value})}
                    disabled={!isEditing}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-secondary">البريد الإلكتروني</label>
                  <div className="relative">
                    <Mail size={16} className="absolute top-1/2 right-3 -translate-y-1/2 text-tertiary" />
                    <input 
                      type="email" 
                      className="input w-full pr-10 ltr text-left" 
                      value={formData.email}
                      dir="ltr"
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-secondary">رقم الجوال</label>
                  <div className="relative">
                    <Phone size={16} className="absolute top-1/2 right-3 -translate-y-1/2 text-tertiary" />
                    <input 
                      type="tel" 
                      className="input w-full pr-10 ltr text-left" 
                      value={formData.phone}
                      dir="ltr"
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="mt-4 pt-4 border-t border-light flex justify-end gap-3">
                  <button type="button" className="btn btn-ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>
                    {t('common.cancel')}
                  </button>
                  <button type="submit" className="btn btn-primary min-w-[120px]" disabled={isSaving}>
                    {isSaving ? <Loader2 size={18} className="animate-spin" /> : t('profile.saveChanges')}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
