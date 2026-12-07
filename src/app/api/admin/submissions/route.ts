import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';
import Challenge from '@/models/Challenge';
import { verifyAdminSession } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  try {
    if (!verifyAdminSession(req)) {
      return NextResponse.json({ success: false, message: 'غير مصرح بالوصول إلى لوحة الإدارة.' }, { status: 401 });
    }

    await connectToDatabase();

    // Find all students with pending challenges
    const students = await Student.find({
      'pendingChallenges.status': 'pending'
    }).populate('pendingChallenges.challenge');

    const pendingList: any[] = [];

    students.forEach((st) => {
      (st.pendingChallenges || []).forEach((item: any) => {
        if (item.status === 'pending') {
          const ch = item.challenge;
          pendingList.push({
            studentId: st._id,
            studentName: st.name || 'بدون اسم',
            email: st.email || 'غير مسجل',
            department: st.department || 'شعبة عامة',
            academicYear: st.academicYear || 'الفرقة الأولى',
            currentPoints: st.points || 0,
            challengeId: ch?._id || item.challenge,
            challengeTitle: ch?.title || 'تحدي كلية العلوم',
            challengeCategory: ch?.category || 'تحدي علمي',
            challengePoints: ch?.points || 15,
            submittedAt: item.submittedAt,
            note: item.note || ''
          });
        }
      });
    });

    // Sort by newest submission first
    pendingList.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

    return NextResponse.json({
      success: true,
      count: pendingList.length,
      submissions: pendingList
    });
  } catch (error: any) {
    console.error('[Admin Submissions GET Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminSession(req)) {
      return NextResponse.json({ success: false, message: 'غير مصرح بالوصول إلى لوحة الإدارة.' }, { status: 401 });
    }

    await connectToDatabase();
    const body = await req.json();
    const { studentId, challengeId, action } = body;

    if (!studentId || !challengeId || !action) {
      return NextResponse.json({ success: false, message: 'بيانات ناقصة' }, { status: 400 });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return NextResponse.json({ success: false, message: 'الطالب غير موجود' }, { status: 404 });
    }

    const challenge = await Challenge.findById(challengeId);
    const pointsAward = challenge?.points || 15;

    // Find pending item
    const pendingItem = (student.pendingChallenges || []).find(
      (p: any) => p.challenge?.toString() === challengeId.toString() && p.status === 'pending'
    );

    if (!pendingItem) {
      return NextResponse.json({ success: false, message: 'هذا التحدي غير معلق أو تم مراجعته مسبقاً' }, { status: 400 });
    }

    if (action === 'approve') {
      pendingItem.status = 'approved';
      if (!student.completedChallenges.includes(challengeId)) {
        student.completedChallenges.push(challengeId);
      }
      student.points = (student.points || 0) + pointsAward;
      await student.save();

      return NextResponse.json({
        success: true,
        message: `تم اعتماد التحدي بنجاح وإضافة ${pointsAward} نقطة للطالب ${student.name}!`,
        newPoints: student.points
      });
    } else if (action === 'reject') {
      pendingItem.status = 'rejected';
      await student.save();

      return NextResponse.json({
        success: true,
        message: `تم رفض التحدي.`
      });
    } else {
      return NextResponse.json({ success: false, message: 'إجراء غير معروف' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('[Admin Submissions Action Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
