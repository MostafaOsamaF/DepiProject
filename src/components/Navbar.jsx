"use client";
import React, { useEffect, useState } from 'react';
import { 
  Sparkles, 
  Trophy, 
  User, 
  RefreshCw, 
  Moon, 
  Sun, 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  MessageSquare, 
  LayoutDashboard 
} from 'lucide-react';
import { useTheme } from 'next-themes';
import AuthModal from './AuthModal';
import BrandLogo from './BrandLogo';

export default function Navbar({ 
  student, 
  activeTab = 'CHAT', 
  onTabChange, 
  onResetSession, 
  onStudentUpdate 
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#090d16]/92 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 transition-colors">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        
        {/* Brand & Identity */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <BrandLogo size="md" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-sm sm:text-base text-slate-900 dark:text-white tracking-tight">
                AI Assistant
              </span>
              <span className="text-[10px] bg-indigo-500/10 dark:bg-cyan-500/10 text-indigo-700 dark:text-cyan-300 px-1.5 py-0.2 rounded-md border border-indigo-500/20 dark:border-cyan-500/25 font-bold">
                تجريبي • علوم عين شمس
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              المساعد الذكي للطلاب — تجربة أولية لكلية العلوم جامعة عين شمس
            </p>
          </div>
        </div>

        {/* View Switcher Tabs for Tablet / Desktop */}
        {onTabChange && (
          <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => onTabChange('CHAT')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'CHAT'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>المساعد الذكي</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('DASHBOARD')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'DASHBOARD'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>بوابة الطالب</span>
              {student?.points ? (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  activeTab === 'DASHBOARD' 
                    ? 'bg-white/20 text-white' 
                    : 'bg-indigo-500/15 text-indigo-600 dark:text-cyan-300'
                }`}>
                  {student.points}
                </span>
              ) : null}
            </button>
          </div>
        )}

        {/* Actions (Points, Account, Theme, Admin, Reset) */}
        <div className="flex items-center gap-1.5 shrink-0">
          
          {/* Points Pill (Desktop & Tablet) */}
          {student && student.points > 0 && (
            <div className="hidden md:flex items-center gap-1 text-indigo-600 dark:text-cyan-300 font-black text-xs bg-indigo-50 dark:bg-indigo-950/50 px-2 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800/60">
              <Trophy className="w-3 h-3" />
              <span>{student.points} نقطة</span>
            </div>
          )}

          {/* Save Account / Auth */}
          {student && !student.email ? (
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-2 sm:px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-xs transition flex items-center gap-1 cursor-pointer"
              title="احفظ حسابك ببريد وكلمة مرور"
            >
              <Lock className="w-3 h-3" />
              <span>حفظ الحساب</span>
            </button>
          ) : student?.email ? (
            <button
              onClick={() => setShowAuthModal(true)}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
              title="استعراض الحساب"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span className="font-mono text-[11px] truncate max-w-[100px]">{student.email}</span>
            </button>
          ) : null}

          {/* Admin link */}
          <a
            href="/admin"
            title="لوحة الإدارة"
            className="p-1.5 sm:p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400 border border-slate-200 dark:border-slate-700/60 transition"
          >
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
          </a>

          {/* Theme Switcher */}
          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 sm:p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700/60 transition cursor-pointer"
              title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-cyan-300" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          )}

          {/* Reset session button */}
          {onResetSession && (
            <button
              onClick={onResetSession}
              title="محادثة جديدة"
              className="p-1.5 sm:p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700/60 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Full-width Segmented Tabs Row on Mobile (Never overflows or gets cut off!) */}
      {onTabChange && (
        <div className="sm:hidden px-3 pb-2 pt-0.5 border-t border-slate-100 dark:border-slate-800/60">
          <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => onTabChange('CHAT')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'CHAT'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>المساعد الذكي</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('DASHBOARD')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'DASHBOARD'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>بوابة الطالب</span>
              {student?.points ? (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  activeTab === 'DASHBOARD' ? 'bg-white/20 text-white' : 'bg-indigo-500/20 text-indigo-600 dark:text-cyan-300'
                }`}>
                  {student.points}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal
        student={student}
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={(updated) => {
          if (onStudentUpdate) onStudentUpdate(updated);
        }}
      />
    </header>
  );
}
