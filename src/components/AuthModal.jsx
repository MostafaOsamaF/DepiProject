"use client";
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Lock, 
  Mail, 
  CheckCircle2, 
  X, 
  AlertCircle, 
  ArrowLeft, 
  LogIn, 
  UserPlus, 
  ShieldCheck, 
  User, 
  GraduationCap, 
  Building2, 
  Eye, 
  EyeOff, 
  Sparkles 
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const ACADEMIC_YEARS = [
  'الفرقة الأولى',
  'الفرقة الثانية',
  'الفرقة الثالثة',
  'الفرقة الرابعة'
];

const SCIENCE_DEPARTMENTS = [
  'شعبة العلوم الطبيعية (سنة أولى)',
  'شعبة العلوم البيولوجية (سنة أولى)',
  'شعبة العلوم الجيولوجية (سنة أولى)',
  'شعبة العلوم الكيميائية (سنة أولى)',
  'قسم علوم الحاسب',
  'قسم الكيمياء',
  'قسم الكيمياء الحيوية',
  'قسم الميكروبيولوجي',
  'قسم الفيزياء',
  'قسم الفيزياء الحيوية',
  'قسم الرياضيات',
  'قسم الإحصاء الرياضي',
  'قسم الجيولوجيا',
  'قسم الجيوفيزياء',
  'قسم علم النبات',
  'قسم علم الحيوان',
  'قسم علم الحشرات',
  'برنامج جيوفيزياء البترول',
  'برنامج مزدوج: علوم حاسب / رياضيات',
  'برنامج مزدوج: فيزياء / رياضيات',
  'برنامج مزدوج: كيمياء / ميكروبيولوجي',
  'برنامج مزدوج: كيمياء / كيمياء حيوية'
];

