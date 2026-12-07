"use client";
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Star, MessageSquare, X, CheckCircle2, Award, Send } from 'lucide-react';
import { api } from '../services/api';

const FEEDBACK_CRITERIA = [
  { id: 'accuracy', title: 'دقة وتوثيق الإجابات من دليل الطالب واللائحة' },
  { id: 'voice_speed', title: 'سرعة وسهولة استخدام المحادثة والأوامر الصوتية' },
  { id: 'challenges', title: 'التحديات والأنشطة الطلابية (النطاق التجريبي)' },
  { id: 'design_mobile', title: 'التصميم وتجربة الاستخدام على الموبايل والويب' }
];

const QUICK_TAGS = [
  'إجابات دقيقة وموثقة',
  'جودة المايك واستجابة الصوت',
  'التصميم مريح وعصري',
  'سريع وسهل على الموبايل',
  'التحديات مفيدة وممتعة',
  'محتاج دعم لكليات وتخصصات أخرى'
];

export default function FeedbackModal({ student, onClose, onStudentUpdate }) {
  const isAlreadySubmitted = Boolean(
    student?.hasSubmittedFeedback || 
    (student?.feedback && student?.feedback.length > 0)
  );

  const [ratings, setRatings] = useState({
    'دقة وتوثيق الإجابات من دليل الطالب واللائحة': 5,
    'سرعة وسهولة استخدام المحادثة والأوامر الصوتية': 5,
    'التحديات والأنشطة الطلابية (النطاق التجريبي)': 5,
    'التصميم وتجربة الاستخدام على الموبايل والويب': 5
  });
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(isAlreadySubmitted);
  const [errorMessage, setErrorMessage] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isAlreadySubmitted) {
      setSubmitted(true);
    }
  }, [isAlreadySubmitted]);

  const handleRatingChange = (activity, ratingValue) => {
    setRatings(prev => ({ ...prev, [activity]: ratingValue }));
  };

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!student?._id || loading || isAlreadySubmitted) return;

    setLoading(true);
    setErrorMessage('');
    try {
      const combinedComment = [
        selectedTags.length > 0 ? `[الملاحظات: ${selectedTags.join(' • ')}]` : '',
        comment.trim()
      ].filter(Boolean).join('\n');

      const feedbackList = Object.keys(ratings).map(act => ({
        activityTitle: act,
        rating: ratings[act],
        comment: combinedComment
      }));

      const res = await api.submitFeedback(student._id, feedbackList);
      if (res && res.success) {
        setSubmitted(true);
        if (onStudentUpdate && res.student) {
          onStudentUpdate(res.student);
        }
      }
    } catch (err) {
      console.error('[Feedback Error]:', err);
      if (err.response?.data?.code === 'ALREADY_SUBMITTED') {
        setSubmitted(true);
        if (onStudentUpdate && err.response.data.student) {
          onStudentUpdate(err.response.data.student);
        }
      } else {
        setErrorMessage(err.response?.data?.message || 'حدث خطأ أثناء إرسال التقييم. يرجى المحاولة لاحقاً.');
      }
    } finally {
      setLoading(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in text-right overflow-y-auto">
      <div 
        className="relative w-full max-w-lg my-auto bg-white dark:bg-[#0c1322] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-6 overflow-hidden space-y-4 transition-colors max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-cyan-400 shadow-xs">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">تقييم المساعد الذكي (Feedback)</h3>
              <p className="text-xs text-indigo-600 dark:text-cyan-400">
                {isAlreadySubmitted || submitted ? 'تم تسجيل تقييمك بنجاح' : 'شاركنا رأيك في النسخة التجريبية واكسب +15 نقطة'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
              {isAlreadySubmitted 
                ? `تم تسجيل تقييمك مسبقاً${student?.name ? ` يا ${student.name}` : ''}`
                : `شكراً لرأيك القيّم${student?.name ? ` يا ${student.name}` : ''}!`}
            </h4>
            <p className="text-xs text-slate-600 dark:text-emerald-200/90 leading-relaxed">
              {isAlreadySubmitted
                ? 'لقد قمت بإرسال تقييمك مسبقاً وحصلت على +15 نقطة بالفعل. ملاحظاتك مسجلة وتساعدنا باستمرار في تطوير المساعد الذكي.'
                : 'تم تسجيل تقييمك بنجاح، وستساعدنا ملاحظاتك في تطوير وتوسيع منصة المساعد الذكي للطلاب.'}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
              <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>رصيد النقاط المكتسبة من التقييم: +15 نقطة</span>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs transition"
              >
                إغلاق
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <p className="text-slate-600 dark:text-slate-400 text-xs">
              قيّم تجربتك مع المساعد الذكي للطلاب (النسخة التجريبية):
            </p>

            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs">
                {errorMessage}
              </div>
            )}

            {/* Criteria Stars */}
            <div className="space-y-2.5">
              {FEEDBACK_CRITERIA.map((criterion) => (
                <div
                  key={criterion.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 gap-2"
                >
                  <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                    {criterion.title}
                  </span>
                  <div className="flex items-center gap-1 self-end sm:self-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleRatingChange(criterion.title, star)}
                        className="p-1 hover:scale-120 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            star <= (ratings[criterion.title] || 5)
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick tags */}
            <div className="space-y-1.5 pt-1">
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                ملاحظات سريعة (اختر ما ينطبق):
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      selectedTags.includes(tag)
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Freeform comment */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                مقترحاتك لتطوير المنصة أو أي استفسار لم تجد إجابته بالدليل:
              </label>
              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="اكتب اقتراحك هنا بكل حرية..."
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 resize-none transition"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>جاري إرسال التقييم...</span>
              ) : (
                <>
                  <Send className="w-4 h-4 rotate-180" />
                  <span>إرسال التقييم واكتساب +15 نقطة</span>
                </>
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
}
