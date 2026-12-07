"use client";
import React from 'react';
import { Mic, Sparkles, Volume2 } from 'lucide-react';

export default function AIStatusIndicator({ isListening, isProcessing, isSpeaking }) {
  if (isListening) {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-[11px] font-semibold animate-pulse transition-colors">
        <Mic className="w-3 h-3 animate-bounce" />
        <span>يستمع الآن...</span>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-cyan-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-semibold animate-pulse transition-colors">
        <Sparkles className="w-3 h-3 animate-spin text-indigo-500 dark:text-cyan-400" />
        <span>جاري البحث وتجهيز الرد...</span>
      </div>
    );
  }

  if (isSpeaking) {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold transition-colors">
        <Volume2 className="w-3 h-3 animate-pulse" />
        <span>المساعد يتحدث صوتياً...</span>
      </div>
    );
  }

  return (
    <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 text-[11px] transition-colors">
      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
      <span>المساعد الذكي جاهز</span>
    </div>
  );
}
