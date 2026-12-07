"use client";
import React, { useState } from 'react';
import { User, GraduationCap, Calendar, Heart, Trophy, Sparkles, Microscope, Edit3 } from 'lucide-react';
import EditProfileModal from './EditProfileModal';

export default function StudentProfile({ student, onStudentUpdate }) {
  const [showEditModal, setShowEditModal] = useState(false);

  if (!student) return null;

  // Rank based on points
  const getRank = (pts = 0) => {
    if (pts >= 80) return { title: 'باحث متقدم 🏆', color: 'text-indigo-600 dark:text-cyan-300' };
    if (pts >= 50) return { title: 'باحث متميز 🧬', color: 'text-violet-500' };
    if (pts >= 25) return { title: 'طالب نشط 🔬', color: 'text-blue-500' };
    return { title: 'طالب مستجد 🧪', color: 'text-emerald-500' };
  };

  const rank = getRank(student.points);

  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-gray-200 dark:border-white/10 space-y-4 shadow-sm dark:shadow-xl transition-colors relative overflow-hidden">
      
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-sfe-blue/10 dark:bg-sfe-blue/15 rounded-full blur-2xl pointer-events-none"></div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 dark:border-white/10 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sfe-yellow to-sfe-blue p-0.5 shadow-md shadow-sfe-blue/20">
            <div className="w-full h-full bg-white dark:bg-[#151c2e] rounded-[14px] flex items-center justify-center text-sfe-blue dark:text-sfe-blue">
              <User className="w-6 h-6" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-base text-slate-900 dark:text-white">
                {student.name || 'طالب جديد'}
              </h3>
              <button
                type="button"
                onClick={() => setShowEditModal(true)}
                title="تعديل بيانات ملفك الشخصي"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sfe-blue/10 hover:bg-sfe-blue/20 text-sfe-blue-dark dark:text-sfe-blue text-[11px] font-bold transition cursor-pointer border border-sfe-blue/20"
              >
                <Edit3 className="w-3 h-3" />
                <span>تعديل</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
              <span>{student.faculty || 'كلية العلوم — جامعة عين شمس'} (تجريبي)</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-black text-xs shadow-sm">
            <Trophy className="w-4 h-4 text-cyan-500" />
            <span>{student.points || 0} نقطة</span>
          </div>
          <span className={`text-xs font-black px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 ${rank.color}`}>
            {rank.title}
          </span>
        </div>
      </div>

      {/* Profile Details Chips */}
      <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 dark:text-gray-300 gap-2 relative z-10">
        <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-slate-700/50 shadow-sm">
          <Microscope className="w-3.5 h-3.5 text-purple-400" />
          <span className="font-bold text-slate-900 dark:text-white">{student.department || 'الشعبة العامة'}</span>
        </div>

        <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-slate-700/50 shadow-sm">
          <Calendar className="w-3.5 h-3.5 text-sfe-blue" />
          <span className="font-bold">{student.academicYear || 'الفرقة الأولى'}</span>
        </div>

        <div className="flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold shadow-sm">
          <Trophy className="w-3.5 h-3.5" />
          <span>معتمدة: {(student.completedChallenges || []).length}</span>
        </div>

        {(student.pendingChallenges || []).filter((p) => p.status === 'pending').length > 0 && (
          <div className="flex items-center gap-1.5 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/30 text-indigo-600 dark:text-cyan-300 font-bold shadow-sm animate-pulse">
            <span>⏳ {(student.pendingChallenges || []).filter((p) => p.status === 'pending').length} قيد المراجعة</span>
          </div>
        )}
      </div>

      {/* Interests list */}
      {student.interests && student.interests.length > 0 && (
        <div className="space-y-1.5 pt-1 relative z-10">
          <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-gray-400 font-bold">
            <Heart className="w-3 h-3 text-red-400" />
            <span>مجالات الاهتمام المعتمدة:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {student.interests.map((interest, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-xl bg-sfe-blue/10 dark:bg-sfe-blue/15 text-sfe-blue-dark dark:text-sfe-blue border border-sfe-blue/25 text-[11px] font-bold shadow-xs"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <EditProfileModal
          student={student}
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onUpdateSuccess={(updatedStudent) => {
            if (onStudentUpdate) onStudentUpdate(updatedStudent);
          }}
        />
      )}

    </div>
  );
}
