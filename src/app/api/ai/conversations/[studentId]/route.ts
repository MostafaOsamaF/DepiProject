import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Conversation from '@/models/Conversation';

export async function GET(req: NextRequest, { params }: { params: Promise<{ studentId: string }> }) {
  try {
    await connectToDatabase();
    const { studentId } = await params;
    const conversation = await Conversation.findOne({ studentId });
    return NextResponse.json({
      success: true,
      messages: conversation ? conversation.messages : []
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
