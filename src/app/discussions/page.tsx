'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  ChevronDown,
  HelpCircle,
  Lightbulb,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  COMMON_QUESTIONS,
  FAQ_CATEGORIES,
  type FaqCategory,
} from '@/data/commonQuestions';
import { PROBLEMS, PROBLEMS_BY_SLUG } from '@/data/problems';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { GlossaryText } from '@/components/ui/GlossaryText';
import { cn, formatRelativeTime } from '@/lib/utils';

export default function CommonQuestionsPage() {
  const personalNotes = useWorkspaceStore((s) => s.personalNotes);
  const addPersonalNote = useWorkspaceStore((s) => s.addPersonalNote);
  const deletePersonalNote = useWorkspaceStore((s) => s.deletePersonalNote);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  const [category, setCategory] = useState<'All' | FaqCategory>('All');
  const [search, setSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(COMMON_QUESTIONS[0]?.id ?? null);
  const [noteModalOpen, setNoteModalOpen] = useState(false);

  const [draftQ, setDraftQ] = useState('');
  const [draftA, setDraftA] = useState('');
  const [draftProblem, setDraftProblem] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COMMON_QUESTIONS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.shortAnswer.toLowerCase().includes(q) ||
        item.analogy.toLowerCase().includes(q) ||
        item.details.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [category, search]);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftQ.trim()) return;
    addPersonalNote({
      question: draftQ,
      answer: draftA,
      problemSlug: draftProblem || undefined,
    });
    setDraftQ('');
    setDraftA('');
    setDraftProblem('');
    setNoteModalOpen(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pb-16 pt-8 lg:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Curated Beginner Reference · No Jargon</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Common Questions
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-slate-400">
            Straight answers to the questions almost everyone asks when learning system design — inspired by how ByteByteGo, Hello Interview, NeetCode, and Gaurav Sen teach.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNoteModalOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-semibold text-slate-100 transition hover:border-indigo-500/50 hover:bg-slate-800 sm:self-auto"
        >
          <Plus className="h-4 w-4 text-indigo-400" />
          Save My Own Note
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#12151D] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                category === cat
                  ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-500/40'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            id="faq-search"
            name="faqSearch"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search common questions..."
            className="w-full rounded-lg border border-slate-800 bg-[#0D1017] py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-500/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Curated Common Questions Accordion */}
      <section className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-[#12151D] px-6 py-12 text-center text-sm text-slate-400">
            No matching questions. Try another keyword or clear your filter.
          </div>
        ) : (
          filteredFaqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className={cn(
                  'overflow-hidden rounded-2xl border transition-colors',
                  isOpen
                    ? 'border-indigo-500/40 bg-[#141824]'
                    : 'border-slate-800/90 bg-[#12151D] hover:border-slate-700'
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                >
                  <div>
                    <span className="mb-1 inline-block rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[10.5px] font-medium text-slate-300">
                      {faq.category}
                    </span>
                    <h2 className="text-[15.5px] font-semibold text-white">
                      {faq.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={cn(
                      'mt-1 h-4.5 w-4.5 shrink-0 text-slate-400 transition-transform',
                      isOpen && 'rotate-180 text-indigo-400'
                    )}
                  />
                </button>

                {isOpen && (
                  <div className="space-y-4 border-t border-slate-800/80 px-5 pb-5 pt-4">
                    <p className="text-[14px] leading-relaxed text-slate-200">
                      <GlossaryText text={faq.shortAnswer} />
                    </p>

                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5 text-[13px] leading-relaxed text-amber-100">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <span>
                        <strong className="font-semibold text-amber-300">Think of it like: </strong>
                        {faq.analogy}
                      </span>
                    </div>

                    <ul className="space-y-2">
                      {faq.details.map((line, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-300"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                          <span>
                            <GlossaryText text={line} />
                          </span>
                        </li>
                      ))}
                    </ul>

                    {faq.relatedProblemSlugs && faq.relatedProblemSlugs.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/70 pt-3">
                        <span className="text-[11px] font-medium text-slate-400">
                          See it in action:
                        </span>
                        {faq.relatedProblemSlugs.map((slug) => {
                          const prob = PROBLEMS_BY_SLUG[slug];
                          if (!prob) return null;
                          return (
                            <Link
                              key={slug}
                              href={`/learn?problem=${slug}`}
                              className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-200 transition hover:bg-indigo-500/20"
                            >
                              <BookOpen className="h-3 w-3" />
                              Learn #{prob.order} {prob.shortTitle}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* Personal Local Notes Section (Honest, Empty by Default) */}
      <section className="space-y-3 border-t border-slate-800/80 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">
              My Questions & Study Notes
            </h2>
            <p className="text-xs text-slate-400">
              Private to your browser — save questions that confuse you or takeaways in your own words.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNoteModalOpen(true)}
            className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
          >
            + Add note
          </button>
        </div>

        {!hasHydrated || personalNotes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-[#12151D]/60 px-5 py-8 text-center text-xs text-slate-400">
            No personal notes saved yet. Click <strong className="text-slate-200">Save My Own Note</strong> anytime to bookmark concepts you want to revisit.
          </div>
        ) : (
          <div className="space-y-2.5">
            {personalNotes.map((note) => {
              const prob = note.problemSlug ? PROBLEMS_BY_SLUG[note.problemSlug] : null;
              return (
                <div
                  key={note.id}
                  className="rounded-xl border border-slate-800 bg-[#12151D] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">{note.question}</h3>
                        {prob && (
                          <Link
                            href={`/problems/${prob.slug}`}
                            className="rounded bg-slate-800 px-2 py-0.5 text-[10.5px] text-indigo-300 hover:bg-slate-700"
                          >
                            #{prob.order} {prob.shortTitle}
                          </Link>
                        )}
                      </div>
                      {note.answer && (
                        <p className="mt-1.5 whitespace-pre-wrap text-[13px] leading-relaxed text-slate-300">
                          {note.answer}
                        </p>
                      )}
                      <div className="mt-2 text-[11px] text-slate-500">
                        Saved {formatRelativeTime(note.createdAt)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePersonalNote(note.id)}
                      className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                      aria-label="Delete note"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add Personal Note Modal */}
      {noteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setNoteModalOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700 bg-[#12151D] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <h2 className="text-base font-semibold text-white">Save a Question or Note</h2>
              <button
                type="button"
                onClick={() => setNoteModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveNote} className="space-y-4 p-5">
              <div>
                <label htmlFor="note-q" className="mb-1 block text-xs font-medium text-slate-300">
                  Question / Topic
                </label>
                <input
                  id="note-q"
                  name="noteQuestion"
                  required
                  type="text"
                  value={draftQ}
                  onChange={(e) => setDraftQ(e.target.value)}
                  placeholder="e.g., How does Redis TTL stop stale cache entries?"
                  className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="note-prob" className="mb-1 block text-xs font-medium text-slate-300">
                  Related Problem (optional)
                </label>
                <select
                  id="note-prob"
                  name="noteProblem"
                  value={draftProblem}
                  onChange={(e) => setDraftProblem(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-xs text-white focus:border-indigo-500/60 focus:outline-none"
                >
                  <option value="">General note</option>
                  {PROBLEMS.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      #{p.order} {p.shortTitle}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="note-a" className="mb-1 block text-xs font-medium text-slate-300">
                  Your Answer / Takeaway (optional)
                </label>
                <textarea
                  id="note-a"
                  name="noteAnswer"
                  rows={4}
                  value={draftA}
                  onChange={(e) => setDraftA(e.target.value)}
                  placeholder="Write it in your own plain words..."
                  className="w-full resize-none rounded-lg border border-slate-800 bg-[#0D1017] p-3 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNoteModalOpen(false)}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
