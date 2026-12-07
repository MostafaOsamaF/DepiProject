import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Target, Trophy, CheckCircle2, X, Sparkles, AlertCircle, Clock, Send } from 'lucide-react';

export default function ChallengeModal({ challenge, studentId, onClose, onChallengeCompleted }) {
  const [isCompleting, setIsCompleting] = useState(false);
  const [completedSuccess, setCompletedSuccess] = useState(false);
  const [proofNote, setProofNote] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!challenge) return null;

  const handleComplete = async () => {
    if (!studentId || isCompleting) return;

    setIsCompleting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/challenges/${challenge._id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, note: proofNote })
      }).then(r => r.json());

      if (res && res.success) {
        setCompletedSuccess(true);
        if (onChallengeCompleted) {
          onChallengeCompleted(res);
        }
      } else {
        setErrorMsg(res.message || 'حدث خطأ أثناء إرسال التحدي.');
      }
    } catch (err) {
      console.error('[Challenge Complete Error]:', err);
      setErrorMsg('حدث خطأ بالاتصال بالنظام، يرجى المحاولة لاحقاً.');
    } finally {
      setIsCompleting(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-md my-auto bg-white dark:bg-[#0c1322] rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 text-right transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-cyan-400 shadow-xs">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800 mb-1">
              <Sparkles className="w-3 h-3" />
              <span>{challenge.category || 'تحدي استكشافي'}</span>
            </div>
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
              {challenge.title}
            </h3>
          </div>
        </div>

        {/* Challenge Box */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
            {challenge.description}
          </p>
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800/80 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-semibold">مكافأة الإنجاز:</span>
            <div className="flex items-center gap-1 font-black text-indigo-600 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800/60">
              <Trophy className="w-3.5 h-3.5" />
              <span>+{challenge.points} نقطة</span>
            </div>
          </div>
        </div>

        {/* Proof / Note input */}
        <div className="space-y-1.5">
          <label className="text-xs text-slate-700 dark:text-slate-300 font-bold block">
            إثبات أو تفاصيل الإنجاز:
          </label>
          <textarea
            rows={3}
            placeholder="مثال: سألت زميلي، أو زرت المتحف في الدور الأرضي وشفته..."
            value={proofNote}
            onChange={(e) => setProofNote(e.target.value)}
            disabled={completedSuccess || isCompleting}
            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 resize-none transition"
          />
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Pending success message OR Action Button */}
        {completedSuccess ? (
          <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs space-y-2 text-center shadow-xs">
            <div className="flex items-center justify-center gap-2 font-black text-sm text-indigo-700 dark:text-cyan-300">
              <Clock className="w-4 h-4 animate-spin" />
              <span>تم إرسال التحدي للمراجعة (Pending) ⏳</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              التحدي وصل للإدارة وهيتم مراجعته واعتماد (+{challenge.points} نقطة) في رصيدك قريباً!
            </p>
          </div>
        ) : (
          <button
            onClick={handleComplete}
            disabled={isCompleting}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-xs shadow-xs transition duration-200 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4 rotate-180" />
            <span>{isCompleting ? 'جاري الإرسال للأدمن...' : 'أنا عملته! (إرسال للمراجعة)'}</span>
          </button>
        )}

      </div>
    </div>
  );

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
}
