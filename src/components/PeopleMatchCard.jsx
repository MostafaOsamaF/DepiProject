"use client";
import React, { useState } from 'react';
import { User, GraduationCap, Heart, Sparkles, MessageCircle, Check } from 'lucide-react';

export default function PeopleMatchCard({ match }) {
  const [connected, setConnected] = useState(false);

  return (
    <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 transition-all space-y-3 relative shadow-2xs">
      
      {/* Header Info */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-indigo-600 p-0.5 shadow-xs">
            <div className="w-full h-full bg-white dark:bg-[#151c2e] rounded-[10px] flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-black text-xs">
              {match.name ? match.name.charAt(0) : 'ط'}
            </div>
          </div>
          <div>
            <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
              {match.name || 'طالب جديد'}
            </h4>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
              <GraduationCap className="w-3 h-3" />
              <span>{match.faculty}</span>
            </p>
          </div>
        </div>

        {/* Score Chip */}
        <div className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold flex items-center gap-1 shrink-0">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>تطابق {match.score}%</span>
        </div>
      </div>

      {/* Details */}
      <p className="text-xs text-slate-600 dark:text-slate-400">
        الفرقة: <span className="text-slate-800 dark:text-slate-200 font-bold">{match.academicYear}</span>
      </p>

      {/* Shared Interests */}
      {match.sharedInterests && match.sharedInterests.length > 0 && (
        <div className="space-y-1">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">اهتمامات مشتركة:</div>
          <div className="flex flex-wrap gap-1">
            {match.sharedInterests.map((interest, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-[10px] font-medium"
              >
                • {interest}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={() => setConnected(!connected)}
        className={`w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
          connected
            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
        }`}
      >
        {connected ? (
          <>
            <Check className="w-3.5 h-3.5" />
            <span>تم إرسال التحية</span>
          </>
        ) : (
          <>
            <MessageCircle className="w-3.5 h-3.5" />
            <span>تواصل مع الزميل</span>
          </>
        )}
      </button>

    </div>
  );
}
