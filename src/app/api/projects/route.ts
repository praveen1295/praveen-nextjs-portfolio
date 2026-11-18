import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import { FALLBACK_PROJECTS } from '@/data/profileData';

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get('category');
    const conn = await connectDB();
    if (!conn) {
      const list =
        category && category !== 'All'
          ? FALLBACK_PROJECTS.filter((p) => p.category === category)
          : FALLBACK_PROJECTS;
      return NextResponse.json({ success: true, projects: list });
    }

    const filter = category && category !== 'All' ? { category } : {};
    const projects = await Project.find(filter).sort({ order: 1, createdAt: -1 });
    return NextResponse.json({ success: true, projects });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}
