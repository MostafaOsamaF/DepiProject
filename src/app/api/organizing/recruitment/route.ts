import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { studentId, phone, reason } = body;

    if (!studentId) {
      return NextResponse.json({ success: false, message: 'مطلوب كود الطالب' }, { status: 400 });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return NextResponse.json({ success: false, message: 'الطالب غير موجود' }, { status: 404 });
    }

    student.isOrganizingApplicant = true;
    student.organizingApplication = {
      phone: phone || '',
      reason: reason || 'متحمس للانضمام وفريق العمل بروح الفريق!',
      submittedAt: new Date()
    };

    student.points = (student.points || 0) + 25;
    await student.save();

    return NextResponse.json({
      success: true,
      message: `شكراً لك${student.name ? ` يا ${student.name}` : ''}! تم تسجيل طلب انضمامك للجنة التنظيم بنجاح وإضافة 25 نقطة لرصيدك.`,
      student
    });
  } catch (error: any) {
    console.error('[Organizing Controller Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
