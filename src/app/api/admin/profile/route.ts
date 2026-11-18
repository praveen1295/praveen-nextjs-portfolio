import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Profile from '@/models/Profile';

export async function PUT(req: NextRequest) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const updates = (await req.json()) as Record<string, unknown>;
    const profile = await Profile.findOneAndUpdate(
      { key: 'main' },
      { $set: { ...updates, key: 'main' } },
      { new: true, upsert: true, runValidators: true }
    );
    return NextResponse.json({ success: true, profile });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}
