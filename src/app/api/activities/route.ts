import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Activity from '@/models/Activity';

export async function GET() {
  try {
    await connectToDatabase();
    const activities = await Activity.find({ isActive: true }).sort({ startTime: 1 });
    return NextResponse.json({ success: true, activities });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
