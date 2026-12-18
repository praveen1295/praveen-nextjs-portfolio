import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import { FALLBACK_PROJECTS } from '@/data/profileData';

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get('category');
    const includeHidden = req.nextUrl.searchParams.get('includeHidden') === 'true';
    const conn = await connectDB();

    if (!conn) {
      let list = includeHidden
        ? FALLBACK_PROJECTS
        : FALLBACK_PROJECTS.filter((p) => p.isVisible !== false);
      if (category && category !== 'All') {
        list = list.filter((p) => p.category === category);
      }
      return NextResponse.json({ success: true, projects: list });
    }

    const filter: Record<string, unknown> = {};
    if (category && category !== 'All') filter.category = category;
    if (!includeHidden) filter.isVisible = { $ne: false };

    const projects = await Project.find(filter).sort({ order: 1, createdAt: -1 });
    return NextResponse.json({ success: true, projects });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}