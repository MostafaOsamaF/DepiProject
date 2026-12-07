"use client";
import React from 'react';
import { Clock, MapPin, Sparkles, Tag } from 'lucide-react';

export default function ActivityCard({ activity }) {
  const isRecommended = activity.recommendationLevel && activity.recommendationLevel !== 'أنشطة أخرى';

  return (
    <div
      className={`bg-white dark:bg-slate-900 p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden shadow-sm hover:shadow-md dark:shadow-md ${
        isRecommended
          ? 'border-sfe-blue/40 bg-gradient-to-br from-white via-sfe-blue/5 to-white dark:from-slate-900/90 dark:via-sfe-blue-dark/20 dark:to-slate-900/90 shadow-lg shadow-sfe-blue/20'
          : 'border-gray-200 dark:border-white/10 hover:border-sfe-blue/50 dark:hover:border-white/20'
      }`}
    >
      {/* Recommendation Badge */}
      {isRecommended && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sfe-blue/10 dark:bg-sfe-blue/20 text-sfe-blue-dark dark:text-sfe-blue border border-sfe-blue/20 dark:border-sfe-blue/30 text-[11px] font-bold mb-2">
          <Sparkles className="w-3 h-3 text-sfe-yellow-dark dark:text-sfe-yellow" />
          <span>{activity.recommendationLevel}</span>
        </div>
      )}

      {/* Title & Category */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="font-extrabold text-base text-slate-900 dark:text-white leading-snug">
          {activity.title}
        </h4>
        <span className="shrink-0 px-2.5 py-0.5 rounded-md bg-gray-100 dark:bg-slate-800 text-slate-500 dark:text-gray-400 border border-gray-200 dark:border-slate-700 text-[11px]">
          {activity.category}
        </span>
      </div>

      {/* Description */}
      <p className="text-xs text-slate-600 dark:text-gray-300 mb-3 leading-relaxed">
        {activity.description}
      </p>

      {/* Reason text */}
      {activity.reason && (
        <div className="text-[11px] text-sfe-yellow-dark dark:text-amber-300/90 bg-sfe-yellow/10 dark:bg-amber-500/10 px-2.5 py-1 rounded-lg border border-sfe-yellow/20 dark:border-amber-500/20 mb-3">
          💡 {activity.reason}
        </div>
      )}

      {/* Time & Location */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-gray-400 pt-2 border-t border-gray-200 dark:border-white/5">
        <div className="flex items-center gap-1 text-sfe-blue-dark dark:text-sfe-blue">
          <Clock className="w-3.5 h-3.5" />
          <span>{activity.startTime} - {activity.endTime}</span>
        </div>

        <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
          <MapPin className="w-3.5 h-3.5" />
          <span>{activity.location}</span>
        </div>
      </div>
    </div>
  );
}
