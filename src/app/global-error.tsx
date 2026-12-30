'use client';

import React from 'react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#0B0D12] px-6 text-center font-sans text-slate-100">
        <h1 className="text-2xl font-bold">Sysmis hit an unexpected error</h1>
        <p className="mt-2 max-w-sm text-sm text-slate-400">
          Your local progress is still stored safely. Reload to resume.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Reload App
        </button>
      </body>
    </html>
  );
}
