"use client";
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Compass, Sparkles, ArrowLeft, X, AlertTriangle, Briefcase } from 'lucide-react';
import { api } from '../services/api';

export default function CareerExplorer({ student, onClose }) {
  const [step, setStep] = useState(0); // 0 means loading questions, 1..N are the questions
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function loadQuestions() {
      try {
        const res = await api.generateCareerQuestions(student?._id);
        if (res && res.success && res.questions && res.questions.length > 0) {
          setQuestions(res.questions);
          setStep(1);
        } else {
          setError("لم نتمكن من توليد أسئلة مخصصة لك في الوقت الحالي.");
        }
      } catch (err) {
        console.error('[Load Questions Error]:', err);
        setError("حدث خطأ أثناء الاتصال بالذكاء الاصطناعي.");
      }
    }
    loadQuestions();
  }, [student?._id]);

  const currentQuestion = questions[step - 1];

  const handleSelectAnswer = (qId, optionLabel) => {
    setAnswers(prev => ({ ...prev, [qId]: optionLabel }));
  };

  const handleNextStep = async () => {
    if (step < questions.length) {
      setStep(step + 1);
    } else {
      // Analyze career profile
      setIsAnalyzing(true);
      try {
        const res = await api.exploreCareer(student?._id, answers, questions);
        if (res && res.success) {
          setResult(res);
        } else {
          setError(res?.message || "حدث خطأ أثناء تحليل النتيجة.");
        }
      } catch (err) {
        console.error('[Career Explorer Error]:', err);
        setError("حدث خطأ أثناء تحليل النتيجة.");
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-lg my-auto bg-white dark:bg-[#0c1322] rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 text-right transition-colors max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-xs">
            <Compass className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800 mb-1">
              <Sparkles className="w-3 h-3 text-cyan-500" />
              <span>مكتشف الكاريير المخصص بالذكاء الاصطناعي</span>
            </div>
            <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">🚀 AI Career Explorer</h3>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading Questions State */}
        {!error && step === 0 && !result && (
          <div className="py-10 text-center space-y-3">
            <div className="w-9 h-9 rounded-full border-3 border-purple-600 border-t-transparent animate-spin mx-auto"></div>
            <p className="text-xs text-purple-700 dark:text-purple-300 font-bold">الذكاء الاصطناعي يقرأ ملفك لتجهيز أسئلة مسارك المهني...</p>
          </div>
        )}

        {/* Wizard Q&A */}
        {!error && step > 0 && !result && !isAnalyzing && currentQuestion && (
          <div className="space-y-4 animate-fade-in" key={currentQuestion.id}>
            
            <div className="space-y-3">
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                {step}. {currentQuestion.question}
              </h4>
              <div className="space-y-2 mt-4">
                {currentQuestion.options.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectAnswer(currentQuestion.id, opt.label)}
                    className={`w-full text-right p-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      answers[currentQuestion.id] === opt.label
                        ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 text-purple-700 dark:text-purple-300 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step Navigation */}
            <div className="pt-3 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">سؤال {step} من {questions.length}</span>
              <button
                onClick={handleNextStep}
                disabled={!answers[currentQuestion.id]}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs disabled:opacity-40 cursor-pointer"
              >
                <span>{step === questions.length ? 'استكشاف نتيجتك' : 'التالي'}</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Loading Analysis Spinner */}
        {!error && isAnalyzing && (
          <div className="py-10 text-center space-y-3">
            <div className="w-9 h-9 rounded-full border-3 border-purple-600 border-t-transparent animate-spin mx-auto"></div>
            <p className="text-xs text-purple-700 dark:text-purple-300 font-bold">يقوم الذكاء الاصطناعي الآن بتحليل مسارك المهني بناءً على إجاباتك...</p>
          </div>
        )}

        {/* Results Screen */}
        {!error && result && (
          <div className="space-y-4 animate-fade-in max-h-[60vh] overflow-y-auto pr-1">
            <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 space-y-3">
              <div className="flex items-center gap-2 text-purple-900 dark:text-purple-200 font-extrabold text-xs sm:text-sm">
                <Briefcase className="w-4 h-4 text-indigo-500 dark:text-cyan-400" />
                <span>النتائج والتوصيات المهنية المستكشفة لك{student?.name ? ` يا ${student.name}` : ''}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {result.resultMessage}
              </p>
            </div>

            {/* Recommendations List */}
            <div className="space-y-2">
              {(result.recommendations || []).map((rec, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-900 dark:text-white">{rec.title}</span>
                    <span className="text-indigo-600 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded text-[10px] border border-indigo-200 dark:border-indigo-800/60">
                      تطابق {rec.matchScore}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">{rec.description}</p>
                </div>
              ))}
            </div>

            {/* Disclaimer */}
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 text-[11px] text-indigo-800 dark:text-cyan-300 flex items-start gap-2 mt-4">
              <AlertTriangle className="w-4 h-4 shrink-0 text-indigo-500 dark:text-cyan-400 mt-0.5" />
              <span>{result.disclaimer}</span>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 mt-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer shadow-xs"
            >
              إغلاق وحفظ النتيجة
            </button>
          </div>
        )}

      </div>
    </div>
  );

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
}
