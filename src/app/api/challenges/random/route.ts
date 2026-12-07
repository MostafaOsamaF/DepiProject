import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Challenge from '@/models/Challenge';
import Student from '@/models/Student';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');
    let excludedIds: any[] = [];

    if (studentId && studentId !== 'undefined') {
      const student = await Student.findById(studentId);
      if (student) {
        // Exclude completed challenges
        const completed = student.completedChallenges || [];
        // Exclude pending challenges
        const pending = (student.pendingChallenges || [])
          .filter((p: any) => p.status === 'pending')
          .map((p: any) => p.challenge);

        excludedIds = [...completed, ...pending];
      }
    }

    const availableChallenges = await Challenge.find({
      isActive: true,
      _id: { $nin: excludedIds }
    });

    if (availableChallenges.length === 0) {
      const allActive = await Challenge.find({ isActive: true });
      if (allActive.length === 0) {
        return NextResponse.json({ success: false, message: 'لا توجد تحديات متاحة حالياً' });
      }
      
      const randomFallback = allActive[Math.floor(Math.random() * allActive.length)];
      return NextResponse.json({
        success: true,
        challenge: randomFallback,
        allCompleted: true,
        message: 'لقد قمت بإنجاز أو إرسال جميع التحديات الـ 50! يمكنك إعادة التحديات السابقة.'
      });
    }

    const randomIndex = Math.floor(Math.random() * availableChallenges.length);
    const challenge = availableChallenges[randomIndex];

    return NextResponse.json({
      success: true,
      challenge,
      allCompleted: false
    });
  } catch (error: any) {
    console.error('[Challenge Controller Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
