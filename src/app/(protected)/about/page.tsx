'use client';

import React from 'react';
import { useTranslation } from '@/lib/i18n';
import {
  Shield,
  Users,
  Target,
  Zap,
  Globe,
  BarChart3,
  CheckCircle2,
  Star,
  Layers,
  Lock,
  Bell,
  Sparkles,
} from 'lucide-react';

const features = [
  { icon: Shield, title: 'أمان متقدم', desc: 'حماية شاملة للبيانات مع صلاحيات دقيقة وسجل مراقبة كامل', color: '#6c5ce7' },
  { icon: Users, title: 'إدارة الفرق', desc: 'هيكلة الأقسام وتعيين المدراء والموظفين بمرونة تامة', color: '#3b82f6' },
  { icon: Target, title: 'أهداف ومراحل', desc: 'تتبع الأهداف الاستراتيجية عبر مراحل قابلة للفتح والتقدم', color: '#10b981' },
  { icon: Zap, title: 'إنتاجية عالية', desc: 'إدارة المهام والمشاريع بتدفقات عمل ذكية ومتابعة دقيقة', color: '#f59e0b' },
  { icon: Globe, title: 'عربي وإنجليزي', desc: 'واجهة عربية أولاً مع دعم كامل للغة الإنجليزية و RTL', color: '#8b5cf6' },
  { icon: BarChart3, title: 'تحليلات وتقارير', desc: 'لوحة تحكم ذكية مع إحصائيات فورية لكل مستوى إداري', color: '#ec4899' },
  { icon: CheckCircle2, title: 'نظام الموافقات', desc: 'آلية مراجعة واعتماد المهام قبل منح النقاط', color: '#14b8a6' },
  { icon: Star, title: 'نقاط ومكافآت', desc: 'نظام تحفيز أنيق يتتبع الإنجازات ويكافئ التميز', color: '#f97316' },
  { icon: Layers, title: 'مشاريع متكاملة', desc: 'ربط المهام بالمشاريع والأهداف لرؤية شاملة للتقدم', color: '#6366f1' },
  { icon: Lock, title: 'صلاحيات دقيقة', desc: 'ثلاث مستويات وصول: مدير النظام، رئيس القسم، موظف', color: '#ef4444' },
  { icon: Bell, title: 'إشعارات ذكية', desc: 'تنبيهات فورية للمهام والموافقات والتحديثات المهمة', color: '#0ea5e9' },
  { icon: Sparkles, title: 'عادات يومية', desc: 'متابعة العادات المهنية اليومية مع تتبع الاستمرارية', color: '#a855f7' },
];

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="about-page max-w-5xl mx-auto w-full flex flex-col gap-8">
      {/* Hero Section */}
      <section className="text-center py-12 px-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-sm font-medium mb-6">
          <Sparkles size={16} />
          منصة داخلية متكاملة
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-primary mb-4" style={{ lineHeight: 1.4 }}>
          عالم <span className="text-brand-500">لمات</span>
        </h1>
        <p className="text-secondary text-lg max-w-2xl mx-auto leading-relaxed">
          منصة عمليات داخلية ذكية صُممت خصيصاً لفريق لمات. تجمع بين إدارة المهام والمشاريع والأقسام والأهداف والنقاط في مكان واحد أنيق وآمن.
        </p>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              className="bg-surface-card border border-default rounded-xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{ backgroundColor: `${feature.color}15`, color: feature.color }}
              >
                <Icon size={24} />
              </div>
              <h3 className="font-bold text-primary mb-2">{feature.title}</h3>
              <p className="text-secondary text-sm leading-relaxed">{feature.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Vision Section */}
      <section className="bg-surface-card border border-default rounded-xl p-8 text-center">
        <h2 className="heading-3 mb-4">رؤيتنا</h2>
        <p className="text-secondary max-w-2xl mx-auto leading-relaxed">
          نؤمن أن الإنتاجية الحقيقية تبدأ من الوضوح والتنظيم. عالم لمات ليس مجرد أداة إدارة مهام — بل منظومة متكاملة تمكّن كل فرد في الفريق من فهم دوره، تتبع إنجازاته، والمساهمة في تحقيق أهداف الشركة بثقة ومسؤولية.
        </p>
      </section>

      {/* Tech Stack */}
      <section className="bg-surface-card border border-default rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-light bg-surface-hover">
          <h2 className="font-bold text-primary">البنية التقنية</h2>
        </div>
        <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { name: 'Next.js', desc: 'إطار العمل' },
            { name: 'TypeScript', desc: 'الأمان البرمجي' },
            { name: 'React', desc: 'واجهة المستخدم' },
            { name: 'Supabase', desc: 'قاعدة البيانات' },
          ].map((tech) => (
            <div key={tech.name} className="text-center p-4 rounded-lg bg-surface-hover">
              <p className="font-bold text-brand-500 text-sm">{tech.name}</p>
              <p className="text-xs text-tertiary mt-1">{tech.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <div className="text-center py-6 text-sm text-tertiary">
        صُنع بـ 💜 لفريق لمات — {new Date().getFullYear()}
      </div>
    </div>
  );
}
