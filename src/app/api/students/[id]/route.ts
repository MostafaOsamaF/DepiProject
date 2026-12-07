import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const student = await Student.findById(id).populate('completedChallenges');
    
    if (!student) {
      return NextResponse.json({ success: false, message: 'الطالب غير موجود' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, student });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await req.json();
    const { name, department, academicYear, interests, email } = body;

    const student = await Student.findById(id);
    if (!student) {
      return NextResponse.json({ success: false, message: 'الطالب غير موجود' }, { status: 404 });
    }

    if (name && typeof name === 'string') student.name = name.trim();
    if (department && typeof department === 'string') student.department = department.trim();
    if (academicYear && typeof academicYear === 'string') student.academicYear = academicYear.trim();
    if (Array.isArray(interests)) student.interests = interests;
    if (email && typeof email === 'string') student.email = email.trim().toLowerCase();

    // If student has name, department, and academicYear, mark onboarding as complete
    if (student.name && student.department && student.academicYear) {
      student.isOnboardingComplete = true;
    }

    await student.save();

    return NextResponse.json({
      success: true,
      message: 'تم تحديث بيانات ملفك الشخصي بنجاح!',
      student
    });
  } catch (error: any) {
    console.error('[Student Patch Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
