import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Activity from '@/models/Activity';
import Student from '@/models/Student';

export async function GET(req: NextRequest, { params }: { params: Promise<{ studentId: string }> }) {
  try {
    await connectToDatabase();
    const { studentId } = await params;

    const student = await Student.findById(studentId);
    if (!student) {
      return NextResponse.json({ success: false, message: 'الطالب غير موجود' }, { status: 404 });
    }

    const activities = await Activity.find({ isActive: true });
    const studentInterests = new Set(student.interests || []);

    const scored = activities.map((act: any) => {
      let matchedCount = 0;
      const matchedTags: string[] = [];

      (act.interests || []).forEach((tag: string) => {
        if (studentInterests.has(tag)) {
          matchedCount++;
          matchedTags.push(tag);
        }
      });

      let recommendationLevel = 'أنشطة أخرى';
      if (matchedCount >= 2) {
        recommendationLevel = 'موصى به بشدة';
      } else if (matchedCount === 1) {
        recommendationLevel = 'موصى به';
      }

      return {
        ...act.toObject(),
        score: matchedCount,
        matchedTags,
        recommendationLevel,
        reason: matchedTags.length > 0
          ? `موصى به لأنك مهتم بـ (${matchedTags.join(' • ')})`
          : 'من الأنشطة العامة المميزة في الاستقبال'
      };
    });

    scored.sort((a, b) => b.score - a.score);

    return NextResponse.json({
      success: true,
      recommended: scored.filter(a => a.score > 0),
      all: scored
    });
  } catch (error: any) {
    console.error('[Activity Controller Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
