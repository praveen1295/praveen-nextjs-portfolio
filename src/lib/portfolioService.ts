import { connectDB } from '@/lib/db';
import Profile from '@/models/Profile';
import Project from '@/models/Project';
import { FALLBACK_PROFILE, FALLBACK_PROJECTS } from '@/data/profileData';
import { ProfileData, ProjectItem } from '@/types/portfolio';

export async function getPortfolioData(): Promise<{
  profile: ProfileData;
  projects: ProjectItem[];
}> {
  try {
    const conn = await connectDB();
    if (!conn) {
      return { profile: FALLBACK_PROFILE, projects: FALLBACK_PROJECTS };
    }

    const [dbProfile, dbProjects] = await Promise.all([
      Profile.findOne({ key: 'main' }).lean(),
      Project.find({}).sort({ order: 1, createdAt: -1 }).lean(),
    ]);

    const profile: ProfileData = dbProfile
      ? JSON.parse(JSON.stringify(dbProfile))
      : FALLBACK_PROFILE;
    const projects: ProjectItem[] =
      Array.isArray(dbProjects) && dbProjects.length > 0
        ? JSON.parse(JSON.stringify(dbProjects))
        : FALLBACK_PROJECTS;

    return { profile, projects };
  } catch {
    return { profile: FALLBACK_PROFILE, projects: FALLBACK_PROJECTS };
  }
}
