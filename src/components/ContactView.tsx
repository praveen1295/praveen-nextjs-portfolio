'use client';

import { FormEvent, useState } from 'react';
import axios from 'axios';
import { ProfileData } from '@/types/portfolio';

export default function ContactView({ profile }: { profile: ProfileData }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitting(true);
    setStatusMsg('');
    try {
      await axios.post('/api/contact', form);
      setStatusMsg(`Thanks ${form.name}! Your inquiry has been sent.`);
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatusMsg('Could not send right now—please reach out via email directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <h1 className="text-2xl font-bold">Let&apos;s Connect</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Have an exciting role, interview, or project in mind? Send a message below or reach out
            directly—I&apos;d love to hear from you.
          </p>
          <div className="space-y-2 text-sm">
            <div>
              Email:{' '}
              <a href={`mailto:${profile.email}`} className="text-indigo-500 font-medium hover:underline">
                {profile.email}
              </a>
            </div>
            <div>
              Phone:{' '}
              <a href={`tel:${profile.phone}`} className="font-medium hover:underline">
                {profile.phone}
              </a>
            </div>
            <div>Location: {profile.location}</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
          {statusMsg && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 px-4 py-2.5 text-sm font-medium">
              {statusMsg}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
            />
          </div>
          <textarea
            rows={4}
            required
            placeholder="Share interview details or role requirements..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 text-sm font-semibold disabled:opacity-60 transition"
          >
            {submitting ? 'Sending...' : 'Send Inquiry'}
          </button>
        </form>
      </div>
    </section>
  );
}
