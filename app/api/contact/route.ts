import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  createRateLimitErrorResponse,
  applyRateLimitHeaders,
} from '@/lib/rateLimit';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;

function sanitizeSingleLine(value: string): string {
  return value.replace(CONTROL_CHARS_REGEX, '').trim();
}

export async function POST(req: NextRequest) {
  // Enforce contact-specific rate limit: Max 5 submissions per 10 minutes per IP
  const rateLimitResult = checkRateLimit(req, {
    windowMs: 10 * 60 * 1000,
    maxRequests: 5,
    keyPrefix: 'contact_submit',
  });

  if (!rateLimitResult.success) {
    return createRateLimitErrorResponse(
      rateLimitResult,
      'You have sent too many contact requests recently. Please wait a few minutes before submitting again.'
    );
  }

  try {
    const rawBody: unknown = await req.json();
    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      const response = NextResponse.json(
        { error: 'Invalid request body.' },
        { status: 400 }
      );
      return applyRateLimitHeaders(response, rateLimitResult);
    }

    const { name, email, subject, message } = rawBody as {
      name?: unknown;
      email?: unknown;
      subject?: unknown;
      message?: unknown;
    };

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string' ||
      (subject !== undefined && typeof subject !== 'string')
    ) {
      const response = NextResponse.json(
        { error: 'Name, email, and message must be valid text values.' },
        { status: 400 }
      );
      return applyRateLimitHeaders(response, rateLimitResult);
    }

    const cleanName = sanitizeSingleLine(name);
    const cleanEmail = sanitizeSingleLine(email);
    const cleanSubject = subject ? sanitizeSingleLine(subject) : '';
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      const response = NextResponse.json(
        { error: 'Name, email, and message are required.' },
        { status: 400 }
      );
      return applyRateLimitHeaders(response, rateLimitResult);
    }

    if (
      cleanName.length > 120 ||
      cleanEmail.length > 254 ||
      cleanSubject.length > 200 ||
      cleanMessage.length > 4000
    ) {
      const response = NextResponse.json(
        { error: 'One or more fields exceed the maximum allowed length.' },
        { status: 400 }
      );
      return applyRateLimitHeaders(response, rateLimitResult);
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      const response = NextResponse.json(
        { error: 'Invalid email format.' },
        { status: 400 }
      );
      return applyRateLimitHeaders(response, rateLimitResult);
    }

    // Simulate network delay for realistic feedback without logging raw PII
    await new Promise((resolve) => setTimeout(resolve, 800));

    const response = NextResponse.json({
      success: true,
      message: `Thank you, ${cleanName}! Your message has been received. Aditha will get back to you shortly.`,
    });

    return applyRateLimitHeaders(response, rateLimitResult);
  } catch {
    const response = NextResponse.json(
      { error: 'Failed to process request. Please try again.' },
      { status: 400 }
    );
    return applyRateLimitHeaders(response, rateLimitResult);
  }
}
