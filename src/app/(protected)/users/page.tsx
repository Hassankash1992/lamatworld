'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { getDataProvider } from '@/lib/data/provider';
import type { User, Department } from '@/types';
import { 
  Users, Shield, Settings2, Search, CheckCircle2, 
  Trash2, Plus, ArrowUpRight, Loader2, Edit3 
} from 'lucide-react';

export default function UserManagementPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  
  const [usersList, setUsersList] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [isEditing, setIsEditing] = useState<User | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const [allUsers, allDepts] = await Promise.all([
        dp.getUsers(),
        dp.getDepartments()
      ]);
      setUsersList(allUsers);
      setDepartments(allDepts);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') fetchData();
  }, [user]);

  if (user?.role !== 'admin') return null;

  const handleSave = async () => {
    if (!formData.full_name || !formData.email || !formData.role) return alert('يرجى ملء البيانات الأساسية');
    setIsSaving(true);
    try {
      const dp = getDataProvider();
      const res = await dp.updateUser(isEditing?.id === 'new' ? 'new' : isEditing!.id, formData);
      
      if (res.success) {
        setIsEditing(null);
        setFormData({});
        fetchData();
        alert('تم حفظ البيانات بنجاح');
      } else {
        alert(res.error || 'حدث خطأ أثناء الحفظ');
      }
    } catch(err: any) {
      alert(err.message || 'حدث خطأ غير متوقع');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredUsers = usersList.filter(u => 
    u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.job_title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="users-page w-full flex flex-col gap-6 animate-fade-in pb-10">
      
      <div className="page-header flex items-center justify-between bg-gradient-to-l from-brand-600/5 to-transparent p-6 rounded-2xl border border-brand-500/20 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3"></div>
        <h1 className="heading-2 flex items-center gap-3 relative z-10 text-brand-700">
          <Shield className="text-brand drop-shadow-sm" size={28} />
          إدارة الصلاحيات والمستخدمين
        </h1>
        <button 
          className="btn btn-primary flex items-center gap-2 relative z-10 shadow-md hover:shadow-brand-500/30 transition-all hover:-translate-y-0.5"
          onClick={() => {
            setFormData({ role: 'employee', status: 'active' });
            setIsEditing({ id: 'new' } as User); 
          }}
        >
          <Plus size={18} /> إضافة مستخدم جديد
        </button>
      </div>

      {isEditing && (
        <div className="bg-surface-card border border-brand-300 rounded-xl p-6 shadow-md animate-slide-up flex flex-col gap-4 mb-4">
          <h3 className="heading-3 border-b border-light pb-3">
            {isEditing.id === 'new' ? 'مستخدم جديد' : 'تعديل بيانات وصلاحيات المستخدم'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">الاسم الكامل</label>
              <input type="text" className="input" value={formData.full_name || ''} onChange={e => setFormData({...formData, full_name: e.target.value})} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">البريد الإلكتروني</label>
              <input type="email" className="input" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">المسمى الوظيفي</label>
              <input type="text" className="input" value={formData.job_title || ''} onChange={e => setFormData({...formData, job_title: e.target.value})} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">مستوى الصلاحية (Role)</label>
              <select className="input font-bold text-brand-600" value={formData.role || 'employee'} onChange={e => setFormData({...formData, role: e.target.value as any})}>
                <option value="admin">مدير نظام (Admin)</option>
                <option value="department_head">رئيس قسم (Head)</option>
                <option value="employee">موظف (Employee)</option>
                <option value="viewer">مراقب (Viewer) - مخصص</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-secondary">حالة الحساب</label>
              <select className="input" value={formData.status || 'active'} onChange={e => setFormData({...formData, status: e.target.value as any})}>
                <option value="active">نشط</option>
                <option value="inactive">غير نشط</option>
                <option value="suspended">موقوف</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-4">
            <button className="btn btn-secondary border-none" onClick={() => setIsEditing(null)}>إلغاء</button>
            <button className="btn btn-primary flex items-center gap-2 min-w-[100px] justify-center" onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : 'حفظ الصلاحيات'}
            </button>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-surface-card border border-default rounded-xl p-4 flex items-center justify-between shadow-sm">
        <div className="relative w-full max-w-md">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary" />
          <input
            type="text"
            placeholder="ابحث بالاسم، البريد، أو المسمى..."
            className="input w-full pr-9 pl-3"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-card border border-default rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-surface-hover/80 text-secondary text-xs uppercase border-b border-light">
              <tr>
                <th className="px-6 py-4 font-semibold">المستخدم</th>
                <th className="px-6 py-4 font-semibold">المسمى الوظيفي</th>
                <th className="px-6 py-4 font-semibold">الصلاحية (Role)</th>
                <th className="px-6 py-4 font-semibold">الحالة</th>
                <th className="px-6 py-4 font-semibold text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light">
              {isLoading ? (
                <tr><td colSpan={5} className="p-8 text-center text-secondary"><Loader2 className="animate-spin mx-auto" /></td></tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-surface-hover/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-700 font-black overflow-hidden border-2 border-brand-100 shadow-sm transition-transform hover:scale-110">
                          {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : u.full_name.substring(0, 2)}
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-primary group-hover:text-brand-600 transition-colors">{u.full_name}</p>
                          <p className="text-xs text-secondary font-medium mt-0.5">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-secondary font-medium">
                      {u.job_title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge border shadow-sm ${u.role === 'admin' ? 'badge-error bg-error-50 border-error-200' : u.role === 'department_head' ? 'badge-warning bg-warning-50 border-warning-200' : 'badge-info bg-info-50 border-info-200'}`}>
                        {u.role === 'admin' ? 'مدير نظام' : u.role === 'department_head' ? 'رئيس قسم' : 'موظف'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full w-fit ${u.status === 'active' ? 'text-success-700 bg-success-50 border border-success-200' : 'text-error-700 bg-error-50 border border-error-200'}`}>
                        <div className={`w-2 h-2 rounded-full ${u.status === 'active' ? 'bg-success animate-pulse' : 'bg-error'}`} />
                        {u.status === 'active' ? 'نشط' : u.status}
                      </span>
                    </td>
                     <td className="px-6 py-4 whitespace-nowrap text-center flex justify-center gap-2">
                        <button 
                          className="btn btn-sm btn-secondary flex items-center gap-1 hover:text-brand-600 hover:border-brand-200 hover:bg-brand-50"
                          onClick={() => { setFormData(u); setIsEditing(u); }}
                        >
                          تعديل <Edit3 size={14} />
                        </button>
                        <button 
                          className="btn btn-sm btn-ghost text-error hover:bg-error/10 hover:border-error/20 flex items-center gap-1"
                          onClick={async () => {
                            if (confirm('هل أنت متأكد من تعطيل هذا المستخدم؟')) {
                              const dp = getDataProvider();
                              await dp.deleteUser(u.id);
                              fetchData();
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                     </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-secondary">لا يوجد مستخدمين.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