export default function AuthModal({ student, isOpen, onClose, onAuthSuccess }) {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState(student?.email ? 'login' : 'register');
  const [name, setName] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isEmailExistsError, setIsEmailExistsError] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [autoFilled, setAutoFilled] = useState({ name: false, academicYear: false, department: false });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pre-fill fields whenever the modal opens or student state updates
  useEffect(() => {
    if (isOpen && student) {
      const hasName = Boolean(student.name && student.name.trim() && student.name !== 'طالب كلية العلوم');
      const hasYear = Boolean(student.academicYear && student.academicYear.trim());
      const hasDept = Boolean(student.department && student.department.trim());

      setName(hasName ? student.name : '');
      setAcademicYear(hasYear ? student.academicYear : '');
      setDepartment(hasDept ? student.department : '');
      if (student.email) setEmail(student.email);

      setAutoFilled({
        name: hasName,
        academicYear: hasYear,
        department: hasDept
      });
      setErrorMsg(null);
      setIsEmailExistsError(false);
      setSuccessMsg(null);
    }
  }, [isOpen, student]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    setErrorMsg(null);
    setIsEmailExistsError(false);
    setSuccessMsg(null);

    // Validation for registration mode
    if (mode === 'register') {
      if (!name || !name.trim()) {
        setErrorMsg('يرجى إدخال اسمك الكامل.');
        return;
      }
      if (!academicYear || !academicYear.trim()) {
        setErrorMsg('يرجى اختيار الفرقة الدراسية.');
        return;
      }
      if (!department || !department.trim()) {
        setErrorMsg('يرجى اختيار القسم أو الشعبة.');
        return;
      }
    }

    if (!email || !email.trim()) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني.');
      return;
    }
    if (!password || password.trim().length < 4) {
      setErrorMsg('كلمة المرور يجب ألا تقل عن 4 خانات.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/students/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: mode === 'register' ? 'link' : 'login',
          email: email.trim(),
          password: password.trim(),
          studentId: student?._id,
          name: name.trim(),
          academicYear,
          department
        })
      }).then(r => r.json());

      if (res && res.success && res.student) {
        setSuccessMsg(res.message);
        localStorage.setItem('sfe_student_id', res.student._id);
        setTimeout(() => {
          if (onAuthSuccess) onAuthSuccess(res.student);
          onClose();
        }, 1100);
      } else {
        const msg = res?.message || 'حدث خطأ أثناء معالجة الطلب.';
        setErrorMsg(msg);
        if (res?.code === 'EMAIL_EXISTS' || msg.includes('مسجل بالفعل')) {
          setIsEmailExistsError(true);
        }
      }
    } catch (err) {
      console.error('[Auth Error]:', err);
      setErrorMsg('حدث انقطاع في الاتصال بالخادم، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchToLogin = () => {
    setMode('login');
    setErrorMsg(null);
    setIsEmailExistsError(false);
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-md my-auto bg-white dark:bg-[#0f172a] rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-indigo-500/30 shadow-2xl space-y-4 text-right transition-colors max-h-[95vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          aria-label="إغلاق"
          className="absolute top-4 left-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Brand Header */}
        <div className="flex items-center gap-3 pt-1">
          <BrandLogo size="lg" />
          <div>
            <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white">
              {mode === 'register' ? 'إنشاء وتأمين حسابك' : 'تسجيل الدخول'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
              {mode === 'register' 
                ? 'احفظ محادثاتك وبياناتك الدراسية في منصة AI Assistant.'
                : 'ادخل ببياناتك لاستعادة محادثاتك وتحدياتك ونقاطك.'}
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setMode('register'); setErrorMsg(null); setIsEmailExistsError(false); setSuccessMsg(null); }}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
              mode === 'register'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>إنشاء حساب جديد</span>
          </button>
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(null); setIsEmailExistsError(false); setSuccessMsg(null); }}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
              mode === 'login'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>تسجيل الدخول</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 pt-1">

          {/* Registration Extra Fields: Name, Year, Department */}
          {mode === 'register' && (
            <>
              {/* Full Name */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1">
                    <User className="w-3 h-3 text-indigo-500 dark:text-cyan-400" />
                    <span>الاسم الكامل:</span>
                  </label>
                  {autoFilled.name && (
                    <span className="text-[10px] text-indigo-700 dark:text-cyan-300 bg-indigo-500/10 px-1.5 py-0.2 rounded border border-indigo-500/20 font-semibold flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-indigo-500 dark:text-cyan-400" />
                      <span>معبأ من المحادثة</span>
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="اكتب اسمك الثلاثي أو الثنائي"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (autoFilled.name) setAutoFilled(prev => ({ ...prev, name: false }));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-500 focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>

              {/* Academic Year */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span>الفرقة الدراسية:</span>
                  </label>
                  {autoFilled.academicYear && (
                    <span className="text-[10px] text-indigo-700 dark:text-cyan-300 bg-indigo-500/10 px-1.5 py-0.2 rounded border border-indigo-500/20 font-semibold flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-indigo-500 dark:text-cyan-400" />
                      <span>معبأ من المحادثة</span>
                    </span>
                  )}
                </div>
                <select
                  required
                  value={academicYear}
                  onChange={(e) => {
                    setAcademicYear(e.target.value);
                    if (autoFilled.academicYear) setAutoFilled(prev => ({ ...prev, academicYear: false }));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-500 focus:ring-1 focus:ring-indigo-500 transition"
                >
                  <option value="">-- اختر الفرقة الدراسية --</option>
                  {ACADEMIC_YEARS.map((yr, idx) => (
                    <option key={idx} value={yr}>{yr}</option>
                  ))}
                </select>
              </div>

              {/* Department / Program */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span>القسم / التخصص (تجريبي: علوم عين شمس):</span>
                  </label>
                  {autoFilled.department && (
                    <span className="text-[10px] text-indigo-700 dark:text-cyan-300 bg-indigo-500/10 px-1.5 py-0.2 rounded border border-indigo-500/20 font-semibold flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-indigo-500 dark:text-cyan-400" />
                      <span>معبأ من المحادثة</span>
                    </span>
                  )}
                </div>
                <select
                  required
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    if (autoFilled.department) setAutoFilled(prev => ({ ...prev, department: false }));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-500 focus:ring-1 focus:ring-indigo-500 transition"
                >
                  <option value="">-- اختر القسم أو الشعبة --</option>
                  {SCIENCE_DEPARTMENTS.map((dept, idx) => (
                    <option key={idx} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* Email */}
          <div className="space-y-1">
            <label className="text-xs text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
              <span>البريد الإلكتروني:</span>
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="student@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-3 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-500 focus:ring-1 focus:ring-indigo-500 text-left transition"
                dir="ltr"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-xs text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
              <span>كلمة المرور:</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-500 focus:ring-1 focus:ring-indigo-500 text-left transition"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer"
                title={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Alerts */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs animate-fade-in">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span className="font-medium">{errorMsg}</span>
              </div>
              
              {/* 1-Click Action to switch to login if email already exists */}
              {isEmailExistsError && (
                <button
                  type="button"
                  onClick={handleSwitchToLogin}
                  className="mt-2.5 w-full py-1.5 px-3 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-800 dark:text-cyan-300 font-bold text-xs border border-indigo-500/40 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>اضغط هنا لتسجيل الدخول بهذا البريد</span>
                </button>
              )}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
              <span className="font-bold">{successMsg}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-black text-xs shadow-md shadow-indigo-600/20 transition duration-200 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
          >
            <span>{isLoading ? 'جاري المعالجة...' : mode === 'register' ? 'حفظ وتأمين حسابي' : 'تسجيل الدخول'}</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-0.5 text-center">
          <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
            <span>بياناتك محفوظة بأمان ضمن حسابك في منصة المساعد الذكي للطلاب</span>
          </p>
        </div>

      </div>
    </div>
  );

  if (!mounted || typeof document === 'undefined') {
    return null;
  }

  return createPortal(modalContent, document.body);
}

