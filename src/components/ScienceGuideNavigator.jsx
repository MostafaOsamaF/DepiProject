"use client";
import React, { useState } from 'react';
import { 
  BookOpen, 
  Award, 
  AlertTriangle, 
  GraduationCap, 
  Search, 
  Sparkles, 
  CheckCircle2, 
  ChevronRight,
  Calculator,
  Briefcase,
  HelpCircle
} from 'lucide-react';

const QUICK_TOPICS = [
  {
    id: 'graduation',
    icon: GraduationCap,
    color: 'blue',
    title: 'متطلبات وساعات التخرج',
    badge: 'مادة (5)',
    page: 'ص 13',
    summary: '134 ساعة معتمدة للتخصص المنفرد | 140 ساعة للتخصص المزدوج | يشترط GPA لا يقل عن 2.00 (تقدير D) لنيل البكالوريوس.'
  },
  {
    id: 'gpa',
    icon: Calculator,
    color: 'emerald',
    title: 'جدول التقديرات ونقاط الـ GPA',
    badge: 'مادة (13)',
    page: 'ص 20',
    summary: 'A (4.00) ممتاز ≥90% | B+ (3.33) ج.جداً 80-85% | B (3.00) 75-80% | C+ (2.67) جيد 70-75% | D (2.00) مقبول 60-65% | F (0.0) راسب <60%.'
  },
  {
    id: 'honors',
    icon: Award,
    color: 'amber',
    title: 'شروط مرتبة الشرف',
    badge: 'مادة (14)',
    page: 'ص 21',
    summary: 'معدل تراكمي GPA من 3.60 إلى 4.00 عند التخرج + ألا يكون الطالب قد رسب في أي مقرر دراسي طوال دراسته + إتمام 60% على الأقل من المتطلبات بالكلية.'
  },
  {
    id: 'attendance',
    icon: AlertTriangle,
    color: 'rose',
    title: 'نسبة الغياب والحرمان (15%)',
    badge: 'مادة (12)',
    page: 'ص 19',
    summary: 'الدراسة نظامية ولا يجوز الانتساب. الحد الأقصى للغياب بدون عذر 15% من المحاضرات والدروس العملية، وبعدها ينذر الطالب ثم يحرم من الامتحان النهائي بتقدير محروم Ba (صفر).'
  },
  {
    id: 'departments',
    icon: Briefcase,
    color: 'purple',
    title: 'أقسام وبرامج الكلية (29 برنامجاً)',
    badge: 'مادة (1-2)',
    page: 'ص 9-11',
    summary: '17 تخصصاً منفرداً (كيمياء، حاسب، فيزياء حيوية، جيوفيزياء، ميكروبيولوجي...) + 12 تخصصاً مزدوجاً (كيمياء/حيوية، حاسب/رياضيات، فيزياء/كيمياء...).'
  },
  {
    id: 'training',
    icon: BookOpen,
    color: 'teal',
    title: 'التدريب الميداني ومشروع التخرج',
    badge: 'مادة (17)',
    page: 'ص 22',
    summary: 'تدريب صيفي إجباري للطلاب المنقولين من المستوى الثالث إلى الرابع لمدة 2 إلى 3 أسابيع في المصانع والشركات والمستشفيات، ويرتبط بمشروع التخرج.'
  }
];

export default function ScienceGuideNavigator({ onSelectQuestion }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState(QUICK_TOPICS[0]);

  const filteredTopics = QUICK_TOPICS.filter(t => 
    t.title.includes(searchQuery) || 
    t.summary.includes(searchQuery) || 
    t.badge.includes(searchQuery)
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-200 dark:border-sfe-blue/30 p-5 sm:p-6 space-y-5 shadow-sm dark:shadow-xl transition-colors text-right">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-700 dark:text-cyan-300 text-xs font-extrabold mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>النطاق التجريبي: دليل الطالب لكلية العلوم (جامعة عين شمس)</span>
          </div>
          <h3 className="font-black text-lg sm:text-xl text-slate-900 dark:text-white flex items-center gap-2">
            <span>مستكشف اللوائح والأقسام</span>
            <Sparkles className="w-4 h-4 text-cyan-500" />
          </h3>
        </div>

        {/* Search Input */}
        <div className="relative sm:w-64">
          <input
            type="text"
            placeholder="ابحث في مواد اللائحة..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-3 pr-9 py-2 rounded-xl text-xs bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-sfe-blue"
          />
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
        </div>
      </div>

      {/* Grid of Quick Topic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredTopics.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedTopic?.id === item.id;
          return (
            <div
              key={item.id}
              onClick={() => setSelectedTopic(item)}
              className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer text-right space-y-2 ${
                isSelected
                  ? 'bg-sfe-blue/5 dark:bg-sfe-blue/15 border-sfe-blue shadow-sm'
                  : 'bg-gray-50/70 dark:bg-slate-800/40 border-gray-200/80 dark:border-slate-800 hover:border-sfe-blue/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-sfe-blue/10 dark:bg-sfe-blue/20 flex items-center justify-center text-sfe-blue">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold">
                  <span className="text-sfe-blue font-mono">{item.page}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-gray-300">
                    {item.badge}
                  </span>
                </div>
              </div>

              <h4 className="font-extrabold text-xs text-slate-900 dark:text-white line-clamp-1">
                {item.title}
              </h4>

              <p className="text-[11px] text-slate-600 dark:text-gray-300 leading-relaxed line-clamp-2">
                {item.summary}
              </p>
            </div>
          );
        })}
      </div>

      {/* Selected Detail Banner & Question Trigger */}
      {selectedTopic && (
        <div className="p-4 rounded-2xl bg-gradient-to-l from-sfe-blue/10 to-transparent border border-sfe-blue/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-extrabold text-sfe-blue-dark dark:text-sfe-blue flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>نص معتمد من لائحة الساعات المعتمدة - {selectedTopic.badge} ({selectedTopic.page})</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-gray-200 font-medium">
              {selectedTopic.summary}
            </p>
          </div>

          {onSelectQuestion && (
            <button
              onClick={() => onSelectQuestion(`عايز تفاصيل أكتر عن ${selectedTopic.title} من دليل الكلية`)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sfe-blue hover:bg-sfe-blue-dark text-white font-bold text-xs transition cursor-pointer shrink-0 shadow-md"
            >
              <span>اسأل المساعد عن ده</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

    </div>
  );
}
