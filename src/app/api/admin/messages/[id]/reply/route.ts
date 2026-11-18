import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { sendReplyEmail } from '@/lib/mailer';
import ContactMessage from '@/models/ContactMessage';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { subject, body } = (await req.json()) as { subject?: string; body?: string };
    if (!subject || !body) {
      return NextResponse.json(
        { success: false, message: 'Subject and reply body are required.' },
        { status: 400 }
      );
    }

    await connectDB();
    const { id } = await context.params;
    const msg = await ContactMessage.findById(id);
    if (!msg) {
      return NextResponse.json({ success: false, message: 'Message not found' }, { status: 404 });
    }

    const emailResult = await sendReplyEmail({ to: msg.email, subject, text: body });

    msg.status = 'REPLIED';
    msg.replySubject = subject;
    msg.replyBody = body;
    msg.repliedAt = new Date();
    await msg.save();

    return NextResponse.json({
      success: true,
      emailSent: emailResult.sent,
      reason: emailResult.reason || null,
      inquiry: msg,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}
