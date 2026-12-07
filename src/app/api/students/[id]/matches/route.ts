import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await params;
    
    const currentStudent = await Student.findById(id);
    if (!currentStudent) {
      return NextResponse.json({ success: false, message: 'الطالب غير موجود' }, { status: 404 });
    }

    const otherStudents = await Student.find({
      _id: { $ne: currentStudent._id },
      isOnboardingComplete: true
    }).select('name faculty academicYear interests points');

    if (!otherStudents || otherStudents.length === 0) {
      return NextResponse.json({ success: true, matches: [] });
    }

    const currentInterests = new Set(currentStudent.interests || []);

    const scoredMatches = otherStudents.map(other => {
      let score = 0;

      if (currentStudent.faculty && other.faculty === currentStudent.faculty) {
        score += 40;
      }

      if (currentStudent.academicYear && other.academicYear === currentStudent.academicYear) {
        score += 20;
      }

      const sharedInterests = (other.interests || []).filter((interest: string) => currentInterests.has(interest));
      score += sharedInterests.length * 10;

      return {
        _id: other._id,
        name: other.name,
        faculty: other.faculty,
        academicYear: other.academicYear,
        interests: other.interests,
        sharedInterests,
        score
      };
    });

    scoredMatches.sort((a, b) => b.score - a.score);

    return NextResponse.json({
      success: true,
      matches: scoredMatches.slice(0, 10)
    });
  } catch (error: any) {
    console.error('[Matches Controller Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
