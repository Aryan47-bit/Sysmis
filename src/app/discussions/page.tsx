'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Eye,
  MessageSquare,
  Plus,
  Search,
  Send,
  ThumbsUp,
  X,
  Sparkles,
} from 'lucide-react';
import { PROBLEMS, PROBLEMS_BY_SLUG } from '@/data/problems';
import {
  useWorkspaceStore,
  type ForumCategory,
  type ForumPost,
} from '@/lib/store/useWorkspaceStore';
import { cn, formatRelativeTime } from '@/lib/utils';

const CATEGORIES: Array<'All' | ForumCategory> = [
  'All',
  'Beginner Questions',
  'Architecture Critique',
  'Show & Tell',
  'Interview Tips',
];

function categoryBadge(cat: ForumCategory): string {
  switch (cat) {
    case 'Beginner Questions':
      return 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30';
    case 'Architecture Critique':
      return 'bg-amber-500/12 text-amber-300 border-amber-500/30';
    case 'Show & Tell':
      return 'bg-indigo-500/12 text-indigo-300 border-indigo-500/30';
    case 'Interview Tips':
      return 'bg-sky-500/12 text-sky-300 border-sky-500/30';
  }
}

export default function DiscussionsPage() {
  const forumPosts = useWorkspaceStore((s) => s.forumPosts);
  const addForumPost = useWorkspaceStore((s) => s.addForumPost);
  const toggleLikePost = useWorkspaceStore((s) => s.toggleLikePost);
  const addForumReply = useWorkspaceStore((s) => s.addForumReply);
  const toggleLikeReply = useWorkspaceStore((s) => s.toggleLikeReply);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  const [category, setCategory] = useState<'All' | ForumCategory>('All');
  const [search, setSearch] = useState('');
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [newModalOpen, setNewModalOpen] = useState(false);

  // New Post Draft
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState<ForumCategory>('Beginner Questions');
  const [draftProblem, setDraftProblem] = useState('');
  const [draftBody, setDraftBody] = useState('');

  const posts = hasHydrated ? forumPosts : [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        (p.problemSlug && PROBLEMS_BY_SLUG[p.problemSlug]?.title.toLowerCase().includes(q))
      );
    });
  }, [posts, category, search]);

  const activePost: ForumPost | null = useMemo(
    () => posts.find((p) => p.id === activePostId) ?? null,
    [posts, activePostId]
  );

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftBody.trim()) return;
    const created = addForumPost({
      title: draftTitle,
      body: draftBody,
      category: draftCategory,
      problemSlug: draftProblem || undefined,
    });
    setDraftTitle('');
    setDraftBody('');
    setDraftProblem('');
    setNewModalOpen(false);
    setActivePostId(created.id);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !replyText.trim()) return;
    addForumReply(activePost.id, replyText);
    setReplyText('');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-8 lg:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Community Q&A & Trade-Off Reviews</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Discussions</h1>
          <p className="mt-1.5 text-[15px] text-slate-400">
            No question is too basic — ask for plain-English analogies, share your diagram, or debate trade-offs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewModalOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          New Discussion
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#12151D] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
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
            id="forum-search"
            name="forumSearch"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search discussions..."
            className="w-full rounded-lg border border-slate-800 bg-[#0D1017] py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-500/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Note about local demo persistence */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
        <span>
          New posts, upvotes, and replies save immediately in your browser — no login required.
        </span>
      </div>

      {/* Thread List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-[#12151D] px-6 py-12 text-center text-sm text-slate-400">
            No discussions match yet. Be the first to ask!
          </div>
        ) : (
          filtered.map((post) => {
            const linked = post.problemSlug ? PROBLEMS_BY_SLUG[post.problemSlug] : null;
            return (
              <article
                key={post.id}
                onClick={() => setActivePostId(post.id)}
                className="group cursor-pointer rounded-2xl border border-slate-800/90 bg-[#12151D] p-5 transition hover:border-indigo-500/45 hover:bg-[#151924]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                          categoryBadge(post.category)
                        )}
                      >
                        {post.category}
                      </span>
                      {linked && (
                        <Link
                          href={`/problems/${linked.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-0.5 text-[11px] text-slate-300 hover:border-indigo-500/50 hover:text-indigo-200"
                        >
                          #{linked.order} {linked.shortTitle}
                        </Link>
                      )}
                      <span className="text-xs text-slate-500">
                        {post.authorName} · {formatRelativeTime(post.createdAt)}
                      </span>
                    </div>

                    <h2 className="text-[16px] font-semibold text-slate-100 group-hover:text-white">
                      {post.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-slate-400">
                      {post.body}
                    </p>
                  </div>

                  {/* Stats & Quick Like */}
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikePost(post.id);
                      }}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium transition',
                        post.likedByMe
                          ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-200'
                          : 'border-slate-800 bg-[#0D1017] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      )}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {post.likes}
                    </button>
                    <div className="flex items-center gap-3 font-mono text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {post.replies.length}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {post.views}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Thread Detail Slide-over */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
          onClick={() => setActivePostId(null)}
        >
          <div
            className="flex h-full w-full max-w-2xl flex-col border-l border-slate-800 bg-[#0E1118] shadow-2xl animate-slide-in-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#12151D] px-6 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                    categoryBadge(activePost.category)
                  )}
                >
                  {activePost.category}
                </span>
                {activePost.problemSlug && PROBLEMS_BY_SLUG[activePost.problemSlug] && (
                  <Link
                    href={`/problems/${activePost.problemSlug}`}
                    className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[11px] text-indigo-300 hover:bg-slate-700"
                  >
                    Open #{PROBLEMS_BY_SLUG[activePost.problemSlug].order}{' '}
                    {PROBLEMS_BY_SLUG[activePost.problemSlug].shortTitle} →
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActivePostId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close discussion"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div>
                <h2 className="text-xl font-bold text-white">{activePost.title}</h2>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-slate-200">{activePost.authorName}</span>
                  {activePost.authorBadge && (
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {activePost.authorBadge}
                    </span>
                  )}
                  <span>· {formatRelativeTime(activePost.createdAt)}</span>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-[14.5px] leading-relaxed text-slate-200">
                  {activePost.body}
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleLikePost(activePost.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition',
                      activePost.likedByMe
                        ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-200'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    )}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Helpful ({activePost.likes})
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Replies ({activePost.replies.length})
                </h3>
                {activePost.replies.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
                    No replies yet — share a simple analogy or tip below!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activePost.replies.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl border border-slate-800/80 bg-[#12151D] p-4"
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-200">{r.authorName}</span>
                            {r.authorBadge && (
                              <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] text-indigo-300">
                                {r.authorBadge}
                              </span>
                            )}
                            <span className="text-slate-500">{formatRelativeTime(r.createdAt)}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleLikeReply(activePost.id, r.id)}
                            className={cn(
                              'inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px]',
                              r.likedByMe
                                ? 'bg-indigo-500/20 text-indigo-200'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                            )}
                          >
                            <ThumbsUp className="h-3 w-3" />
                            {r.likes}
                          </button>
                        </div>
                        <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-slate-300">
                          {r.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Reply Composer */}
            <form
              onSubmit={handleSendReply}
              className="flex items-end gap-2 border-t border-slate-800 bg-[#12151D] p-4"
            >
              <textarea
                id="reply-input"
                name="replyBody"
                aria-label="Write a reply"
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a helpful reply or plain-English analogy..."
                className="flex-1 resize-none rounded-xl border border-slate-800 bg-[#0D1017] p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                Reply
              </button>
            </form>
          </div>
        </div>
      )}

      {/* New Post Modal */}
      {newModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setNewModalOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700 bg-[#12151D] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <h2 className="text-base font-semibold text-white">Start a Discussion</h2>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePost} className="space-y-4 p-5">
              <div>
                <label htmlFor="post-title" className="mb-1 block text-xs font-medium text-slate-300">
                  Title
                </label>
                <input
                  id="post-title"
                  name="postTitle"
                  required
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="e.g., Why does Ticket Booking need both Redis and SQL?"
                  className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="post-cat" className="mb-1 block text-xs font-medium text-slate-300">
                    Topic
                  </label>
                  <select
                    id="post-cat"
                    name="postCategory"
                    value={draftCategory}
                    onChange={(e) => setDraftCategory(e.target.value as ForumCategory)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-xs text-slate-100 focus:border-indigo-500/60 focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="post-prob" className="mb-1 block text-xs font-medium text-slate-300">
                    Related Problem (optional)
                  </label>
                  <select
                    id="post-prob"
                    name="postProblem"
                    value={draftProblem}
                    onChange={(e) => setDraftProblem(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-xs text-slate-100 focus:border-indigo-500/60 focus:outline-none"
                  >
                    <option value="">General topic</option>
                    {PROBLEMS.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        #{p.order} {p.shortTitle}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="post-body" className="mb-1 block text-xs font-medium text-slate-300">
                  Question or Thoughts
                </label>
                <textarea
                  id="post-body"
                  name="postBody"
                  required
                  rows={5}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  placeholder="Describe what feels confusing, paste your capacity math, or ask for feedback..."
                  className="w-full resize-none rounded-lg border border-slate-800 bg-[#0D1017] p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500/60 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Post Discussion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
