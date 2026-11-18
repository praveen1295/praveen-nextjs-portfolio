import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';

export async function POST(req: NextRequest) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const body = (await req.json()) as { slug?: string; name?: string } & Record<string, unknown>;
    const slug =
      body.slug ||
      `${(body.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    const project = await Project.create({ ...body, slug });
    return NextResponse.json({ success: true, project }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}
