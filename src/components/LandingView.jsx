"use client";
import React from 'react';
import { Sparkles, Users, Target, Compass, ArrowLeft, QrCode, BookOpen, Microscope, ShieldCheck, Award, Zap, Atom } from 'lucide-react';

export default function LandingView({ onStartJourney }) {
  return (
    <div className="relative min-h-[calc(100vh-65px)] flex flex-col items-center justify-center p-4 text-center overflow-hidden bg-white dark:bg-[#080c16]">
      
      {/* Dynamic Background Effects */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 dark:bg-cyan-500/15 rounded-full blur-3xl pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 dark:bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sfe-blue/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Floating Science Badges */}
      <div className="absolute top-16 right-8 sm:right-24 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 shadow-lg text-xs font-bold text-cyan-600 dark:text-cyan-400 backdrop-blur-md animate-bounce duration-1000">
        <span>🧪 الكيمياء والتحاليل</span>
      </div>
      <div className="absolute top-28 left-8 sm:left-24 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 shadow-lg text-xs font-bold text-indigo-500 dark:text-indigo-400 backdrop-blur-md animate-bounce duration-700">
        <span>💻 علوم الحاسب والـ AI</span>
      </div>
      <div className="absolute bottom-24 right-12 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 shadow-lg text-xs font-bold text-emerald-500 dark:text-emerald-400 backdrop-blur-md animate-bounce duration-1200">
        <span>🧬 البيولوجي والوراثة</span>
      </div>
      <div className="absolute bottom-20 left-12 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 shadow-lg text-xs font-bold text-cyan-600 dark:text-cyan-400 backdrop-blur-md animate-bounce duration-900">
        <span>⚛️ الفيزياء والجيولوجيا</span>
      </div>

      <div className="max-w-3xl mx-auto space-y-8 relative z-10 py-6">
        
        {/* Welcome Tagline */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-indigo-500/15 via-blue-500/10 to-cyan-500/15 border border-indigo-500/30 text-indigo-700 dark:text-cyan-300 text-xs font-black tracking-wide shadow-sm backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>نسخة تجريبية (Pilot) • كلية العلوم — جامعة عين شمس</span>
        </div>

        {/* Big Branding Title */}
        <div className="space-y-4">
          <div className="relative inline-block">
            <h1 className="text-5xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 leading-tight tracking-tight drop-shadow-sm">
              AI ASSISTANT
            </h1>
          </div>

          <p className="text-xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-wide">
            مساعدك الذكي للدراسة والمسار الجامعي
          </p>

          <p className="text-sm sm:text-base text-slate-600 dark:text-gray-300 max-w-xl mx-auto leading-relaxed font-medium">
            منصة مساعدة ذكية للطلاب بالذكاء الاصطناعي — مفعّلة حالياً بشكل تجريبي على <span className="font-bold text-indigo-600 dark:text-cyan-400 underline underline-offset-4">كلية العلوم بجامعة عين شمس</span> بإجابات موثقة من دليل الطالب ولائحة الساعات المعتمدة.
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
          <div className="p-3 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-gray-200 dark:border-white/10 backdrop-blur-md">
            <div className="text-2xl font-black text-indigo-600 dark:text-cyan-400">183</div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400 font-bold">صفحة دليل موثقة</div>
          </div>
          <div className="p-3 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-gray-200 dark:border-white/10 backdrop-blur-md">
            <div className="text-2xl font-black text-cyan-600 dark:text-cyan-300">50</div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400 font-bold">تحدي استكشافي</div>
          </div>
          <div className="p-3 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-gray-200 dark:border-white/10 backdrop-blur-md">
            <div className="text-2xl font-black text-violet-500">29</div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400 font-bold">برنامج وتخصص أكاديمي</div>
          </div>
          <div className="p-3 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-gray-200 dark:border-white/10 backdrop-blur-md">
            <div className="text-2xl font-black text-emerald-500">100%</div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400 font-bold">إجابات موثقة بالمصادر</div>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-right">
          <div className="glass-card p-4 rounded-2xl border border-gray-200 dark:border-white/10 space-y-2 bg-white/80 dark:bg-[#121829]/80 shadow-md hover:border-sfe-blue/40 transition">
            <div className="w-9 h-9 rounded-xl bg-sfe-blue/15 flex items-center justify-center text-sfe-blue shadow-inner">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-xs text-slate-900 dark:text-white">دليل اللائحة الذكي</h2>
            <p className="text-[11px] text-slate-500 dark:text-gray-400 leading-normal">إجابات برقم المادة والصفحة للـ GPA وشروط الشرف وساعات التخرج.</p>
          </div>

          <div className="glass-card p-4 rounded-2xl border border-gray-200 dark:border-white/10 space-y-2 bg-white/80 dark:bg-[#121829]/80 shadow-md hover:border-sfe-yellow/40 transition">
            <div className="w-9 h-9 rounded-xl bg-sfe-yellow/15 flex items-center justify-center text-sfe-yellow shadow-inner">
              <Target className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-xs text-slate-900 dark:text-white">50 تحدياً حقيقياً</h2>
            <p className="text-[11px] text-slate-500 dark:text-gray-400 leading-normal">تحديات عشوائية لمعامل الكلية ومتحف الجيولوجيا مع نظام اعتماد.</p>
          </div>

          <div className="glass-card p-4 rounded-2xl border border-gray-200 dark:border-white/10 space-y-2 bg-white/80 dark:bg-[#121829]/80 shadow-md hover:border-purple-500/40 transition">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-400 shadow-inner">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-xs text-slate-900 dark:text-white">مستكشف الكاريير</h2>
            <p className="text-[11px] text-slate-500 dark:text-gray-400 leading-normal">حدد مسارك المهني في التحاليل، البرمجة، البترول، أو الأبحاث.</p>
          </div>

          <div className="glass-card p-4 rounded-2xl border border-gray-200 dark:border-white/10 space-y-2 bg-white/80 dark:bg-[#121829]/80 shadow-md hover:border-emerald-500/40 transition">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400 shadow-inner">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-xs text-slate-900 dark:text-white">حساب دائم ومحمي</h2>
            <p className="text-[11px] text-slate-500 dark:text-gray-400 leading-normal">احفظ محادثاتك ونقاطك بإيميل وباسورد للوصول من أي جهاز.</p>
          </div>
        </div>

        {/* Main Hero Action CTA */}
        <div className="pt-3 flex flex-col items-center gap-3">
          <button
            onClick={onStartJourney}
            className="group relative inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white font-black text-lg shadow-2xl shadow-indigo-600/35 hover:shadow-indigo-600/55 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer border border-cyan-400/30"
          >
            <span>ابدأ المحادثة مع المساعد الذكي</span>
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1.5 transition-transform" />
          </button>
          
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-gray-400">
            <QrCode className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
            <span>منصة المساعد الذكي للطلاب — التجربة الأولية: كلية العلوم جامعة عين شمس</span>
          </div>
        </div>

      </div>

    </div>
  );
}
