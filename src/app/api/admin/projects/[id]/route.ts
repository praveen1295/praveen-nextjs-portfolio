import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { reorderProjects } from '@/lib/reorderProjects';
import Project from '@/models/Project';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, message: 'Database not connected. Check MONGO_URI in .env.local' },
        { status: 503 }
      );
    }

    const { id } = await context.params;
    const body = await req.json();
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };

    const project = await Project.findOneAndUpdate(
      query,
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!project) {
      return NextResponse.json(
        { success: false, message: 'Project not found in DB. Run npm run seed first.' },
        { status: 404 }
      );
    }

    if (body.order !== undefined) {
      await reorderProjects(String(project._id), Number(body.order) || 1);
    }

    const updated = await Project.findById(project._id);
    return NextResponse.json({ success: true, project: updated || project });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, message: 'Database not connected' },
        { status: 503 }
      );
    }

    const { id } = await context.params;
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
    const deleted = await Project.findOneAndDelete(query);

    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Project not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}