'use client';

import { useState } from 'react';
import { SkillGroup } from '@/types/portfolio';

export default function SkillsView({ skills }: { skills: SkillGroup[] }) {
  const [skillCat, setSkillCat] = useState('All');

  const filtered = skillCat === 'All' ? skills : skills.filter((g) => g.category === skillCat);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Technical Skills</h1>
          <p className="text-sm text-slate-500 mt-1">Filter by domain to inspect my core stack.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ['All', 'All'],
            ['Frontend', 'Frontend & Languages'],
            ['Backend', 'MERN & Backend'],
            ['UI', 'UI Libraries'],
            ['Quality', 'Performance & Testing'],
            ['Tools', 'Tools'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSkillCat(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                skillCat === key
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((group) => (
          <div
            key={group.title}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <h2 className="text-sm font-bold">{group.title}</h2>
            <div className="flex flex-wrap gap-2">
              {(group.items || []).map((item) => (
                <span
                  key={item}
                  className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
