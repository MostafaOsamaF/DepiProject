import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Challenge from '@/models/Challenge';
import Student from '@/models/Student';

export async function POST(req: NextRequest, { params }: { params: Promise<{ challengeId: string }> }) {
  try {
    await connectToDatabase();
    const { challengeId } = await params;
    const body = await req.json();
    const { studentId, note } = body;

    if (!studentId) {
      return NextResponse.json({ success: false, message: 'مطلوب كود الطالب (studentId)' }, { status: 400 });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return NextResponse.json({ success: false, message: 'الطالب غير موجود' }, { status: 404 });
    }

    const challenge = await Challenge.findById(challengeId);
    if (!challenge) {
      return NextResponse.json({ success: false, message: 'التحدي غير موجود' }, { status: 404 });
    }

    // Check if already pending
    const isAlreadyPending = (student.pendingChallenges || []).some(
      (p: any) => p.challenge?.toString() === challengeId && p.status === 'pending'
    );

    if (isAlreadyPending) {
      return NextResponse.json({
        success: true,
        isPending: true,
        message: 'التحدي ده قيد المراجعة بالفعل عند الأدمن (Pending)!'
      });
    }

    // Check if already completed
    const isAlreadyCompleted = (student.completedChallenges || []).some(
      (id: any) => id.toString() === challengeId
    );

    if (isAlreadyCompleted) {
      return NextResponse.json({
        success: false,
        message: 'لقد قمت بإنجاز هذا التحدي مسبقاً وتم اعتماد نقاطه!'
      }, { status: 400 });
    }

    // Add to pendingChallenges
    if (!student.pendingChallenges) {
      student.pendingChallenges = [];
    }

    student.pendingChallenges.push({
      challenge: challenge._id,
      submittedAt: new Date(),
      note: note || '',
      status: 'pending'
    });

    await student.save();

    return NextResponse.json({
      success: true,
      isPending: true,
      message: 'تم إرسال التحدي بنجاح! التحدي الآن قيد المراجعة (Pending) وسيتم إضافة النقاط بعد مراجعة واعتماد المشرف.',
      points: challenge.points,
      pendingCount: student.pendingChallenges.filter((p: any) => p.status === 'pending').length
    });
  } catch (error: any) {
    console.error('[Submit Challenge Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
