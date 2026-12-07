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

    const students = await Student.find({})
      .sort({ createdAt: -1 })
      .select('name email faculty department academicYear points isOnboardingComplete completedChallenges pendingChallenges createdAt');

    const totalChallenges = await Challenge.countDocuments({ isActive: true });

    let totalPointsAwarded = 0;
    let totalPendingChallenges = 0;

    const studentList = students.map((st) => {
      totalPointsAwarded += st.points || 0;
      const pendingCount = (st.pendingChallenges || []).filter((p: any) => p.status === 'pending').length;
      totalPendingChallenges += pendingCount;

      return {
        id: st._id,
        name: st.name || 'مجهول',
        email: st.email || 'لم يسجل إيميل',
        faculty: st.faculty,
        department: st.department || 'شعبة عامة',
        academicYear: st.academicYear || 'الفرقة الأولى',
        points: st.points || 0,
        completedCount: (st.completedChallenges || []).length,
        pendingCount,
        isOnboardingComplete: st.isOnboardingComplete,
        createdAt: st.createdAt
      };
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalStudents: students.length,
        totalPointsAwarded,
        totalPendingChallenges,
        totalChallengesAvailable: totalChallenges
      },
      students: studentList
    });
  } catch (error: any) {
    console.error('[Admin Students GET Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
