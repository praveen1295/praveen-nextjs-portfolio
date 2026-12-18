import { getPortfolioData } from "@/lib/portfolioService";
import AdminView from "@/components/AdminView";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { profile, projects } = await getPortfolioData({ includeHidden: true });
  return <AdminView initialProfile={profile} initialProjects={projects} />;
}
