"use client";
import React, { useState, useEffect } from 'react';
import { Users, Sparkles, X, UserPlus } from 'lucide-react';
import PeopleMatchCard from './PeopleMatchCard';
import { api } from '../services/api';

export default function PeopleMatchList({ student, onClose }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMatches() {
      if (!student?._id) return;
      try {
        setLoading(true);
        const res = await api.getStudentMatches(student._id);
        if (res && res.success) {
          setMatches(res.matches || []);
        }
      } catch (err) {
        console.error('[Matches Fetch Error]:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchMatches();
  }, [student?._id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-white dark:bg-[#0c1322] rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 text-right max-h-[85vh] flex flex-col transition-colors">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-xs">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 mb-1">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>مطابقة الطلاب الأكاديمية والاهتمامات</span>
            </div>
            <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">👥 اتعرف على ناس شبهك</h3>
          </div>
        </div>

        {/* Content List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {loading ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mx-auto"></div>
              <p className="text-xs text-emerald-600 dark:text-emerald-400">جاري البحث عن طلاب قريبين من اهتماماتك وشعبتك...</p>
            </div>
          ) : matches.length === 0 ? (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400 text-xs space-y-2">
              <UserPlus className="w-8 h-8 mx-auto opacity-50" />
              <p>انتظر انضمام المزيد من الطلاب الجدد في الفعالية!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matches.map(m => (
                <PeopleMatchCard key={m._id} match={m} />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
