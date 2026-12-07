"use client";
import React, { useState } from 'react';
import { ShieldCheck, Users, CheckCircle2, Award, X, Sparkles, Send } from 'lucide-react';
import { api } from '../services/api';

export default function OrganizingCommitteeModal({ student, onClose, onStudentUpdate }) {
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(student?.isOrganizingApplicant || false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleApply = async (e) => {
    e.preventDefault();
    if (!student?._id || loading) return;

    setLoading(true);
    try {
      const res = await api.applyForOrganizing(student._id, phone, reason);
      if (res && res.success) {
        setSubmitted(true);
        setSuccessMsg(res.message);
        if (onStudentUpdate && res.student) {
          onStudentUpdate(res.student);
        }
      }
    } catch (err) {
      console.error('[Apply Organizing Error]:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in text-right">
      <div className="relative w-full max-w-xl bg-white dark:bg-[#0c1322] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden space-y-5 transition-colors max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">تجربة لجنة التنظيم (Organizing Committee)</h3>
              <p className="text-xs text-indigo-600 dark:text-indigo-400">عش تجربة تنظيم الاستقبال وانضم لفريق العمل 🚀</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info banner */}
        <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 text-xs text-slate-700 dark:text-slate-300 space-y-2 leading-relaxed">
          <div className="flex items-center gap-2 text-indigo-800 dark:text-indigo-300 font-bold">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>كواليس نجاح استقبال كلية العلوم:</span>
          </div>
          <p>
            كل التخطيط والفعاليات في الحرم الجامعي وراءها جهود لجنة التنظيم. يمكنك الانضمام والمشاركة في المحاكاة والتنظيم الفعلي!
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="text-indigo-600 dark:text-indigo-400 font-black text-sm">🎯 80+</div>
            <div className="text-slate-500 dark:text-slate-400 text-[11px]">فعالية منظمـة</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="text-amber-600 dark:text-amber-400 font-black text-sm">🏆 +25 نقطة</div>
            <div className="text-slate-500 dark:text-slate-400 text-[11px]">مكافأة التسجيل</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="text-emerald-600 dark:text-emerald-400 font-black text-sm">🤝 فريق واحد</div>
            <div className="text-slate-500 dark:text-slate-400 text-[11px]">خبرة عملية</div>
          </div>
        </div>

        {/* Application Form or Success view */}
        {submitted ? (
          <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
            <h4 className="font-extrabold text-slate-900 dark:text-white text-base">تم تسجيل طلبك بنجاح!</h4>
            <p className="text-xs text-slate-600 dark:text-emerald-200/90 leading-relaxed">
              {successMsg || `فريق لجنة التنظيم يتطلع للقائك والتواصل معك قريباً!`}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
              <Award className="w-4 h-4" />
              <span>تم إضافة +25 نقطة لرصيدك</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-3 text-xs">
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">انضم للجنة التنظيم بالحدث القادم:</h4>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">رقم الواتساب للتواصل:</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01xxxxxxxxx"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">لماذا تحب الانضمام للجنة التنظيم؟</label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="مثلاً: حابب أكتسب مهارات تنظيمية وأتعرف على زملائي في الكلية..."
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 resize-none text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>جاري التسجيل...</span>
              ) : (
                <>
                  <Send className="w-4 h-4 rotate-180" />
                  <span>قدم الآن وانضم للجنة التنظيم (+25 نقطة)</span>
                </>
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
