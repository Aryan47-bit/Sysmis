import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getProblemBySlug, PROBLEMS } from '@/data/problems';
import { ResizableWorkspace } from '@/components/layout/ResizableWorkspace';

export function generateStaticParams() {
  return PROBLEMS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = getProblemBySlug(slug);
  if (!problem) return { title: 'Problem Not Found — Sysmis' };
  return {
    title: `${problem.title} — Sysmis`,
    description: problem.summary,
  };
}

export default async function ProblemWorkspacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = getProblemBySlug(slug);

  if (!problem) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-56px)] items-center justify-center bg-[#09090B] text-sm text-zinc-500">
          Loading workspace...
        </div>
      }
    >
      <ResizableWorkspace problem={problem} />
    </Suspense>
  );
}
