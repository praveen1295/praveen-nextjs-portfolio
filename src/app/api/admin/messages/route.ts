import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { isSmtpConfigured } from '@/lib/mailer';
import ContactMessage from '@/models/ContactMessage';

export async function GET(req: NextRequest) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const messages = await ContactMessage.find({}).sort({ createdAt: -1 }).limit(100);
    return NextResponse.json({
      success: true,
      messages,
      smtpConfigured: isSmtpConfigured(),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}
