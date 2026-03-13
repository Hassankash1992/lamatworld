'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/components/providers/AuthProvider';
import { 
  BookOpen, Folder, FileText, Search, Plus, 
  ChevronLeft, ArrowRight, ExternalLink, Download, Calendar as CalendarIcon
} from 'lucide-react';

// Mock Data structure for Knowledge Base
type DocCategory = {
  id: string;
  name: string;
  icon: string;
  count: number;
};

type DocArticle = {
  id: string;
  categoryId: string;
  title: string;
  excerpt: string;
  content: string;
  updatedAt: string;
  author: string;
};

const MOCK_CATEGORIES: DocCategory[] = [
  { id: 'hr', name: 'الموارد البشرية والسياسات', icon: '👥', count: 12 },
  { id: 'tech', name: 'الأدلة التقنية والبرمجية', icon: '💻', count: 24 },
  { id: 'onboarding', name: 'دليل الموظف الجديد', icon: '🚀', count: 8 },
  { id: 'marketing', name: 'الهوية البصرية والتسويق', icon: '🎨', count: 5 },
];

const MOCK_ARTICLES: DocArticle[] = [
  { id: 'a1', categoryId: 'hr', title: 'سياسة الإجازات السنوية والمغادرات', excerpt: 'دليل شامل لطلب الإجازات والمغادرات وكيفية احتساب الرصيد السنوي.', content: '# سياسة الإجازات...\n\nيحق لكل موظف 30 يوم إجازة مدفوعة الأجر.', updatedAt: '2023-10-15', author: 'إدارة الموارد' },
  { id: 'a2', categoryId: 'onboarding', title: 'خطوات استلام العهدة التقنية', excerpt: 'ما الذي يجب أن تفعله في يومك الأول؟ وكيف تستلم جهازك وحساباتك.', content: 'مرحباً بك في مجتمع لمات...', updatedAt: '2023-11-01', author: 'قسم الـ IT' },
  { id: 'a3', categoryId: 'tech', title: 'دليل استخدام منصة إدارة المشاريع (لمات)', excerpt: 'شرح مفصل لكيفية استخدام نظام لمات الداخلي بكفاءة.', content: 'هذا النظام مبني لتسهيل حياتك...', updatedAt: '2024-01-20', author: 'فريق التطوير' },
  { id: 'a4', categoryId: 'hr', title: 'لائحة العقوبات والمخالفات', excerpt: 'اللوائح الداخلية للالتزام بمواعيد العمل وأخلاقيات المهنة.', content: 'يرجى الالتزام التام بـ...', updatedAt: '2023-05-10', author: 'إدارة الموارد' },
];

