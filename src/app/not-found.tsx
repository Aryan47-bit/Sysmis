import React from 'react';
import Link from 'next/link';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-lg flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/35 bg-indigo-500/15 text-indigo-400">
        <Compass className="h-6 w-6" />
      </div>
      <div className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-400">
        404 · Not Found
      </div>
      <h1 className="mt-2 text-2xl font-bold text-white">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-sm text-slate-400">
        Jump straight back into a starter puzzle, the 5-slide story, or the Q&amp;A reference.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Link
          href="/"
          className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
        >
          Start
        </Link>
        <Link
          href="/what-is-system-design"
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          Story
        </Link>
        <Link
          href="/learn"
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          Learn
        </Link>
        <Link
          href="/discussions"
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          Q&amp;A
        </Link>
      </div>
    </div>
  );
}
