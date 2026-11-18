'use client';

import { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { ProjectItem } from '@/types/portfolio';

export default function ProjectsView({ projects }: { projects: ProjectItem[] }) {
  const [projCat, setProjCat] = useState('All');
  const [modalProj, setModalProj] = useState<ProjectItem | null>(null);

  const filtered = projCat === 'All' ? projects : projects.filter((p) => p.category === projCat);

  return (
    <section className="space-y-6">
      {modalProj && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          onClick={() => setModalProj(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {modalProj.badge}
                </span>
                <h3 className="text-xl font-bold mt-1">{modalProj.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{modalProj.period}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalProj(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-700 dark:text-slate-300">{modalProj.summary}</p>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                {(modalProj.highlights || []).map((h, idx) => (
                  <li key={idx}>{h}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                {(modalProj.stack || []).map((s) => (
                  <span key={s} className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800">
              {modalProj.url && (
                <a
                  href={modalProj.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-sm font-semibold"
                >
                  Visit Live Site <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setModalProj(null)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Featured Projects</h1>
          <p className="text-sm text-slate-500 mt-1">
            Full-stack MERN applications, client platforms, and production systems.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ['All', 'All'],
            ['MERN', 'Full-Stack (MERN)'],
            ['Client', 'Client Projects'],
            ['Production', 'Production Apps'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setProjCat(key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                projCat === key
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((proj) => (
          <article
            key={proj._id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 text-xs font-semibold">
                  {proj.badge}
                </span>
                <span className="text-xs text-slate-500">{proj.period}</span>
              </div>
              <h2 className="text-lg font-bold">{proj.name}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{proj.summary}</p>
              <div className="flex flex-wrap gap-1.5">
                {(proj.stack || []).map((s) => (
                  <span key={s} className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setModalProj(proj)}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View Case Study →
              </button>
              {proj.url && (
                <a
                  href={proj.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold hover:underline ml-auto"
                >
                  Live Site ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
