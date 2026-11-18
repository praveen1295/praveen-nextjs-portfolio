'use client';

import { useState } from 'react';
import { ExperienceItem } from '@/types/portfolio';

export default function ExperienceView({ experiences }: { experiences: ExperienceItem[] }) {
  const [expId, setExpId] = useState(experiences[0]?.id || '');
  const selected = experiences.find((e) => e.id === expId) || experiences[0];

  if (!selected) return null;

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Work Experience</h1>
        <p className="text-sm text-slate-500 mt-1">Select a role to view responsibilities and outcomes.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 flex flex-col gap-2">
          {experiences.map((exp) => (
            <button
              key={exp.id}
              type="button"
              onClick={() => setExpId(exp.id)}
              className={`text-left rounded-xl p-4 border transition ${
                selected.id === exp.id
                  ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="text-sm font-bold">{exp.company}</div>
              <div className="text-xs font-medium text-indigo-500 mt-0.5">{exp.role}</div>
              <div className="text-xs text-slate-500 mt-1">{exp.period}</div>
            </button>
          ))}
        </div>
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold">{selected.role}</h2>
              <p className="text-sm font-medium text-indigo-500">
                {selected.company} · {selected.location}
              </p>
            </div>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold">
              {selected.period}
            </span>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
            {(selected.bullets || []).map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {(selected.tags || []).map((t) => (
              <span
                key={t}
                className="rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 text-xs font-semibold"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
