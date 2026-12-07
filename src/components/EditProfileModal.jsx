"use client";
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, User, GraduationCap, Sparkles, Check, AlertCircle, Save } from 'lucide-react';
import { api } from '../services/api';

const SCIENCE_DEPARTMENTS = [
  'شعبة العلوم الطبيعية (سنة أولى)',
  'شعبة العلوم البيولوجية (سنة أولى)',
  'شعبة العلوم الجيولوجية (سنة أولى)',
  'شعبة العلوم الكيميائية (سنة أولى)',
  'قسم علوم الحاسب',
  'قسم الكيمياء الحيوية',
  'قسم الميكروبيولوجي',
  'قسم الكيمياء',
  'قسم الكيمياء التطبيقية',
  'قسم الفيزياء',
  'قسم الفيزياء الحيوية',
  'قسم الجيولوجيا',
  'قسم الجيوفيزياء',
  'برنامج جيوفيزياء البترول',
  'قسم الرياضيات',
  'قسم الإحصاء الرياضي',
  'قسم علم النبات',
  'قسم علم الحيوان',
  'قسم علم الحشرات',
  'برنامج مزدوج: كيمياء / ميكروبيولوجي',
  'برنامج مزدوج: كيمياء / كيمياء حيوية',
  'برنامج مزدوج: علوم حاسب / رياضيات',
  'برنامج مزدوج: فيزياء / رياضيات',
  'برنامج مزدوج: كيمياء / حيوان',
  'برنامج مزدوج: كيمياء / نبات',
  'برنامج مزدوج: جيولوجيا / كيمياء'
];

const ACADEMIC_YEARS = [
  'الفرقة الأولى',
  'الفرقة الثانية',
  'الفرقة الثالثة',
  'الفرقة الرابعة'
];

const INTEREST_OPTIONS = [
  'التحاليل الطبية والبيولوجية',
  'البرمجة وعلوم الحاسب والـ AI',
  'البترول والجيولوجيا والتعدين',
  'الصناعات الكيميائية والدوائية',
  'البحث العلمي والأكاديمي',
  'الفيزياء الطبية والأشعة ومراكز الأورام',
  'مراقبة الجودة (QC/QA)',
  'النانوتكنولوجي وتطبيقاته'
];

export default function EditProfileModal({ student, isOpen, onClose, onUpdateSuccess }) {
  const [name, setName] = useState(student?.name || '');
  const [department, setDepartment] = useState(student?.department || SCIENCE_DEPARTMENTS[0]);
  const [academicYear, setAcademicYear] = useState(student?.academicYear || ACADEMIC_YEARS[0]);
  const [interests, setInterests] = useState(student?.interests || []);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen) return null;

  const toggleInterest = (item) => {
    if (interests.includes(item)) {
      setInterests(interests.filter(i => i !== item));
    } else {
      setInterests([...interests, item]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('من فضلك اكتب اسمك');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await api.updateStudentProfile(student._id, {
        name: name.trim(),
        department,
        academicYear,
        interests
      });

      if (res && res.success && res.student) {
        setSuccessMsg('تم تحديث بياناتك بنجاح! 🔬✨');
        setTimeout(() => {
          if (onUpdateSuccess) onUpdateSuccess(res.student);
          onClose();
        }, 1000);
      } else {
        setErrorMsg(res?.message || 'حدث خطأ أثناء التحديث.');
      }
    } catch (err) {
      console.error('[Update Profile Error]:', err);
      setErrorMsg('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setIsLoading(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-lg my-auto bg-white dark:bg-[#0c1322] rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 text-right max-h-[90vh] overflow-y-auto transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex items-center justify-center text-sky-600 dark:text-sky-400 shadow-xs">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>تعديل بياناتك الأكاديمية</span>
              <Sparkles className="w-4 h-4 text-cyan-500" />
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              النطاق التجريبي الحالي: كلية العلوم — جامعة عين شمس
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0 text-emerald-500" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>الاسم بالكامل</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: مصطفى أسامة"
              required
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-sky-500 transition"
            />
          </div>

          {/* Department */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
              <span>القسم أو الشعبة (كلية العلوم - عين شمس)</span>
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 transition"
            >
              {SCIENCE_DEPARTMENTS.map((dept, idx) => (
                <option key={idx} value={dept} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Academic Year */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              الفرقة الدراسية
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ACADEMIC_YEARS.map((yr, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setAcademicYear(yr)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    academicYear === yr
                      ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-500'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              مجالات اهتمامك (اختر ما يناسبك):
            </label>
            <div className="flex flex-wrap gap-1.5">
              {INTEREST_OPTIONS.map((item, idx) => {
                const isSelected = interests.includes(item);
                return (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => toggleInterest(item)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 text-sky-700 dark:text-sky-300 font-bold'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    {isSelected ? `✓ ${item}` : `+ ${item}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs shadow-xs transition duration-200 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 pt-2"
          >
            <Save className="w-4 h-4" />
            <span>{isLoading ? 'جاري الحفظ...' : 'حفظ التعديلات في ملفي'}</span>
          </button>
        </form>

      </div>
    </div>
  );

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
}
