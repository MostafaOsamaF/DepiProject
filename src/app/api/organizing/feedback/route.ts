import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { studentId, feedbackList } = body;

    if (!studentId || !Array.isArray(feedbackList)) {
      return NextResponse.json({ success: false, message: 'بيانات التقييم غير مكتملة' }, { status: 400 });
    }

    const formattedFeedback = feedbackList.map((item: any) => ({
      activityTitle: item.activityTitle || 'تقييم عام',
      rating: Number(item.rating) || 5,
      comment: item.comment || '',
      submittedAt: new Date()
    }));

    // Atomically find student and update ONLY if feedback has NOT been submitted yet
    const updatedStudent = await Student.findOneAndUpdate(
      {
        _id: studentId,
        hasSubmittedFeedback: { $ne: true },
        $or: [
          { feedback: { $exists: false } },
          { feedback: { $size: 0 } }
        ]
      },
      {
        $set: {
          hasSubmittedFeedback: true,
          feedback: formattedFeedback
        },
        $inc: { points: 15 }
      },
      { new: true }
    );

    if (!updatedStudent) {
      const existingStudent = await Student.findById(studentId);
      if (!existingStudent) {
        return NextResponse.json({ success: false, message: 'الطالب غير موجود' }, { status: 404 });
      }

      return NextResponse.json({
        success: false,
        code: 'ALREADY_SUBMITTED',
        message: 'لقد قمت بإرسال تقييمك مسبقاً وحصلت على +15 نقطة بالفعل. شكراً لمشاركتك!',
        student: existingStudent
      }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: `شكراً لك${updatedStudent.name ? ` يا ${updatedStudent.name}` : ''}! تم تسجيل تقييمك بنجاح وإضافة 15 نقطة لرصيدك.`,
      student: updatedStudent
    });
  } catch (error: any) {
    console.error('[Submit Feedback Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