export default function KnowledgeBasePage() {
  const { t, isRTL } = useTranslation();
  const { user } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeArticle, setActiveArticle] = useState<DocArticle | null>(null);

  // Handlers
  const handleCategoryClick = (categoryId: string) => {
    setActiveCategory(categoryId);
    setActiveArticle(null);
  };

  const handleArticleClick = (article: DocArticle) => {
    setActiveArticle(article);
  };

  const clearSelection = () => {
    if (activeArticle) {
      setActiveArticle(null);
    } else if (activeCategory) {
      setActiveCategory(null);
    }
  };

  // Filter Logic
  const filteredArticles = MOCK_ARTICLES.filter(article => {
    const matchesCategory = activeCategory ? article.categoryId === activeCategory : true;
    const matchesSearch = searchQuery ? 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) 
      : true;
    
    // If searching globally (no specific category selected), show matches across all
    if (searchQuery && !activeCategory) {
      return matchesSearch;
    }
    
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="docs-page w-full flex flex-col gap-6 animate-fade-in pb-10">
      
      {/* Header */}
      <div className="page-header flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-l from-brand-600/5 to-transparent p-6 rounded-2xl border border-brand-500/20 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3"></div>
        <div className="relative z-10">
          <h1 className="heading-1 flex items-center gap-3 text-brand-700">
            <BookOpen size={36} className="text-brand drop-shadow-sm" />
            {isRTL ? 'مركز المعرفة والوثائق' : 'Knowledge Base & Docs'}
          </h1>
          <p className="text-secondary mt-2 max-w-2xl text-sm leading-relaxed">
            المكتبة الشاملة لسياسات العمل، الأدلة الإرشادية، وقواعد المعرفة الخاصة بفريق لمات. كل ما تحتاجه للعمل بكفاءة موجود هنا.
          </p>
        </div>
        
        {user?.role === 'admin' && (
          <button className="btn btn-primary flex items-center gap-2 whitespace-nowrap shadow-md hover:shadow-brand-500/30 transition-all hover:-translate-y-0.5 relative z-10">
            <Plus size={18} /> {isRTL ? 'مستند جديد' : 'New Document'}
          </button>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Sidebar / Categories (Hidden if reading an article on mobile, typically) */}
        {(!activeArticle || window.innerWidth > 1024) && (
          <div className="w-full lg:w-80 flex flex-col gap-4 flex-shrink-0">
            <div className="relative">
              <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-tertiary" />
              <input 
                type="text"
                placeholder={isRTL ? 'ابحث في الوثائق...' : 'Search docs...'}
                className="input w-full pr-11 py-3 font-medium bg-surface-card border-default"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="bg-surface-card border border-default rounded-xl overflow-hidden shadow-sm p-2">
              <h3 className="text-xs font-bold text-tertiary uppercase tracking-wider px-3 mb-2 mt-2">
                {isRTL ? 'التصنيفات والمجلدات' : 'Categories'}
              </h3>
              
              <button 
                className={`w-full text-start px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${!activeCategory && !searchQuery ? 'bg-brand-50 text-brand-700 font-bold' : 'text-secondary hover:bg-surface-hover hover:text-primary font-medium'}`}
                onClick={() => handleCategoryClick('')}
              >
                <Folder size={18} className={!activeCategory && !searchQuery ? 'text-brand' : 'text-tertiary'} />
                {isRTL ? 'جميع المستندات' : 'All Documents'}
              </button>
              
              {MOCK_CATEGORIES.map(cat => (
                <button 
                  key={cat.id}
                  className={`w-full text-start px-3 py-2.5 rounded-lg flex items-center gap-3 transition-all duration-300 ${activeCategory === cat.id ? 'bg-brand-50 text-brand-700 font-bold shadow-sm' : 'text-secondary hover:bg-surface-hover hover:text-primary font-medium hover:pl-4 hover:pr-2'}`}
                  onClick={() => handleCategoryClick(cat.id)}
                >
                  <span className={`text-xl transition-transform duration-300 ${activeCategory === cat.id ? 'scale-110' : 'scale-100'}`}>{cat.icon}</span>
                  <span className="flex-1 truncate">{cat.name}</span>
                  <span className={`border text-[10px] px-2 py-0.5 rounded-full font-bold transition-colors ${activeCategory === cat.id ? 'bg-brand-100 border-brand-200 text-brand-700' : 'bg-surface border-light text-tertiary'}`}>
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Article View OR Article List */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* List View */}
          {!activeArticle && (
            <div className="bg-surface-card border border-default rounded-xl shadow-sm p-6 animate-fade-in flex-1">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-light">
                <h2 className="heading-3 m-0">
                  {searchQuery ? (isRTL ? 'نتائج البحث' : 'Search Results') : 
                   activeCategory ? MOCK_CATEGORIES.find(c => c.id === activeCategory)?.name : 
                   (isRTL ? 'أحدث المستندات' : 'Recent Documents')}
                </h2>
                <span className="text-sm font-semibold text-tertiary">{filteredArticles.length} مستند</span>
              </div>
              
              {filteredArticles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredArticles.map(article => (
                    <div 
                      key={article.id}
                      className="group border border-light rounded-2xl p-6 hover:border-brand-300 hover:shadow-xl transition-all duration-300 cursor-pointer bg-surface-card hover:-translate-y-1 hover:bg-white dark:hover:bg-brand-900/10 flex flex-col h-full relative overflow-hidden"
                      onClick={() => handleArticleClick(article)}
                    >
                      {/* Decorative top border */}
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-400 to-brand-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2 text-xs font-bold text-brand-700 bg-brand-50 border border-brand-100 px-2.5 py-1 rounded-md shadow-sm">
                          <FileText size={14} className="text-brand-500" />
                          {MOCK_CATEGORIES.find(c => c.id === article.categoryId)?.name}
                        </div>
                        <div className="w-8 h-8 rounded-full bg-surface border border-light flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all text-brand-500 transform translate-x-2 group-hover:translate-x-0">
                          <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
                        </div>
                      </div>
                      <h4 className="font-bold text-primary text-xl mb-2 group-hover:text-brand-600 transition-colors line-clamp-2 leading-tight">
                        {article.title}
                      </h4>
                      <p className="text-secondary text-sm line-clamp-3 mb-6 flex-1 leading-relaxed">
                        {article.excerpt}
                      </p>
                      
                      <div className="flex items-center justify-between text-xs text-tertiary mt-auto pt-4 border-t border-light/60 font-medium">
                        <span className="flex items-center gap-1.5"><CalendarIcon size={14} className="opacity-70" /> {article.updatedAt}</span>
                        <span className="flex items-center gap-1.5"><div className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-[10px]">{article.author.charAt(0)}</div> {article.author}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-tertiary gap-4">
                  <Search size={48} className="opacity-20" />
                  <p className="text-lg font-medium">لا توجد مستندات تطابق بحثك</p>
                </div>
              )}
            </div>
          )}

          {/* Single Article View */}
          {activeArticle && (
            <div className="bg-surface-card border border-default rounded-xl shadow-sm animate-slide-up flex flex-col flex-1 overflow-hidden">
              <div className="bg-surface-hover border-b border-light px-6 py-4 flex items-center gap-4 sticky top-0 z-10">
                <button 
                  className="btn btn-secondary btn-sm flex items-center gap-1 border-none shadow-none text-tertiary hover:text-primary hover:bg-surface-card"
                  onClick={clearSelection}
                >
                  <ArrowRight size={16} /> العودة للقائمة
                </button>
                <div className="h-4 w-[1px] bg-light"></div>
                <div className="text-sm font-bold text-tertiary flex items-center gap-2 flex-1 truncate">
                  <Folder size={14} /> 
                  {MOCK_CATEGORIES.find(c => c.id === activeArticle.categoryId)?.name}
                </div>
                
                <div className="flex items-center gap-2">
                  <button className="p-2 text-tertiary hover:text-brand hover:bg-brand-50 rounded-lg transition-colors" title="تحميل كمستند PDF">
                    <Download size={18} />
                  </button>
                  <button className="p-2 text-tertiary hover:text-brand hover:bg-brand-50 rounded-lg transition-colors" title="فتح في نافذة جديدة">
                    <ExternalLink size={18} />
                  </button>
                </div>
              </div>
              
              <div className="p-8 md:p-12 mb-auto max-w-4xl mx-auto w-full">
                <h1 className="text-3xl md:text-4xl font-black text-primary mb-6 leading-tight font-arabic">
                  {activeArticle.title}
                </h1>
                
                <div className="flex items-center gap-4 text-sm text-tertiary font-medium mb-10 pb-6 border-b border-light">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold">
                      {activeArticle.author.substring(0, 1)}
                    </div>
                    <span>{activeArticle.author}</span>
                  </div>
                  <span className="w-1 h-1 rounded-full bg-light"></span>
                  <span>آخر تحديث: {new Date(activeArticle.updatedAt).toLocaleDateString('ar-SA')}</span>
                </div>
                
                <div className="prose prose-brand max-w-none text-secondary leading-relaxed font-arabic">
                  {/* Since we don't have a real markdown renderer in this mock, we just output text preserving whitespace */}
                  <div className="whitespace-pre-wrap text-lg">
                    {activeArticle.content}
                    
                    <br/><br/><br/>
                    <div className="p-6 bg-info/10 border border-info/20 rounded-xl text-info-700 font-medium">
                      هذا مجرد نص تجريبي يعرض الواجهة الخاصة بمركز المعرفة. في التطبيق الفعلي، سيتم جلب المحتوى من قاعدة البيانات وتقديمه باستخدام محرر نصوص غني (Rich Text) أو Markdown.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
        </div>
      </div>

    </div>
  );
}
