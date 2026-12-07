"use client";
import React, { useState, useEffect } from 'react';
import { Target, Compass, Bot, Sparkles, MessageSquare, BookOpen, Lock, Clock, CheckCircle2 } from 'lucide-react';
import StudentProfile from './StudentProfile';
import JourneyProgress from './JourneyProgress';
import ScienceGuideNavigator from './ScienceGuideNavigator';
import ChallengeModal from './ChallengeModal';
import CareerExplorer from './CareerExplorer';
import OrganizingCommitteeModal from './OrganizingCommitteeModal';
import FeedbackModal from './FeedbackModal';
import AIChat from './AIChat';
import AuthModal from './AuthModal';
import { api } from '../services/api';

export default function Dashboard({ student, onStudentUpdate, onSwitchToChat }) {
  const [currentChallenge, setCurrentChallenge] = useState(null);
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [showCareerModal, setShowCareerModal] = useState(false);
  const [showOrganizingModal, setShowOrganizingModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [initialChatQuery, setInitialChatQuery] = useState(null);

  const pendingCount = (student?.pendingChallenges || []).filter((p) => p.status === 'pending').length;
  const hasSubmittedFeedback = Boolean(student?.hasSubmittedFeedback || (student?.feedback && student?.feedback.length > 0));

  // Prompt user to save account with email & password if not set
  useEffect(() => {
    if (student && !student.email && typeof window !== 'undefined') {
      const alreadyPrompted = sessionStorage.getItem('sfe_auth_prompted');
      if (!alreadyPrompted) {
        sessionStorage.setItem('sfe_auth_prompted', 'true');
        const timer = setTimeout(() => {
          setShowAuthModal(true);
        }, 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [student?.email]);

  // Trigger Science Challenge CTA
  const handleTriggerChallenge = async () => {
    try {
      const res = await api.getRandomChallenge(student._id);
      if (res && res.success && res.challenge) {
        setCurrentChallenge(res.challenge);
        setShowChallengeModal(true);
      }
    } catch (err) {
      console.error('[Trigger Challenge Error]:', err);
    }
  };

  const handleChallengeSubmitted = async () => {
    try {
      const res = await api.getStudentById(student._id);
      if (res && res.success && res.student && onStudentUpdate) {
        onStudentUpdate(res.student);
      }
    } catch (e) {
      console.warn('[Refresh Student Error]:', e);
    }
  };

  const handleOpenChatWithQuestion = (questionText) => {
    if (onSwitchToChat) {
      onSwitchToChat(questionText);
    } else {
      setInitialChatQuery(questionText);
      setShowAIChat(true);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-3 sm:p-6 space-y-5 pb-24 text-right">

      {/* Welcome Banner */}
      <div className="relative bg-white dark:bg-[#0f172a] p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors overflow-hidden">
        <div className="absolute top-0 left-0 w-48 h-48 bg-indigo-500/10 dark:bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-cyan-300 border border-indigo-200 dark:border-indigo-800/80 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
            <span>منصة المساعد الذكي للطلاب • نسخة تجريبية: كلية العلوم (جامعة عين شمس)</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            أهلاً بك{student?.name ? ` يا ${student.name}` : ''}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
            مساعدك الذكي لدعم الطلاب أكاديمياً ومهنياً — مفعّل حالياً بشكل تجريبي على كلية العلوم بجامعة عين شمس بإجابات موثقة من دليل الطالب والجداول الدراسية.
          </p>
        </div>
      </div>

      {/* Save Account Banner (if not saved) */}
      {student && !student.email && (
        <div className="p-4 rounded-3xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-cyan-300 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-black text-sm text-indigo-950 dark:text-white">احفظ حسابك ببريد وكلمة مرور</h4>
              <p className="text-xs text-indigo-800/90 dark:text-slate-300">لتظل محادثاتك ونقاطك وتحدياتك محفوظة على أي جهاز.</p>
            </div>
          </div>
          <button
            onClick={() => setShowAuthModal(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-black text-xs transition cursor-pointer shadow-xs shrink-0"
          >
            حفظ وتأمين حسابي
          </button>
        </div>
      )}

      {/* Main Grid: Student Info + Journey Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StudentProfile student={student} onStudentUpdate={onStudentUpdate} />
        <JourneyProgress student={student} />
      </div>

      {/* Interactive Student Services Grid */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
          <span>الخدمات والأنشطة الطلابية</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

          {/* Challenge CTA */}
          <button
            onClick={handleTriggerChallenge}
            className="group bg-white dark:bg-[#0f172a] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-cyan-500 transition-all text-right space-y-2 cursor-pointer shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center text-indigo-600 dark:text-cyan-300">
                <Target className="w-4.5 h-4.5" />
              </div>
              {pendingCount > 0 && (
                <span className="text-[10px] bg-indigo-500/15 border border-indigo-500/30 text-indigo-600 dark:text-cyan-300 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{pendingCount} معلق</span>
                </span>
              )}
            </div>
            <div>
              <h4 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white">تحديات الاستكشاف والأنشطة</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">50 تحدياً لاستكشاف الكلية (النطاق التجريبي: علوم عين شمس) وكسب النقاط.</p>
            </div>
          </button>

          {/* Career Explorer CTA */}
          <button
            onClick={() => setShowCareerModal(true)}
            className="group bg-white dark:bg-[#0f172a] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-violet-400 dark:hover:border-violet-500 transition-all text-right space-y-2 cursor-pointer shadow-xs"
          >
            <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800/80 flex items-center justify-center text-violet-600 dark:text-violet-400">
              <Compass className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white">مستكشف المسار المهني (AI Career)</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">اكتشف التخصصات والمسارات المهنية الأنسب لمهاراتك ومجالك الدراسي.</p>
            </div>
          </button>

          {/* Feedback Survey CTA */}
          <button
            onClick={() => setShowFeedbackModal(true)}
            className="group bg-white dark:bg-[#0f172a] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-cyan-400 dark:hover:border-cyan-500 transition-all text-right space-y-2 cursor-pointer shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800/80 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                <MessageSquare className="w-4.5 h-4.5" />
              </div>
              {hasSubmittedFeedback ? (
                <span className="text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>تم التقييم (+15)</span>
                </span>
              ) : (
                <span className="text-[10px] bg-cyan-500/15 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded-full font-bold">
                  +15 نقطة
                </span>
              )}
            </div>
            <div>
              <h4 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white">تقييم المساعد الذكي (Feedback)</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {hasSubmittedFeedback
                  ? 'تم تسجيل رأيك والحصول على النقاط. انقر لعرض تقييمك.'
                  : 'قيّم سرعة ودقة المساعد وساهم في تطوير النسخة التجريبية (+15 نقطة).'}
              </p>
            </div>
          </button>

        </div>
      </div>

      {/* Science Guide Navigator */}
      <ScienceGuideNavigator onSelectQuestion={handleOpenChatWithQuestion} />

      {/* Modals */}
      {showChallengeModal && currentChallenge && (
        <ChallengeModal
          challenge={currentChallenge}
          studentId={student._id}
          onClose={() => setShowChallengeModal(false)}
          onChallengeCompleted={handleChallengeSubmitted}
        />
      )}

      {showCareerModal && (
        <CareerExplorer
          student={student}
          onClose={() => setShowCareerModal(false)}
        />
      )}

      {showOrganizingModal && (
        <OrganizingCommitteeModal
          student={student}
          onClose={() => setShowOrganizingModal(false)}
          onStudentUpdate={(updated) => onStudentUpdate && onStudentUpdate(updated)}
        />
      )}

      {showFeedbackModal && (
        <FeedbackModal
          student={student}
          onClose={() => setShowFeedbackModal(false)}
          onStudentUpdate={(updated) => onStudentUpdate && onStudentUpdate(updated)}
        />
      )}

      {showAuthModal && (
        <AuthModal
          student={student}
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={(updated) => onStudentUpdate && onStudentUpdate(updated)}
        />
      )}

      {/* Auxiliary Floating Launcher Button */}
      <button
        onClick={() => {
          if (onSwitchToChat) {
            onSwitchToChat();
          } else {
            setShowAIChat(true);
          }
        }}
        className="fixed bottom-5 left-5 z-40 px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl hover:scale-105 transition duration-300 flex items-center gap-2 font-bold text-xs cursor-pointer shadow-indigo-600/30"
      >
        <Bot className="w-4.5 h-4.5" />
        <span>اسأل المساعد الذكي</span>
      </button>

    </div>
  );
}
