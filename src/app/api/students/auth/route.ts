import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { action, email, password, studentId, name, academicYear, department } = body;

    if (!email || !password) {
      return NextResponse.json({ success: false, message: 'يرجى إدخال البريد الإلكتروني وكلمة المرور' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (cleanPass.length < 4) {
      return NextResponse.json({ success: false, message: 'كلمة المرور يجب ألا تقل عن 4 أحرف أو أرقام' }, { status: 400 });
    }

    // ── 1. LOGIN ACTION ─────────────────────────────────────────────
    if (action === 'login') {
      const student = await Student.findOne({ email: cleanEmail });
      if (!student) {
        return NextResponse.json({ success: false, message: 'البريد الإلكتروني غير مسجل، يمكنك إنشاء حساب جديد.' }, { status: 404 });
      }

      if (student.password !== cleanPass) {
        return NextResponse.json({ success: false, message: 'كلمة المرور غير صحيحة، يرجى المحاولة مجدداً.' }, { status: 401 });
      }

      return NextResponse.json({
        success: true,
        message: `أهلاً بك مجدداً يا ${student.name || 'زميلنا'}!`,
        student
      });
    }

    // ── 2. REGISTER / LINK ACTION ──────────────────────────────────
    if (action === 'register' || action === 'link') {
      // Check if email already taken by another student
      const existing = await Student.findOne({ email: cleanEmail });
      if (existing && (!studentId || existing._id.toString() !== studentId)) {
        return NextResponse.json({ 
          success: false, 
          code: 'EMAIL_EXISTS',
          message: 'هذا البريد الإلكتروني مسجل بالفعل لطالب آخر، يمكنك تسجيل الدخول به.' 
        }, { status: 409 });
      }

      let student = null;
      if (studentId) {
        student = await Student.findById(studentId);
      }

      if (student) {
        student.email = cleanEmail;
        student.password = cleanPass;
        if (name && name.trim()) student.name = name.trim();
        if (academicYear && academicYear.trim()) student.academicYear = academicYear.trim();
        if (department && department.trim()) student.department = department.trim();

        if (student.name && student.academicYear && student.department) {
          student.isOnboardingComplete = true;
        }

        await student.save();
      } else {
        student = await Student.create({
          email: cleanEmail,
          password: cleanPass,
          name: name?.trim() || null,
          academicYear: academicYear?.trim() || null,
          department: department?.trim() || null,
          faculty: 'كلية العلوم - جامعة عين شمس',
          isOnboardingComplete: Boolean(name?.trim() && academicYear?.trim() && department?.trim())
        });
      }

      return NextResponse.json({
        success: true,
        message: 'تم حفظ وتأمين حسابك وبياناتك الأكاديمية بنجاح!',
        student
      });
    }

    return NextResponse.json({ success: false, message: 'إجراء غير معروف' }, { status: 400 });
  } catch (error: any) {
    console.error('[Student Auth Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
