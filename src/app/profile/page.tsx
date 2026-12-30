'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { signIn, signOut, useSession } from 'next-auth/react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  Cpu,
  Edit3,
  Globe,
  GraduationCap,
  LogIn,
  LogOut,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { LEARNING_TRACKS, PROBLEMS, PROBLEMS_BY_SLUG } from '@/data/problems';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { computeActivityStats } from '@/lib/stats/activityStats';
import { ActivityHeatmap } from '@/components/explorer/ActivityHeatmap';
import {
  cn,
  formatRelativeTime,
  getDifficultyBadgeClasses,
  getScoreColorClass,
} from '@/lib/utils';

export default function ProfilePage() {
  const profile = useWorkspaceStore((s) => s.profile);
  const updateProfile = useWorkspaceStore((s) => s.updateProfile);
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const setExperienceMode = useWorkspaceStore((s) => s.setExperienceMode);
  const completedLessons = useWorkspaceStore((s) => s.completedLessons);
  const completedStarterLevels = useWorkspaceStore((s) => s.completedStarterLevels);
  const submissions = useWorkspaceStore((s) => s.submissions);
  const dailyGoal = useWorkspaceStore((s) => s.dailyGoal);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  const { data: session, status: authStatus } = useSession();
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [headlineDraft, setHeadlineDraft] = useState(profile.headline);
  const [roleDraft, setRoleDraft] = useState(profile.targetRole);
  const [bioDraft, setBioDraft] = useState(profile.bio);
  const [githubDraft, setGithubDraft] = useState(profile.socials?.github ?? '');
  const [linkedinDraft, setLinkedinDraft] = useState(profile.socials?.linkedin ?? '');
  const [twitterDraft, setTwitterDraft] = useState(profile.socials?.twitter ?? '');
  const [websiteDraft, setWebsiteDraft] = useState(profile.socials?.website ?? '');

  const stats = useMemo(
    () =>
      computeActivityStats(hasHydrated ? submissions : {}, PROBLEMS, {
        numWeeks: 52,
        dailyGoal,
      }),
    [hasHydrated, submissions, dailyGoal]
  );

  const solvedPct =
    stats.totalProblems > 0
      ? Math.round((stats.solvedCount / stats.totalProblems) * 100)
      : 0;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (solvedPct / 100) * circumference;

  const initials = (profile.displayName || 'SL')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  const startEdit = () => {
    setNameDraft(profile.displayName);
    setHeadlineDraft(profile.headline);
    setRoleDraft(profile.targetRole);
    setBioDraft(profile.bio);
    setGithubDraft(profile.socials?.github ?? '');
    setLinkedinDraft(profile.socials?.linkedin ?? '');
    setTwitterDraft(profile.socials?.twitter ?? '');
    setWebsiteDraft(profile.socials?.website ?? '');
    setEditing(true);
  };

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      displayName: nameDraft.trim() || 'System Learner',
      headline: headlineDraft.trim(),
      targetRole: roleDraft.trim(),
      bio: bioDraft.trim(),
      socials: {
        github: githubDraft.trim(),
        linkedin: linkedinDraft.trim(),
        twitter: twitterDraft.trim(),
        website: websiteDraft.trim(),
      },
    });
    setEditing(false);
  };

  const handleCloudSync = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const res = await fetch('/api/user/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, submissions, completedLessons, completedStarterLevels }),
      });
      const data = await res.json();
      setSyncMsg(
        data.synced
          ? 'Synced to Postgres!'
          : data.reason === 'no-database'
          ? 'Signed in, but DATABASE_URL is not configured yet.'
          : 'Sync failed.'
      );
    } catch {
      setSyncMsg('Sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthNotice(null);
    try {
      const res = await fetch('/api/auth/providers');
      const providers = res.ok ? await res.json() : {};
      if (!providers?.google) {
        setAuthNotice(
          'Google OAuth is not configured yet. Add AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, and AUTH_SECRET in .env.local or Vercel Environment Variables.'
        );
        return;
      }
      await signIn('google');
    } catch {
      setAuthNotice('Unable to reach auth service.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-8 lg:px-6">
      {/* Account & Cloud Sync Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#12151D] px-5 py-3.5">
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <Cloud className="h-4 w-4 text-indigo-400" />
          {authStatus === 'authenticated' && session?.user ? (
            <span>
              Signed in as <strong className="text-white">{session.user.email}</strong>
              {syncMsg && <span className="ml-2 text-emerald-300">· {syncMsg}</span>}
            </span>
          ) : (
            <span>
              Records are saved locally in your browser. Sign in with Google to sync across devices.
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {authStatus === 'authenticated' ? (
            <>
              <button
                type="button"
                onClick={handleCloudSync}
                disabled={syncing}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
              >
                {syncing ? 'Syncing...' : 'Sync Now'}
              </button>
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-200"
            >
              <LogIn className="h-3.5 w-3.5" />
              Continue with Google
            </button>
          )}
        </div>
      </section>
      {authNotice && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200">
          {authNotice}
        </div>
      )}

      {/* Profile Identity Card */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#12151D] p-6">
        {editing ? (
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="mb-1 block text-xs font-medium text-slate-300">
                  Display Name
                </label>
                <input
                  id="prof-name"
                  name="displayName"
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="prof-role" className="mb-1 block text-xs font-medium text-slate-300">
                  Target Role
                </label>
                <input
                  id="prof-role"
                  name="targetRole"
                  type="text"
                  value={roleDraft}
                  onChange={(e) => setRoleDraft(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="prof-headline" className="mb-1 block text-xs font-medium text-slate-300">
                Headline
              </label>
              <input
                id="prof-headline"
                name="headline"
                type="text"
                value={headlineDraft}
                onChange={(e) => setHeadlineDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-bio" className="mb-1 block text-xs font-medium text-slate-300">
                Bio / Study Goal
              </label>
              <textarea
                id="prof-bio"
                name="bio"
                rows={2}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                className="w-full resize-none rounded-lg border border-slate-800 bg-[#0D1017] p-3 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="url"
                placeholder="GitHub URL (https://github.com/...)"
                value={githubDraft}
                onChange={(e) => setGithubDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-xs text-white focus:border-indigo-500/60 focus:outline-none"
              />
              <input
                type="url"
                placeholder="LinkedIn URL (https://linkedin.com/in/...)"
                value={linkedinDraft}
                onChange={(e) => setLinkedinDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-xs text-white focus:border-indigo-500/60 focus:outline-none"
              />
              <input
                type="url"
                placeholder="X / Twitter URL (https://x.com/...)"
                value={twitterDraft}
                onChange={(e) => setTwitterDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-xs text-white focus:border-indigo-500/60 focus:outline-none"
              />
              <input
                type="url"
                placeholder="Website / Portfolio URL (https://...)"
                value={websiteDraft}
                onChange={(e) => setWebsiteDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-2 text-xs text-white focus:border-indigo-500/60 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Check className="h-3.5 w-3.5" />
                Save Profile
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/35 bg-gradient-to-br from-indigo-500/30 to-emerald-500/15 text-xl font-bold text-white">
                {initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-white">
                    {hasHydrated ? profile.displayName : 'System Learner'}
                  </h1>
                  <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-300">
                    {hasHydrated ? profile.targetRole : 'Engineer'}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-300">
                  {hasHydrated ? profile.headline : ''}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {hasHydrated ? profile.bio : ''}
                </p>
                {hasHydrated && profile.socials && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[
                      { label: 'GitHub', url: profile.socials.github },
                      { label: 'LinkedIn', url: profile.socials.linkedin },
                      { label: 'X / Twitter', url: profile.socials.twitter },
                      { label: 'Website', url: profile.socials.website },
                    ]
                      .filter((s) => Boolean(s.url))
                      .map((s) => (
                        <a
                          key={s.label}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-[#0D1017] px-2.5 py-0.5 text-[11px] font-medium text-indigo-300 transition hover:border-indigo-500/50 hover:text-indigo-200"
                        >
                          <Globe className="h-3 w-3" />
                          {s.label}
                        </a>
                      ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="flex items-center rounded-full border border-slate-700/80 bg-[#0D1017] p-0.5">
                <button
                  type="button"
                  onClick={() => setExperienceMode('beginner')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition',
                    experienceMode === 'beginner'
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  <BookOpen className="h-3 w-3" />
                  Beginner
                </button>
                <button
                  type="button"
                  onClick={() => setExperienceMode('interview')}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-medium transition',
                    experienceMode === 'interview'
                      ? 'bg-indigo-500/25 text-indigo-200'
                      : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  Interview
                </button>
              </div>

              <button
                type="button"
                onClick={startEdit}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Profile
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Full 52-week Streak & Activity Heatmap */}
      <ActivityHeatmap compact={false} numWeeks={52} />

      {/* Difficulty Ring + Track Mastery */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#12151D] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Difficulty Mastery
            </h2>
            <span className="font-mono text-xs text-slate-400">
              Avg {stats.attemptedCount > 0 ? `${stats.averageScore}%` : '—'}
            </span>
          </div>

          <div className="my-5 flex items-center gap-6">
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112">
                <circle cx="56" cy="56" r={radius} fill="none" stroke="#1F2432" strokeWidth="8" />
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-bold text-white">
                  {stats.solvedCount}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  / {stats.totalProblems}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-3">
              {(
                [
                  { key: 'Easy', color: 'bg-emerald-400', text: 'text-emerald-400' },
                  { key: 'Medium', color: 'bg-amber-400', text: 'text-amber-400' },
                  { key: 'Hard', color: 'bg-rose-400', text: 'text-rose-400' },
                ] as const
              ).map(({ key, color, text }) => {
                const bucket = stats.byDifficulty[key];
                const pct =
                  bucket.total > 0 ? Math.round((bucket.solved / bucket.total) * 100) : 0;
                const handleGoogleSignIn = async () => {
    setAuthNotice(null);
    try {
      const res = await fetch('/api/auth/providers');
      const providers = res.ok ? await res.json() : {};
      if (!providers?.google) {
        setAuthNotice(
          'Google OAuth is not configured yet. Add AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, and AUTH_SECRET in .env.local or Vercel Environment Variables.'
        );
        return;
      }
      await signIn('google');
    } catch {
      setAuthNotice('Unable to reach auth service.');
    }
  };

  return (
                  <div key={key}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className={cn('font-semibold', text)}>{key}</span>
                      <span className="font-mono text-slate-300">
                        {bucket.solved}/{bucket.total}{' '}
                        <span className="text-[10.5px] text-slate-500">
                          ({bucket.attempted} tried)
                        </span>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={cn('h-full rounded-full transition-all duration-500', color)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-4 text-xs">
            <div className="rounded-lg bg-[#0E1118] px-3 py-2">
              <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
                <Award className="h-3 w-3 text-indigo-400" />
                Tried
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold text-slate-100">
                {stats.attemptedCount}
              </div>
            </div>
            <div className="rounded-lg bg-[#0E1118] px-3 py-2">
              <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
                <TrendingUp className="h-3 w-3 text-emerald-400" />
                Done
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold text-slate-100">
                {solvedPct}%
              </div>
            </div>
            <Link href="/learn" className="rounded-lg bg-[#0E1118] px-3 py-2 hover:bg-slate-800/70">
              <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
                <GraduationCap className="h-3 w-3 text-amber-400" />
                101
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold text-slate-100">
                {hasHydrated ? completedLessons.length : 0}/6
              </div>
            </Link>
          </div>
        </section>

        {/* Track Progress */}
        <section className="rounded-2xl border border-slate-800/90 bg-[#12151D] p-5 lg:col-span-7">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Learning Track Progress
          </h2>
          <div className="space-y-3">
            {LEARNING_TRACKS.map((track) => {
              const total = track.problemSlugs.length;
              const solved = hasHydrated
                ? track.problemSlugs.filter((slug) =>
                    (submissions[slug] ?? []).some((s) => s.result.score >= 80)
                  ).length
                : 0;
              const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
              const handleGoogleSignIn = async () => {
    setAuthNotice(null);
    try {
      const res = await fetch('/api/auth/providers');
      const providers = res.ok ? await res.json() : {};
      if (!providers?.google) {
        setAuthNotice(
          'Google OAuth is not configured yet. Add AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, and AUTH_SECRET in .env.local or Vercel Environment Variables.'
        );
        return;
      }
      await signIn('google');
    } catch {
      setAuthNotice('Unable to reach auth service.');
    }
  };

  return (
                <Link
                  key={track.id}
                  href={`/tracks#${track.id}`}
                  className="block rounded-xl bg-[#0E1118] p-3 transition hover:bg-slate-800/70"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-slate-100">{track.title}</span>
                    <span className="shrink-0 font-mono text-[11px] text-slate-400">
                      {solved}/{total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct === 100 ? '#10B981' : track.accentHex,
                      }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Submissions */}
      <section className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#12151D]">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-3.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recent Submissions ({stats.recentSubmissions.length})
          </h2>
          <span className="text-[11px] text-slate-500">Saved locally</span>
        </div>

        {stats.recentSubmissions.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-400">
            No evaluations yet. Start with the{' '}
            <Link href="/learn" className="text-indigo-400 hover:underline">
              5-minute System Design 101 primer
            </Link>{' '}
            or jump into{' '}
            <Link href="/problems/url-shortener" className="text-indigo-400 hover:underline">
              #1 URL Shortener
            </Link>
            .
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {stats.recentSubmissions.map((sub) => {
              const prob = PROBLEMS_BY_SLUG[sub.problemSlug];
              if (!prob) return null;
              const isHybrid = sub.result.mode === 'hybrid';
              const handleGoogleSignIn = async () => {
    setAuthNotice(null);
    try {
      const res = await fetch('/api/auth/providers');
      const providers = res.ok ? await res.json() : {};
      if (!providers?.google) {
        setAuthNotice(
          'Google OAuth is not configured yet. Add AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, and AUTH_SECRET in .env.local or Vercel Environment Variables.'
        );
        return;
      }
      await signIn('google');
    } catch {
      setAuthNotice('Unable to reach auth service.');
    }
  };

  return (
                <Link
                  key={sub.id}
                  href={`/problems/${prob.slug}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-[#171B26]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        'inline-flex h-8 w-12 shrink-0 items-center justify-center rounded-lg bg-[#0D1017] font-mono text-xs font-bold',
                        getScoreColorClass(sub.result.score)
                      )}
                    >
                      {sub.result.score}%
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-slate-100">
                          {prob.title}
                        </span>
                        <span
                          className={cn(
                            'rounded border px-1.5 py-0.5 text-[10px] font-medium',
                            getDifficultyBadgeClasses(prob.difficulty)
                          )}
                        >
                          {prob.difficulty}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(sub.timestamp)}
                        </span>
                        <span>· {sub.result.passedCriteria.length} checks passed</span>
                        {sub.result.score >= 80 && (
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" />
                            Solved
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium',
                      isHybrid
                        ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300'
                        : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                    )}
                  >
                    {isHybrid ? <Sparkles className="h-2.5 w-2.5" /> : <Cpu className="h-2.5 w-2.5" />}
                    {isHybrid ? 'Hybrid AI' : 'Rules'}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
