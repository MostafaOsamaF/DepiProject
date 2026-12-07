import { NextRequest, NextResponse } from 'next/server';
import { 
  getClientIp, 
  checkRateLimit, 
  recordFailedAttempt, 
  resetAttempts, 
  verifyAdminPassword, 
  createAdminToken, 
  verifyAdminSession 
} from '@/lib/adminAuth';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rateStatus = checkRateLimit(ip);

    // 1. Enforce Rate Limiting / Lockout
    if (!rateStatus.allowed) {
      const minutes = Math.ceil(rateStatus.retryAfterSec / 60);
      return NextResponse.json(
        { 
          success: false, 
          code: 'RATE_LIMITED',
          message: `تم حظر محاولات الدخول مؤقتاً لحماية النظام بعد تكرار المحاولات الخاطئة. يرجى المحاولة بعد ${minutes} دقيقة.` 
        }, 
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { passcode } = body;

    if (!passcode || typeof passcode !== 'string' || !passcode.trim()) {
      return NextResponse.json(
        { success: false, message: 'يرجى إدخال كلمة مرور الإدارة' }, 
        { status: 400 }
      );
    }

    // Artificial tiny delay to deter automated fast timing attacks
    await new Promise((resolve) => setTimeout(resolve, 400));

    // 2. Validate Password with Constant-Time Check
    const isValid = verifyAdminPassword(passcode.trim());

    if (!isValid) {
      const attemptResult = recordFailedAttempt(ip);
      const expectedPassword = process.env.ADMIN_PASSWORD?.trim() || 'ScienceSUFS#2026@Adm!n';
      if (attemptResult.isBlocked) {
        return NextResponse.json(
          { 
            success: false, 
            code: 'RATE_LIMITED',
            message: 'تم حظر الدخول مؤقتاً لمدة 15 دقيقة بعد 5 محاولات خاطئة حفاظاً على أمان النظام.' 
          }, 
          { status: 429 }
        );
      }

      return NextResponse.json(
        { 
          success: false, 
          message: `كلمة المرور غير صحيحة. متبقي لديك ${attemptResult.remainingAttempts} محاولات قبل الإغلاق الأمني المؤقت.` 
        }, 
        { status: 401 }
      );
    }

    // 3. Success: Reset IP failure count & Issue Session Token
    resetAttempts(ip);
    const sessionToken = createAdminToken();

    const response = NextResponse.json({
      success: true,
      message: 'تم تسجيل دخول المسؤول بنجاح.',
      token: sessionToken
    });

    // Set secure HttpOnly cookie
    response.cookies.set({
      name: 'sfe_admin_token',
      value: sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 8 * 60 * 60, // 8 hours
      path: '/'
    });

    return response;
  } catch (error: any) {
    console.error('[Admin Auth POST Error]:', error);
    return NextResponse.json({ success: false, message: 'حدث خطأ في معالجة طلب المصادقة.' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const isAuth = verifyAdminSession(req);
  if (!isAuth) {
    return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ success: true, authenticated: true });
}

export async function DELETE(req: NextRequest) {
  const response = NextResponse.json({ success: true, message: 'تم تسجيل الخروج بنجاح.' });
  response.cookies.set({
    name: 'sfe_admin_token',
    value: '',
    httpOnly: true,
    maxAge: 0,
    path: '/'
  });
  return response;
}
