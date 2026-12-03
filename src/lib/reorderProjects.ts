import Project from '@/models/Project';

export async function reorderProjects(movedId: string, desiredOrder: number) {
  const all = await Project.find().sort({ order: 1, createdAt: -1 }).select('_id');
  const others = all.filter((p) => String(p._id) !== String(movedId));

  // Clamp index between 0 and others.length
  const idx = Math.max(0, Math.min(others.length, Math.floor(desiredOrder) - 1));
  others.splice(idx, 0, { _id: movedId } as (typeof all)[number]);

  const ops = others.map((p, i) => ({
    updateOne: {
      filter: { _id: p._id },
      update: { $set: { order: i + 1 } },
    },
  }));

  if (ops.length > 0) {
    await Project.bulkWrite(ops);
  }
}