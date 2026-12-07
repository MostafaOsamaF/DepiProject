import { NextRequest } from 'next/server';
import crypto from 'crypto';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;   // 15 minutes
const SESSION_EXPIRATION_MS = 8 * 60 * 60 * 1000; // 8 hours

interface AttemptRecord {
  count: number;
  firstAttempt: number;
  blockedUntil: number;
}

// In-memory sliding window store for IP rate limiting
const loginAttempts = new Map<string, AttemptRecord>();

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || '127.0.0.1';
}

export function checkRateLimit(ip: string): { allowed: boolean; remainingAttempts: number; retryAfterSec: number } {
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (!record) {
    return { allowed: true, remainingAttempts: MAX_FAILED_ATTEMPTS, retryAfterSec: 0 };
  }

  // Check if currently locked out
  if (record.blockedUntil > now) {
    const retryAfterSec = Math.ceil((record.blockedUntil - now) / 1000);
    return { allowed: false, remainingAttempts: 0, retryAfterSec };
  }

  // If the window has expired, reset
  if (now - record.firstAttempt > ATTEMPT_WINDOW_MS) {
    loginAttempts.delete(ip);
    return { allowed: true, remainingAttempts: MAX_FAILED_ATTEMPTS, retryAfterSec: 0 };
  }

  const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - record.count);
  return { allowed: remaining > 0, remainingAttempts: remaining, retryAfterSec: 0 };
}

export function recordFailedAttempt(ip: string): { remainingAttempts: number; isBlocked: boolean; retryAfterSec: number } {
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (!record || (now - record.firstAttempt > ATTEMPT_WINDOW_MS && record.blockedUntil <= now)) {
    loginAttempts.set(ip, { count: 1, firstAttempt: now, blockedUntil: 0 });
    return { remainingAttempts: MAX_FAILED_ATTEMPTS - 1, isBlocked: false, retryAfterSec: 0 };
  }

  record.count += 1;
  if (record.count >= MAX_FAILED_ATTEMPTS) {
    record.blockedUntil = now + LOCKOUT_DURATION_MS;
    const retryAfterSec = Math.ceil(LOCKOUT_DURATION_MS / 1000);
    return { remainingAttempts: 0, isBlocked: true, retryAfterSec };
  }

  const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - record.count);
  return { remainingAttempts: remaining, isBlocked: false, retryAfterSec: 0 };
}

export function resetAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

export function verifyAdminPassword(passcode: string): boolean {
  if (!passcode) return false;
  const expectedPassword = process.env.ADMIN_PASSWORD?.trim() || 'ScienceSUFS#2026@Adm!n';

  // Constant-time comparison using SHA-256 digests
  const hashGiven = crypto.createHash('sha256').update(passcode).digest();
  const hashExpected = crypto.createHash('sha256').update(expectedPassword).digest();

  return crypto.timingSafeEqual(hashGiven, hashExpected);
}

export function createAdminToken(): string {
  const secret = process.env.ADMIN_JWT_SECRET || 'sufs_admin_secure_key_ain_shams_science_2026';
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + SESSION_EXPIRATION_MS
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');

  return `${payloadB64}.${signature}`;
}

export function verifyAdminToken(token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  const secret = process.env.ADMIN_JWT_SECRET || 'sufs_admin_secure_key_ain_shams_science_2026';

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [payloadB64, signature] = parts;
  const expectedSignature = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');

  // Constant-time check on signature
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSignature);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload.role !== 'admin') return false;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function verifyAdminSession(req: NextRequest): boolean {
  // 1. Check HttpOnly Cookie
  const cookieToken = req.cookies.get('sfe_admin_token')?.value;
  if (cookieToken && verifyAdminToken(cookieToken)) {
    return true;
  }

  // 2. Check Authorization Header (Bearer token)
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.substring(7).trim();
    if (verifyAdminToken(bearerToken)) {
      return true;
    }
  }

  return false;
}
