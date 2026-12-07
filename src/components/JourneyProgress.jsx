"use client";
import React from 'react';
import { CheckCircle2, Compass, Target, Trophy, Sparkles } from 'lucide-react';

export default function JourneyProgress({ student }) {
  const completedCount = (student?.completedChallenges || []).length;
  const points = student?.points || 0;

  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-gray-200 dark:border-white/10 space-y-3 shadow-sm dark:shadow-md transition-colors">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          <span>تقدمك في المنصة</span>
        </h3>
        <span className="text-xs text-indigo-700 dark:text-cyan-300 font-bold bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
          Pilot • علوم عين شمس
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-700/60 space-y-1 transition-colors">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 mx-auto" />
          <div className="font-bold text-slate-800 dark:text-white text-xs">الملف مكتمل</div>
          <div className="text-[10px] text-slate-500 dark:text-gray-400">بيانات الطالب</div>
        </div>

        <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-700/60 space-y-1 transition-colors">
          <Target className="w-4 h-4 text-indigo-600 dark:text-cyan-400 mx-auto" />
          <div className="font-bold text-slate-800 dark:text-white text-xs">{completedCount} تحديات</div>
          <div className="text-[10px] text-slate-500 dark:text-gray-400">تحديات منجزة</div>
        </div>

        <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-700/60 space-y-1 transition-colors">
          <Trophy className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mx-auto" />
          <div className="font-bold text-indigo-700 dark:text-cyan-300 text-xs">{points} نقطة</div>
          <div className="text-[10px] text-slate-500 dark:text-gray-400">رصيدك الحالي</div>
        </div>
      </div>
    </div>
  );
}
