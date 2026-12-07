import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';
import Conversation from '@/models/Conversation';
import aiService from '@/services/aiService';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { studentId, message } = body;

    if (!message || message.trim() === '') {
      return NextResponse.json({ success: false, message: 'محتوى الرسالة فارغ' }, { status: 400 });
    }

    // 1. Load or initialize Student
    let student = null;
    if (studentId) {
      student = await Student.findById(studentId);
    }
    if (!student) {
      student = await Student.create({
        faculty: 'كلية العلوم - جامعة عين شمس'
      });
    }

    // 2. Load or initialize Conversation
    let conversation = await Conversation.findOne({ studentId: student._id });
    if (!conversation) {
      conversation = await Conversation.create({ studentId: student._id, messages: [] });
    }

    // Track if this message will complete onboarding
    const wasAlreadyComplete = student.isOnboardingComplete;

    // 3. Call AI Service abstraction grounded in Science Student Guide
    const aiResult = await aiService.generateAIResponse({
      student,
      conversationHistory: conversation.messages.slice(-8),
      userMessage: message.trim(),
      justCompleted: false
    });

    let finalReply = aiResult.reply;
    const extracted = aiResult.extractedProfile || {};

    // 4. Update Student profile (supports both initial fill and dynamic updates)
    let profileUpdated = false;
    if (extracted.name && extracted.name !== student.name) {
      student.name = extracted.name;
      profileUpdated = true;
    }
    if (extracted.department && extracted.department !== student.department) {
      student.department = extracted.department;
      profileUpdated = true;
    }
    if (extracted.academicYear && extracted.academicYear !== student.academicYear) {
      student.academicYear = extracted.academicYear;
      profileUpdated = true;
    }
    if (extracted.interests && Array.isArray(extracted.interests) && extracted.interests.length > 0) {
      const merged = Array.from(new Set([...(student.interests || []), ...extracted.interests]));
      if (merged.length !== (student.interests || []).length) {
        student.interests = merged;
        profileUpdated = true;
      }
    }

    // Check onboarding completion status
    const isComplete = Boolean(
      student.name &&
      student.department &&
      student.academicYear
    );

    const justCompleted = isComplete && !wasAlreadyComplete && !student.isOnboardingComplete;

    if (justCompleted || (isComplete && !student.isOnboardingComplete)) {
      student.isOnboardingComplete = true;
      profileUpdated = true;
    }

    if (profileUpdated) {
      await student.save();
    }

    // If onboarding just completed, generate completion acknowledgement
    if (justCompleted) {
      try {
        const completionResult = await aiService.generateAIResponse({
          student,
          conversationHistory: conversation.messages.slice(-4),
          userMessage: message.trim(),
          justCompleted: true
        });
        finalReply = completionResult.reply;
      } catch (e) {
        console.warn('[AI API]: Could not get completion reply, using default');
      }
    }

    // 5. Append messages to Conversation history
    conversation.messages.push({ role: 'user', content: message.trim(), createdAt: new Date() });
    conversation.messages.push({ role: 'assistant', content: finalReply, createdAt: new Date() });
    await conversation.save();

    // 6. Return response payload
    return NextResponse.json({
      success: true,
      reply: finalReply,
      studentId: student._id,
      student,
      state: {
        isOnboardingComplete: student.isOnboardingComplete,
        justCompleted,
        name: student.name,
        faculty: 'كلية العلوم - جامعة عين شمس',
        department: student.department,
        academicYear: student.academicYear,
        interests: student.interests
      }
    });
  } catch (error: any) {
    console.error('[AI API Error]:', error);
    return NextResponse.json({
      success: false,
      reply: 'عفواً، حدث خطأ تقني بسيط أثناء معالجة طلبك. يرجى إعادة المحاولة.',
      error: error.message
    }, { status: 500 });
  }
}
