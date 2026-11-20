import { connectDB } from '../lib/db';
import Profile from '../models/Profile';
import Project from '../models/Project';
import { FALLBACK_PROFILE, FALLBACK_PROJECTS } from '../data/profileData';

async function seed(): Promise<void> {
  const conn = await connectDB();
  if (!conn) {
    throw new Error('MONGO_URI is missing in .env.local');
  }

  await Profile.findOneAndUpdate(
    { key: 'main' },
    { ...FALLBACK_PROFILE, key: 'main' },
    { upsert: true, new: true }
  );

  await Project.deleteMany({});
  const toInsert = FALLBACK_PROJECTS.map(({ _id, ...rest }) => rest);
  await Project.insertMany(toInsert);

  console.log(`Seeded main profile and ${toInsert.length} portfolio projects.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
