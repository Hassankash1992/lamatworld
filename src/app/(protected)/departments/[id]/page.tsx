'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import { useDepartmentDetails } from '@/hooks/useDepartments';
import { getDataProvider } from '@/lib/data/provider';
import { ArrowRight, ArrowLeft, Users, Building2, Megaphone, Code2, Settings as SettingsIcon, Crown, Mail, Phone, Calendar, Edit2, Trash2, Loader2, Save } from 'lucide-react';
import ConfirmModal from '@/components/ui/ConfirmModal';

const iconMap: Record<string, React.ReactNode> = {
  'Megaphone': <Megaphone size={48} />,
  'Code2': <Code2 size={48} />,
  'Settings': <SettingsIcon size={48} />,
};

export default function DepartmentDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { t, isRTL } = useTranslation();
  const { department, members, heads, isLoading, error } = useDepartmentDetails(id);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [editForm, setEditForm] = React.useState({ name: '', description: '' });

  React.useEffect(() => {
    if (department) setEditForm({ name: department.name, description: department.description || '' });
  }, [department]);

  const handleDelete = async () => {
    if (!department) return;
    setIsDeleting(true);
    await getDataProvider().deleteDepartment(department.id);
    router.replace('/departments');
  };

  const handleSaveEdit = async () => {
    if (!department || !editForm.name.trim()) return;
    const res = await getDataProvider().updateDepartment(department.id, { name: editForm.name, description: editForm.description });
    if (res.success) {
      department.name = res.data!.name;
      department.description = res.data!.description;
      setIsEditing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="departments-page">
        <div className="skeleton" style={{ width: '100%', height: 120, borderRadius: '16px 16px 0 0' }} />
        <div className="dept-header-content">
          <div className="skeleton" style={{ width: 96, height: 96, borderRadius: 20, marginTop: -48 }} />
          <div style={{ flex: 1, paddingTop: 16 }}>
            <div className="skeleton" style={{ width: 250, height: 32, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: '60%', height: 20 }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !department) {
    return (
      <div className="empty-state">
        <Building2 size={48} className="text-error mb-4" />
        <h2 className="heading-2">تعذر تحميل القسم</h2>
        <p className="text-secondary mt-2">{error || 'القسم غير موجود'}</p>
        <button className="btn btn-primary mt-6" onClick={() => router.push('/departments')}>
          العودة للأقسام
        </button>
      </div>
    );
  }

  return (
    <div className="department-detail">
      {/* Back button */}
      <button 
        className="btn btn-ghost mb-4 flex items-center gap-2"
        onClick={() => router.push('/departments')}
      >
        {isRTL ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
        {t('common.back')}
      </button>

      {/* Header Profile */}
      <div 
        className="dept-header-banner"
        style={{ backgroundColor: department.color || 'var(--brand-500)' }}
      />
      <div className="dept-header-content">
        <div 
          className="dept-header-icon"
          style={{ color: department.color || 'var(--brand-500)' }}
        >
          {department.icon && iconMap[department.icon] ? iconMap[department.icon] : <Building2 size={48} />}
        </div>
        <div className="dept-header-info">
          <div className="flex justify-between items-start">
            <div className="flex-1 w-full">
              {isEditing ? (
                <div className="flex flex-col gap-3 mt-4 mb-2 max-w-xl">
                  <input 
                    type="text" 
                    className="input text-xl font-bold border-brand-500 bg-white/10 text-white placeholder:text-white/50" 
                    value={editForm.name}
                    onChange={e => setEditForm({...editForm, name: e.target.value})}
                    placeholder="اسم القسم"
                  />
                  <textarea 
                    className="input min-h-[80px] resize-none bg-white/10 text-white placeholder:text-white/50"
                    value={editForm.description}
                    onChange={e => setEditForm({...editForm, description: e.target.value})}
                    placeholder="وصف القسم..."
                  />
                  <div className="flex gap-2 justify-end mt-2">
                    <button className="btn btn-ghost btn-sm text-white hover:bg-white/20" onClick={() => setIsEditing(false)}>إلغاء</button>
                    <button className="btn bg-white text-brand-600 hover:bg-gray-100 btn-sm font-bold" onClick={handleSaveEdit} disabled={!editForm.name.trim()}>
                      <Save size={14} /> حفظ
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="heading-1">{department.name}</h1>
                  <p className="text-white/80 mt-2 max-w-2xl">{department.description || 'لا يوجد وصف لهذا القسم'}</p>
                </>
              )}
            </div>
            <div className="flex flex-col items-end gap-3 mt-4 md:mt-0 relative top-2">
              <div className="dept-tags flex justify-end">
                {department.tags?.map(tag => (
                  <span key={tag} className="badge bg-white/20 text-white border-0">{tag}</span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {!isEditing && (
                  <button className="btn btn-sm bg-white/20 hover:bg-white/30 text-white border-0" onClick={() => setIsEditing(true)}>
                    <Edit2 size={16} /> تعديل
                  </button>
                )}
                <button 
                  className="btn btn-sm bg-error/20 hover:bg-error/40 text-white border-0"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isDeleting}
                >
                  {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />} 
                  حذف
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="dept-details-grid">
        {/* Main Column */}
        <div className="dept-main-col">
          <section className="dept-section">
            <h2 className="heading-3 dept-section-title">
              <Users size={20} className="text-brand" />
              أعضاء القسم ({members.length})
            </h2>
            
            {members.length === 0 ? (
              <p className="text-secondary text-center py-8">{t('departments.noMembers')}</p>
            ) : (
              <div className="members-list">
                {members.map(member => (
                  <div key={member.id} className="member-item">
                    <div className="avatar">
                      {member.user.avatar_url ? (
                        <img src={member.user.avatar_url} alt={member.user.full_name} />
                      ) : (
                        member.user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2)
                      )}
                    </div>
                    <div className="member-info">
                      <span className="font-semibold text-primary">{member.user.full_name}</span>
                      <span className="text-xs text-tertiary">{member.user.job_title}</span>
                    </div>
                    <div className="flex gap-2">
                      <a href={`mailto:${member.user.email}`} className="btn btn-ghost btn-icon text-secondary">
                        <Mail size={16} />
                      </a>
                      {member.user.phone && (
                        <a href={`tel:${member.user.phone}`} className="btn btn-ghost btn-icon text-secondary">
                          <Phone size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar Column */}
        <div className="dept-sidebar-col">
          <section className="dept-section">
            <h2 className="heading-3 dept-section-title">
              <Crown size={20} className="text-warning" />
              قيادة القسم
            </h2>
            
            {heads.length === 0 ? (
              <p className="text-secondary text-sm">لم يتم تعيين رئيس للقسم بعد</p>
            ) : (
              <div className="members-list">
                {heads.map(head => (
                  <div key={head.id} className="member-item bg-warning-light border border-warning/20">
                    <div className="avatar bg-warning text-white">
                      {head.user.avatar_url ? (
                        <img src={head.user.avatar_url} alt={head.user.full_name} />
                      ) : (
                        head.user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2)
                      )}
                    </div>
                    <div className="member-info">
                      <span className="font-semibold">{head.user.full_name}</span>
                      <span className="text-xs opacity-80">{head.user.job_title}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="dept-section">
            <h2 className="heading-3 dept-section-title">
              <Calendar size={20} className="text-brand" />
              تفاصيل إضافية
            </h2>
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-secondary">تاريخ الإنشاء</span>
                <span className="font-medium">{new Date(department.created_at).toLocaleDateString('ar-SA')}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-secondary">الحالة</span>
                <span className={`badge ${department.status === 'active' ? 'badge-success' : 'badge-error'}`}>
                  {t(`common.${department.status}`)}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <ConfirmModal
          title="حذف القسم"
          message="هل أنت متأكد من حذف هذا القسم؟ لا يمكن التراجع عن هذا الإجراء."
          confirmText="حذف القسم"
          cancelText="إلغاء"
          isDangerous={true}
          isLoading={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}
