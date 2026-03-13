'use client';

import React, { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import { Settings, Globe, Moon, Sun, Bell, MonitorSmartphone, Shield, Key, Volume2, VolumeX, Loader2, CheckCircle2, Users, Edit2, Check, X } from 'lucide-react';
import type { User, Department, DepartmentMember } from '@/types';

type SettingsTab = 'appearance' | 'notifications' | 'privacy' | 'api' | 'users';

export default function SettingsPage() {
  const { t, language, setLanguage } = useTranslation();
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
  const [notifSettings, setNotifSettings] = useState({
    newTask: true,
    approval: true,
    goalComplete: false,
    weeklyReport: true,
    sound: true,
  });
  
  const { user } = useAuth();
  const [toastMessage, setToastMessage] = useState<{text: string, type: 'success'|'error'} | null>(null);
  const [isSavingPass, setIsSavingPass] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  // Users Management State
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [deptMembers, setDeptMembers] = useState<DepartmentMember[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserForm, setEditUserForm] = useState({ role: '', department_id: '' });

  const isAdmin = user?.role === 'admin' || user?.role === 'department_head';

  React.useEffect(() => {
    if (activeTab === 'users' && isAdmin) {
      loadManagementData();
    }
  }, [activeTab, isAdmin]);

  const loadManagementData = async () => {
    setIsLoadingUsers(true);
    const dp = getDataProvider();
    const [u, d, m] = await Promise.all([
      dp.getUsers(),
      dp.getDepartments(),
      dp.getAllDepartmentMembers()
    ]);
    setAllUsers(u);
    setDepartments(d);
    setDeptMembers(m);
    setIsLoadingUsers(false);
  };

  const handleSaveUserEdit = async (userId: string) => {
    const dp = getDataProvider();
    await dp.updateUser(userId, { role: editUserForm.role as any });
    await dp.setDepartmentMember(userId, editUserForm.department_id);
    await loadManagementData();
    setEditingUserId(null);
    showToast('تم تحديث بيانات الموظف بنجاح');
  };

  const showToast = (text: string, type: 'success'|'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const tabs = [
    { id: 'appearance' as const, label: 'المظهر وعرض النظام', icon: <MonitorSmartphone size={18} /> },
    { id: 'notifications' as const, label: 'الإشعارات والتنبيهات', icon: <Bell size={18} /> },
    { id: 'privacy' as const, label: 'الخصوصية والأمان', icon: <Shield size={18} /> },
    { id: 'api' as const, label: 'إدارة الوصول (APIs)', icon: <Key size={18} /> },
    ...(isAdmin ? [{ id: 'users' as const, label: 'إدارة الموظفين', icon: <Users size={18} /> }] : []),
  ];

  const toggleNotif = async (key: keyof typeof notifSettings) => {
    const newSettings = { ...notifSettings, [key]: !notifSettings[key] };
    setNotifSettings(newSettings);
    if (user) {
      await getDataProvider().updateNotificationSettings(user.id, newSettings);
      showToast('تم حفظ تفضيلات الإشعارات');
    }
  };

  const handlePasswordChange = async () => {
    if (!user) return;
    setIsSavingPass(true);
    const res = await getDataProvider().updatePassword(user.id, 'old', 'new');
    setIsSavingPass(false);
    if (res.success) showToast('تم تغيير كلمة المرور بنجاح (محاكاة)');
    else showToast('حدث خطأ أثناء تغيير كلمة المرور', 'error');
  };

  const handleLogoutDevices = async () => {
    if (!user) return;
    setIsLoggingOut(true);
    const res = await getDataProvider().logoutAllDevices(user.id);
    setIsLoggingOut(false);
    if (res.success) showToast('تم تسجيل الخروج من جميع الأجهزة (محاكاة)');
  };

  const ToggleSwitch = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
    <div onClick={onToggle} className={`w-11 h-6 rounded-full relative cursor-pointer transition-colors ${on ? 'bg-brand-500' : 'bg-gray-400 dark:bg-gray-600'}`}>
      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${on ? 'left-1' : 'right-1'}`} />
    </div>
  );

  return (
    <div className="settings-page max-w-4xl mx-auto w-full flex flex-col gap-6">
      <div className="page-header relative">
        <h1 className="heading-2 flex items-center gap-3">
          <Settings className="text-brand" />
          {t('sidebar.settings')}
        </h1>
        
        {/* Toast Notification */}
        {toastMessage && (
          <div className={`absolute top-0 right-0 left-0 md:left-auto md:w-max px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in z-50 ${
            toastMessage.type === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-error/10 text-error border border-error/20'
          }`}>
            {toastMessage.type === 'success' ? <CheckCircle2 size={16} /> : <Shield size={16} />}
            <span className="font-medium text-sm">{toastMessage.text}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors whitespace-nowrap text-sm ${
                activeTab === tab.id
                  ? 'bg-brand-50 text-brand-600 dark:bg-brand-900/20 dark:text-brand-400'
                  : 'text-secondary hover:bg-surface-hover'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="lg:col-span-3 flex flex-col gap-6">
          {/* ── Appearance Tab ── */}
          {activeTab === 'appearance' && (
            <>
              <section className="bg-surface-card border border-default rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-light bg-surface-hover">
                  <h2 className="font-bold text-primary flex items-center gap-2">
                    <Sun size={18} className="text-warning" /> المظهر والسمة
                  </h2>
                </div>
                <div className="p-6 flex flex-col sm:flex-row gap-6">
                  <div
                    className={`flex-1 border-2 rounded-xl p-4 cursor-pointer text-center transition-all ${!isDark ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10' : 'border-default hover:border-brand-300'}`}
                    onClick={() => isDark && toggleTheme()}
                  >
                    <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-3 flex items-center justify-center text-gray-800 shadow-inner">
                      <Sun size={24} />
                    </div>
                    <h3 className="font-semibold text-sm">الوضع الفاتح</h3>
                  </div>
                  <div
                    className={`flex-1 border-2 rounded-xl p-4 cursor-pointer text-center transition-all ${isDark ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10' : 'border-default hover:border-brand-300'}`}
                    onClick={() => !isDark && toggleTheme()}
                  >
                    <div className="w-16 h-16 bg-gray-800 rounded-full mx-auto mb-3 flex items-center justify-center text-gray-100 shadow-inner">
                      <Moon size={24} />
                    </div>
                    <h3 className="font-semibold text-sm">الوضع الداكن</h3>
                  </div>
                </div>
              </section>

              <section className="bg-surface-card border border-default rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-light bg-surface-hover">
                  <h2 className="font-bold text-primary flex items-center gap-2">
                    <Globe size={18} className="text-info" /> لغة النظام
                  </h2>
                </div>
                <div className="p-6">
                  <div className="flex flex-col gap-3">
                    <label className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${language === 'ar' ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10' : 'border-default hover:border-brand-300'}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold">ع</div>
                        <span className="font-medium">العربية (Arabic)</span>
                      </div>
                      <input type="radio" name="lang" className="w-4 h-4 text-brand-600" checked={language === 'ar'} onChange={() => setLanguage('ar')} />
                    </label>
                    <label className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${language === 'en' ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10' : 'border-default hover:border-brand-300'}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold">En</div>
                        <span className="font-medium">English</span>
                      </div>
                      <input type="radio" name="lang" className="w-4 h-4 text-brand-600" checked={language === 'en'} onChange={() => setLanguage('en')} />
                    </label>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* ── Notifications Tab ── */}
          {activeTab === 'notifications' && (
            <section className="bg-surface-card border border-default rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-light bg-surface-hover">
                <h2 className="font-bold text-primary flex items-center gap-2">
                  <Bell size={18} className="text-brand" /> إشعارات البريد الإلكتروني
                </h2>
              </div>
              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm">تنبيهات المهام الجديدة</h4>
                    <p className="text-xs text-secondary mt-1">إرسال بريد عند إسناد مهمة جديدة لي</p>
                  </div>
                  <ToggleSwitch on={notifSettings.newTask} onToggle={() => toggleNotif('newTask')} />
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-light">
                  <div>
                    <h4 className="font-semibold text-sm">إشعارات الاعتماد</h4>
                    <p className="text-xs text-secondary mt-1">تنبيه عند اعتماد مهمة ومكافأة بالنقاط</p>
                  </div>
                  <ToggleSwitch on={notifSettings.approval} onToggle={() => toggleNotif('approval')} />
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-light">
                  <div>
                    <h4 className="font-semibold text-sm">إتمام الأهداف</h4>
                    <p className="text-xs text-secondary mt-1">إشعار عند إتمام هدف أو مرحلة</p>
                  </div>
                  <ToggleSwitch on={notifSettings.goalComplete} onToggle={() => toggleNotif('goalComplete')} />
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-light">
                  <div>
                    <h4 className="font-semibold text-sm">التقرير الأسبوعي</h4>
                    <p className="text-xs text-secondary mt-1">ملخص أسبوعي بالإنجازات والنقاط</p>
                  </div>
                  <ToggleSwitch on={notifSettings.weeklyReport} onToggle={() => toggleNotif('weeklyReport')} />
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-light">
                  <div>
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      {notifSettings.sound ? <Volume2 size={14} /> : <VolumeX size={14} />}
                      صوت الإشعارات
                    </h4>
                    <p className="text-xs text-secondary mt-1">تشغيل صوت عند وصول إشعار جديد</p>
                  </div>
                  <ToggleSwitch on={notifSettings.sound} onToggle={() => toggleNotif('sound')} />
                </div>
              </div>
            </section>
          )}

          {/* ── Privacy Tab ── */}
          {activeTab === 'privacy' && (
            <section className="bg-surface-card border border-default rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-light bg-surface-hover">
                <h2 className="font-bold text-primary flex items-center gap-2">
                  <Shield size={18} className="text-success" /> الخصوصية والأمان
                </h2>
              </div>
              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between p-4 bg-surface-hover rounded-lg">
                  <div>
                    <h4 className="font-semibold text-sm">المصادقة الثنائية (2FA)</h4>
                    <p className="text-xs text-secondary mt-1">طبقة حماية إضافية لحسابك</p>
                  </div>
                  <span className="badge badge-warning text-xs">قريباً</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-surface-hover rounded-lg">
                  <div>
                    <h4 className="font-semibold text-sm">سجل الدخول</h4>
                    <p className="text-xs text-secondary mt-1">عرض سجل عمليات تسجيل الدخول</p>
                  </div>
                  <button className="btn btn-secondary btn-sm">عرض السجل</button>
                </div>
                <div className="flex items-center justify-between p-4 bg-surface-hover rounded-lg">
                  <div>
                    <h4 className="font-semibold text-sm">تغيير كلمة المرور</h4>
                    <p className="text-xs text-secondary mt-1">آخر تغيير: منذ 30 يوم</p>
                  </div>
                  <button 
                    className="btn btn-primary btn-sm flex items-center gap-2 min-w-[100px] justify-center"
                    onClick={handlePasswordChange}
                    disabled={isSavingPass}
                  >
                    {isSavingPass ? <Loader2 size={16} className="animate-spin" /> : 'تغيير'}
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-error/5 border border-error/20 rounded-lg">
                  <div>
                    <h4 className="font-semibold text-sm text-error">تسجيل خروج من الأجهزة</h4>
                    <p className="text-xs text-secondary mt-1">إنهاء جميع الجلسات النشطة</p>
                  </div>
                  <button 
                    className="btn btn-sm border-error/30 text-error hover:bg-error/10 min-w-[100px] justify-center"
                    onClick={handleLogoutDevices}
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut ? <Loader2 size={16} className="animate-spin" /> : 'تنفيذ'}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ── API Tab ── */}
          {activeTab === 'api' && (
            <section className="bg-surface-card border border-default rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-light bg-surface-hover">
                <h2 className="font-bold text-primary flex items-center gap-2">
                  <Key size={18} className="text-warning" /> إدارة الوصول (APIs)
                </h2>
              </div>
              <div className="p-6 space-y-5">
                <div className="p-4 bg-surface-hover rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm">مفتاح API الخاص بك</h4>
                    <span className="badge badge-success text-xs">نشط</span>
                  </div>
                  <div className="flex gap-2">
                    <input type="password" value="lmt_sk_xxxx_xxxx_xxxx_xxxx" readOnly className="input flex-1 text-sm font-mono" dir="ltr" />
                    <button className="btn btn-secondary btn-sm">نسخ</button>
                  </div>
                  <p className="text-xs text-tertiary mt-2">آخر استخدام: منذ 3 أيام • الصلاحيات: قراءة + كتابة</p>
                </div>
                <div className="p-4 bg-surface-hover rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm">Webhooks</h4>
                    <span className="badge badge-warning text-xs">قريباً</span>
                  </div>
                  <p className="text-xs text-secondary">إرسال أحداث النظام لنقاط نهاية خارجية</p>
                </div>
              </div>
            </section>
          )}

          {/* ── Users Tab ── */}
          {activeTab === 'users' && isAdmin && (
            <section className="bg-surface-card border border-default rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-light bg-surface-hover">
                <h2 className="font-bold text-primary flex items-center gap-2">
                  <Users size={18} className="text-brand" /> إدارة الموظفين
                </h2>
              </div>
              <div className="p-6">
                {isLoadingUsers ? (
                  <div className="flex justify-center p-8"><Loader2 className="animate-spin text-brand" size={24} /></div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-12 gap-4 px-4 py-2 text-xs font-bold text-secondary border-b border-light">
                      <div className="col-span-4">الموظف</div>
                      <div className="col-span-3">القسم</div>
                      <div className="col-span-3">الدور</div>
                      <div className="col-span-2 text-center">الإجراءات</div>
                    </div>
                    {allUsers.map(u => {
                      const userDeptId = deptMembers.find(m => m.user_id === u.id)?.department_id;
                      const userDept = departments.find(d => d.id === userDeptId);
                      const isEditing = editingUserId === u.id;
                      
                      return (
                        <div key={u.id} className="grid grid-cols-12 gap-4 items-center px-4 py-3 bg-surface-hover rounded-lg border border-light">
                          <div className="col-span-4 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
                              {u.avatar_url ? <img src={u.avatar_url} className="w-full h-full rounded-full object-cover" alt="" /> : u.full_name[0]}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-sm font-semibold truncate text-primary">{u.full_name}</span>
                              <span className="text-xs text-tertiary truncate">{u.email}</span>
                            </div>
                          </div>
                          
                          <div className="col-span-3">
                            {isEditing ? (
                              <select 
                                value={editUserForm.department_id}
                                onChange={e => setEditUserForm({...editUserForm, department_id: e.target.value})}
                                className="w-full p-2 text-xs rounded bg-surface border border-light text-primary"
                              >
                                <option value="">بدون قسم</option>
                                {departments.map(d => (
                                  <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                              </select>
                            ) : (
                              <span className="text-sm text-secondary truncate block">{userDept ? userDept.name : 'بدون قسم'}</span>
                            )}
                          </div>
                          
                          <div className="col-span-3">
                            {isEditing ? (
                              <select 
                                value={editUserForm.role}
                                onChange={e => setEditUserForm({...editUserForm, role: e.target.value})}
                                className="w-full p-2 text-xs rounded bg-surface border border-light text-primary"
                              >
                                <option value="employee">موظف</option>
                                <option value="department_head">رئيس قسم</option>
                                <option value="admin">مدير نظام</option>
                              </select>
                            ) : (
                              <span className={`badge text-xs ${
                                u.role === 'admin' ? 'badge-error' : u.role === 'department_head' ? 'badge-warning' : 'badge-info'
                              }`}>
                                {u.role === 'admin' ? 'مدير نظام' : u.role === 'department_head' ? 'رئيس قسم' : 'موظف'}
                              </span>
                            )}
                          </div>
                          
                          <div className="col-span-2 flex justify-center gap-2">
                            {isEditing ? (
                              <>
                                <button onClick={() => setEditingUserId(null)} className="p-1.5 text-tertiary hover:text-error rounded bg-surface"><X size={14}/></button>
                                <button onClick={() => handleSaveUserEdit(u.id)} className="p-1.5 text-white bg-success hover:bg-success/80 rounded"><Check size={14}/></button>
                              </>
                            ) : (
                              <button 
                                onClick={() => {
                                  setEditingUserId(u.id);
                                  setEditUserForm({ role: u.role, department_id: userDeptId || '' });
                                }} 
                                className="p-1.5 text-brand hover:bg-brand-50 rounded bg-surface border border-light"
                              >
                                <Edit2 size={14}/>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
