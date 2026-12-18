import { connectDB } from '@/lib/db';
import Profile from '@/models/Profile';
import Project from '@/models/Project';
import { FALLBACK_PROFILE, FALLBACK_PROJECTS } from '@/data/profileData';
import { ProfileData, ProjectItem } from '@/types/portfolio';

export async function getPortfolioData(options?: { includeHidden?: boolean }): Promise<{
  profile: ProfileData;
  projects: ProjectItem[];
}> {
  const includeHidden = options?.includeHidden ?? false;
  const fallbackList = includeHidden
    ? FALLBACK_PROJECTS
    : FALLBACK_PROJECTS.filter((p) => p.isVisible !== false);

  try {
    const conn = await connectDB();
    if (!conn) {
      return { profile: FALLBACK_PROFILE, projects: fallbackList };
    }

    const projectFilter = includeHidden ? {} : { isVisible: { $ne: false } };
    const [dbProfile, dbProjects] = await Promise.all([
      Profile.findOne({ key: 'main' }).lean(),
      Project.find(projectFilter).sort({ order: 1, createdAt: -1 }).lean(),
    ]);

    const profile: ProfileData = dbProfile
      ? JSON.parse(JSON.stringify(dbProfile))
      : FALLBACK_PROFILE;
    const projects: ProjectItem[] =
      Array.isArray(dbProjects) && dbProjects.length > 0
        ? JSON.parse(JSON.stringify(dbProjects))
        : fallbackList;

    return { profile, projects };
  } catch {
    return { profile: FALLBACK_PROFILE, projects: fallbackList };
  }
}