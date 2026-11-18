'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function HeroActions({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href="/#projects"
        className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 text-sm font-semibold transition"
      >
        Explore Projects
      </Link>
      <Link
        href="/#contact"
        className="rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-5 py-2.5 text-sm font-semibold transition"
      >
        Contact Me
      </Link>
      <button
        type="button"
        onClick={copyEmail}
        className="rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-2.5 text-sm font-medium transition"
      >
        {copied ? 'Email Copied!' : 'Copy Email'}
      </button>
    </div>
  );
}
