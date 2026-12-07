import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { studentId } = body;

    if (studentId) {
      const existing = await Student.findById(studentId).populate('completedChallenges');
      if (existing) {
        return NextResponse.json({ success: true, student: existing });
      }
    }

    const newStudent = await Student.create({});
    return NextResponse.json({ success: true, student: newStudent }, { status: 201 });
  } catch (error: any) {
    console.error('[Student Controller Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
