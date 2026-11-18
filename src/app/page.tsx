import { getPortfolioData } from '@/lib/portfolioService';
import HeroActions from '@/components/HeroActions';
import SkillsView from '@/components/SkillsView';
import ExperienceView from '@/components/ExperienceView';
import ProjectsView from '@/components/ProjectsView';
import ContactView from '@/components/ContactView';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { profile, projects } = await getPortfolioData();

  return (
    <div className="space-y-24">
      {/* About / Hero Section */}
      <section id="about" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            {profile.availabilityBadge}
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Hi, I&apos;m <span className="text-indigo-600 dark:text-indigo-400">{profile.name}</span>
            </h1>
            <p className="text-lg sm:text-xl font-semibold text-slate-700 dark:text-slate-300">
              {profile.roleTitle}
            </p>
            <p className="text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {profile.summary}
            </p>
          </div>

          <HeroActions email={profile.email} />

          <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
            {profile.linkedin && (
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-indigo-500 font-medium"
              >
                LinkedIn ↗
              </a>
            )}
            {profile.github && (
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-indigo-500 font-medium"
              >
                GitHub ↗
              </a>
            )}
            <a href={`tel:${profile.phone}`} className="hover:text-indigo-500 font-medium">
              {profile.phone}
            </a>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Verified Career Impact
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {(profile.metrics || []).map((m, i) => (
              <div key={i} className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4">
                <div className="text-2xl font-extrabold text-indigo-500">{m.value}</div>
                <div className="text-xs text-slate-500 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <div id="skills" className="scroll-mt-24">
        <SkillsView skills={profile.skills || []} />
      </div>

      {/* Experience Section */}
      <div id="experience" className="scroll-mt-24">
        <ExperienceView experiences={profile.experiences || []} />
      </div>

      {/* Projects Section */}
      <div id="projects" className="scroll-mt-24">
        <ProjectsView projects={projects} />
      </div>

      {/* Credentials Section */}
      <section id="credentials" className="scroll-mt-24 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold">Education, Certifications &amp; Awards</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(profile.education || []).map((ed, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                {ed.typeLabel}
              </span>
              <h3 className="text-lg font-bold">{ed.title}</h3>
              <p className="text-sm text-slate-500">{ed.institution}</p>
              <p className="text-xs text-slate-500">{ed.period}</p>
            </div>
          ))}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">
              Achievements
            </span>
            <ul className="space-y-2 text-sm pt-1">
              {(profile.achievements || []).map((a, i) => (
                <li key={i}>🏆 {a}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <div id="contact" className="scroll-mt-24">
        <ContactView profile={profile} />
      </div>
    </div>
  );
}
