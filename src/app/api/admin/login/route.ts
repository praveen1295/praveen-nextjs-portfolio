import { NextRequest, NextResponse } from 'next/server';
import { signToken } from '@/lib/auth';
import { isSmtpConfigured } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  const { password } = (await req.json()) as { password?: string };
  const expected = process.env.ADMIN_PASSWORD || 'admin123';

  if (!password || password !== expected) {
    return NextResponse.json(
      { success: false, message: 'Invalid admin password' },
      { status: 401 }
    );
  }

  const token = signToken({
    role: 'admin',
    exp: Date.now() + 24 * 60 * 60 * 1000,
  });

  return NextResponse.json({
    success: true,
    token,
    smtpConfigured: isSmtpConfigured(),
  });
}
