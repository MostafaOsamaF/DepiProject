"use client";
import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Trophy, 
  Search, 
  RefreshCw, 
  Lock, 
  ArrowLeft, 
  Key,
  GraduationCap,
  Microscope,
  Calendar,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldAlert
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authErrorMsg, setAuthErrorMsg] = useState<string | null>(null);
  const [isLockedOut, setIsLockedOut] = useState(false);

  const [activeTab, setActiveTab] = useState<'pending' | 'students'>('pending');
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerMsg, setBannerMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const getAuthHeaders = (): HeadersInit => {
    const token = typeof window !== 'undefined' ? sessionStorage.getItem('sfe_admin_token') : null;
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  // Verify existing session on mount
  useEffect(() => {
    async function verifySession() {
      try {
        const res = await fetch('/api/admin/auth', {
          headers: getAuthHeaders()
        }).then(r => r.json());

        if (res && res.success && res.authenticated) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
          sessionStorage.removeItem('sfe_admin_token');
        }
      } catch (err) {
        setIsAuthenticated(false);
      }
    }

    verifySession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setAuthErrorMsg(null);
    setIsLockedOut(false);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() })
      }).then(r => r.json());

      if (res && res.success) {
        if (res.token) {
          sessionStorage.setItem('sfe_admin_token', res.token);
        }
        setIsAuthenticated(true);
        setPasscode('');
        setAuthErrorMsg(null);
      } else {
        setAuthErrorMsg(res?.message || 'كلمة المرور غير صحيحة.');
        if (res?.code === 'RATE_LIMITED') {
          setIsLockedOut(true);
        }
      }
    } catch (err) {
      setAuthErrorMsg('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } catch (_) {}
    sessionStorage.removeItem('sfe_admin_token');
    setIsAuthenticated(false);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [subsRes, stRes] = await Promise.all([
        fetch('/api/admin/submissions', { headers: getAuthHeaders() }).then(r => r.json()),
        fetch('/api/admin/students', { headers: getAuthHeaders() }).then(r => r.json())
      ]);

      if (subsRes.success) {
        setSubmissions(subsRes.submissions || []);
      } else if (subsRes.status === 401 || subsRes.message?.includes('غير مصرح')) {
        handleLogout();
        return;
      }

      if (stRes.success) {
        setStudents(stRes.students || []);
        setStats(stRes.stats || null);
      }
    } catch (err) {
      console.error('[Admin Load Error]:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const handleAction = async (studentId: string, challengeId: string, action: 'approve' | 'reject') => {
    setActionLoading(`${studentId}-${challengeId}`);
    setBannerMsg(null);
    try {
      const res = await fetch('/api/admin/submissions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ studentId, challengeId, action })
      }).then(r => r.json());

      if (res.success) {
        setBannerMsg({ type: 'success', text: res.message });
        await loadData();
      } else {
        setBannerMsg({ type: 'error', text: res.message || 'حدث خطأ أثناء تنفيذ الإجراء.' });
      }
    } catch (err) {
      setBannerMsg({ type: 'error', text: 'فشل الاتصال بالخادم.' });
    } finally {
      setActionLoading(null);
    }
  };

  // Login Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090d16] p-4 text-right" dir="rtl">
        <div className="w-full max-w-sm bg-[#0f172a] rounded-3xl p-6 border border-indigo-500/30 shadow-2xl space-y-5 text-center transition-colors">
          
          <div className="relative w-14 h-14 flex items-center justify-center mx-auto">
            <div className="absolute inset-0 rounded-2xl bg-indigo-500/20 blur-sm animate-pulse"></div>
            <BrandLogo size="xl" className="relative z-10" />
          </div>

          <div>
            <h2 className="text-lg font-black text-white">لوحة تحكم المساعد الذكي</h2>
            <p className="text-xs text-slate-400 mt-1">النطاق التجريبي الحالي: كلية العلوم — جامعة عين شمس</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="كلمة مرور المسؤول..."
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                disabled={isSubmitting || isLockedOut}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white text-center text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition disabled:opacity-50"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-3 text-slate-400 hover:text-slate-200 transition cursor-pointer"
                title={showPassword ? 'إخفاء' : 'إظهار'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {authErrorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs text-right flex items-start gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">{authErrorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !passcode.trim() || isLockedOut}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-sm transition cursor-pointer shadow-md shadow-indigo-600/20 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'جاري التحقق الأمني...' : 'تسجيل دخول المسؤول'}
            </button>
          </form>

          <div className="p-2.5 rounded-xl bg-[#090d16]/80 border border-slate-800 text-[11px] text-slate-400 text-center leading-relaxed">
            <span className="flex items-center justify-center gap-1 text-cyan-300 font-bold mb-0.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>منطقة مؤمنة ومراقبة</span>
            </span>
            <span>يتم تسجيل عنوان IP ومحاولات الدخول تلقائياً. 5 محاولات خاطئة تؤدي للإغلاق المؤقت.</span>
          </div>

          <div>
            <a href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition">
              <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
              <span>العودة للمنصة الرئيسية</span>
            </a>
          </div>

        </div>
      </div>
    );
  }

  const filteredStudents = students.filter(s => 
    s.name.includes(searchQuery) || 
    s.department.includes(searchQuery) || 
    s.email.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-[#090d16] text-gray-100 p-4 sm:p-8 space-y-6 text-right" dir="rtl">
      
      {/* Top Navbar */}
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <BrandLogo size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white">لوحة إدارة المساعد الذكي</h1>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold">
                جلسة مسؤول نشطة
              </span>
            </div>
            <p className="text-xs text-slate-400">مراجعة التحديات واعتماد النقاط ومتابعة طلاب النطاق التجريبي (كلية العلوم - عين شمس)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer flex items-center gap-2 text-xs font-bold"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>تحديث البيانات</span>
          </button>

          <a
            href="/"
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold border border-slate-700 transition"
          >
            الرئيسية
          </a>

          <button
            onClick={handleLogout}
            className="px-3.5 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold border border-rose-500/30 transition cursor-pointer"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Banner Alert */}
        {bannerMsg && (
          <div className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            bannerMsg.type === 'success' 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}>
            <span>{bannerMsg.text}</span>
            <button onClick={() => setBannerMsg(null)} className="text-gray-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-gray-400 text-xs">
                <span>إجمالي الطلاب</span>
                <Users className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-2xl font-black text-white">{stats.totalStudents}</div>
            </div>

            <div className="glass-card p-4 rounded-2xl border border-indigo-500/30 space-y-1 bg-indigo-500/5">
              <div className="flex items-center justify-between text-cyan-300 text-xs">
                <span>تحديات معلقة (Pending)</span>
                <Clock className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-black text-cyan-300">{submissions.length}</div>
            </div>

            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-gray-400 text-xs">
                <span>إجمالي النقاط الممنوحة</span>
                <Trophy className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-black text-white">{stats.totalPointsAwarded}</div>
            </div>

            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-gray-400 text-xs">
                <span>التحديات المتاحة</span>
                <Microscope className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-2xl font-black text-white">{stats.totalChallengesAvailable}</div>
            </div>
          </div>
        )}

        {/* Tab Selector */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'pending'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/20'
                : 'bg-slate-900 text-gray-400 hover:text-white border border-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>طلبات التحديات المعلقة ({submissions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'students'
                ? 'bg-sfe-blue text-white shadow-lg shadow-sfe-blue/20'
                : 'bg-slate-900 text-gray-400 hover:text-white border border-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>سجل الطلاب ({students.length})</span>
          </button>
        </div>

        {/* TAB 1: PENDING SUBMISSIONS */}
        {activeTab === 'pending' && (
          <div className="space-y-4">
            {submissions.length === 0 ? (
              <div className="py-16 text-center space-y-2 glass-card rounded-3xl border border-slate-800">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-base font-bold text-white">لا توجد تحديات معلقة حالياً</h3>
                <p className="text-xs text-gray-400">جميع التحديات المرسلة تم البت فيها واعتمادها بالكامل!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {submissions.map((item, idx) => {
                  const key = `${item.studentId}-${item.challengeId}`;
                  const isProcessing = actionLoading === key;
                  return (
                    <div 
                      key={idx}
                      className="glass-card p-5 rounded-3xl border border-indigo-500/30 space-y-4 bg-slate-900/60 shadow-xl"
                    >
                      {/* Top row */}
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div>
                          <h4 className="font-black text-sm text-white">{item.studentName}</h4>
                          <p className="text-xs text-cyan-400 font-semibold">{item.department} | {item.academicYear}</p>
                          <p className="text-[10px] text-gray-500 font-mono mt-0.5">{item.email}</p>
                        </div>
                        <div className="flex items-center gap-1 font-bold text-cyan-300 bg-indigo-500/10 px-2.5 py-1 rounded-xl border border-indigo-500/25 text-xs">
                          <Trophy className="w-3.5 h-3.5" />
                          <span>+{item.challengePoints} نقطة</span>
                        </div>
                      </div>

                      {/* Challenge Details */}
                      <div className="space-y-1.5 bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60">
                        <span className="text-[10px] text-gray-400 font-semibold">التحدي المطلوب اعتماده:</span>
                        <h5 className="font-extrabold text-xs text-cyan-300">{item.challengeTitle}</h5>
                        {item.note && (
                          <div className="pt-1.5 border-t border-slate-700/40 text-[11px] text-gray-300">
                            <span className="text-gray-400 font-bold">ملاحظة الطالب: </span>
                            <span>"{item.note}"</span>
                          </div>
                        )}
                        <p className="text-[10px] text-gray-500 pt-1">
                          وقت الإرسال: {new Date(item.submittedAt).toLocaleString('ar-EG')}
                        </p>
                      </div>

                      {/* Approve / Reject buttons */}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => handleAction(item.studentId, item.challengeId, 'approve')}
                          disabled={isProcessing}
                          className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50 shadow-md shadow-emerald-600/20"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{isProcessing ? 'جاري الاعتماد...' : 'قبول واعتماد النقاط ✅'}</span>
                        </button>

                        <button
                          onClick={() => handleAction(item.studentId, item.challengeId, 'reject')}
                          disabled={isProcessing}
                          className="py-2.5 px-4 rounded-xl bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 font-extrabold text-xs flex items-center justify-center gap-1 transition cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>رفض</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ALL STUDENTS */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            {/* Search */}
            <div className="relative max-w-sm">
              <input
                type="text"
                placeholder="ابحث باسم الطالب، القسم، أو الإيميل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-3 pr-9 py-2.5 rounded-xl text-xs bg-slate-900 border border-slate-800 text-white placeholder-gray-500 focus:outline-none focus:border-sfe-blue"
              />
              <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto glass-card rounded-3xl border border-slate-800">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-gray-400 font-extrabold bg-slate-900/50">
                    <th className="p-3.5">الطالب</th>
                    <th className="p-3.5">البريد الإلكتروني</th>
                    <th className="p-3.5">الشعبة / القسم</th>
                    <th className="p-3.5">الفرقة</th>
                    <th className="p-3.5">النقاط</th>
                    <th className="p-3.5">التحديات المنجزة</th>
                    <th className="p-3.5">تاريخ التسجيل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-800/30 transition">
                      <td className="p-3.5 font-bold text-white">{st.name}</td>
                      <td className="p-3.5 text-gray-400 font-mono text-[11px]">{st.email}</td>
                      <td className="p-3.5 text-cyan-400 font-semibold">{st.department}</td>
                      <td className="p-3.5 text-gray-300">{st.academicYear}</td>
                      <td className="p-3.5 font-black text-indigo-400">{st.points} نقطة</td>
                      <td className="p-3.5 text-emerald-400 font-bold">{st.completedCount} منجز</td>
                      <td className="p-3.5 text-gray-500 text-[11px]">{new Date(st.createdAt).toLocaleDateString('ar-EG')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
