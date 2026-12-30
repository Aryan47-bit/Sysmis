import type { SubmissionRecord, SystemDesignProblem } from '@/lib/grading/types';

export interface DayActivity {
  dateKey: string; // YYYY-MM-DD (local time)
  date: Date;
  count: number; // total submissions
  solvedCount: number; // unique problems solved >=80% on this day
  maxScore: number;
  problemSlugs: string[];
  level: 0 | 1 | 2 | 3 | 4;
  isToday: boolean;
  isFuture: boolean;
}

export interface ActivityStats {
  currentStreak: number;
  longestStreak: number;
  streakAtRisk: boolean; // yesterday active, today empty
  todayCount: number;
  todaySolved: number;
  totalActiveDays: number;
  totalSubmissions: number;
  lastActiveDateKey: string | null;
  solvedCount: number;
  attemptedCount: number;
  totalProblems: number;
  averageScore: number;
  byDifficulty: {
    Easy: { solved: number; attempted: number; total: number };
    Medium: { solved: number; attempted: number; total: number };
    Hard: { solved: number; attempted: number; total: number };
  };
  dayMap: Record<string, DayActivity>;
  weeks: DayActivity[][]; // Sunday-to-Saturday columns covering `numWeeks`
  monthLabels: Array<{ colIndex: number; label: string }>;
  recentSubmissions: SubmissionRecord[];
}

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getActivityLevel(count: number, goal = 1): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  const ratio = count / Math.max(1, goal);
  if (ratio < 0.5 || count === 1) return 1;
  if (ratio < 1.5 && count <= 2) return 2;
  if (ratio < 2.5 && count <= 4) return 3;
  return 4;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function computeActivityStats(
  submissionsBySlug: Record<string, SubmissionRecord[]>,
  problems: SystemDesignProblem[],
  options?: { numWeeks?: number; dailyGoal?: number }
): ActivityStats {
  const numWeeks = options?.numWeeks ?? 52;
  const dailyGoal = Math.max(1, options?.dailyGoal ?? 1);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toLocalDateKey(today);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);

  // Aggregate per-day stats from all submissions
  const dayAgg: Record<
    string,
    { count: number; solvedSlugs: Set<string>; problemSlugs: Set<string>; maxScore: number }
  > = {};
  const allSubmissions: SubmissionRecord[] = [];

  for (const [slug, list] of Object.entries(submissionsBySlug)) {
    if (!Array.isArray(list)) continue;
    for (const sub of list) {
      allSubmissions.push(sub);
      const d = new Date(sub.timestamp);
      const key = toLocalDateKey(d);
      if (!dayAgg[key]) {
        dayAgg[key] = {
          count: 0,
          solvedSlugs: new Set(),
          problemSlugs: new Set(),
          maxScore: 0,
        };
      }
      dayAgg[key].count++;
      dayAgg[key].problemSlugs.add(slug);
      dayAgg[key].maxScore = Math.max(dayAgg[key].maxScore, sub.result.score);
      if (sub.result.score >= 80) {
        dayAgg[key].solvedSlugs.add(slug);
      }
    }
  }

  allSubmissions.sort((a, b) => b.timestamp - a.timestamp);

  // Compute difficulty & overall mastery stats
  const byDifficulty: ActivityStats['byDifficulty'] = {
    Easy: { solved: 0, attempted: 0, total: 0 },
    Medium: { solved: 0, attempted: 0, total: 0 },
    Hard: { solved: 0, attempted: 0, total: 0 },
  };

  let solvedCount = 0;
  let attemptedCount = 0;
  const bestScores: number[] = [];

  for (const problem of problems) {
    byDifficulty[problem.difficulty].total++;
    const list = submissionsBySlug[problem.slug] ?? [];
    if (list.length > 0) {
      attemptedCount++;
      byDifficulty[problem.difficulty].attempted++;
      const best = Math.max(...list.map((s) => s.result.score));
      bestScores.push(best);
      if (best >= 80) {
        solvedCount++;
        byDifficulty[problem.difficulty].solved++;
      }
    }
  }

  const averageScore =
    bestScores.length > 0
      ? Math.round(bestScores.reduce((a, b) => a + b, 0) / bestScores.length)
      : 0;

  // Build active day keys sorted ascending for longest streak calculation
  const activeKeys = Object.keys(dayAgg).sort();
  const activeKeySet = new Set(activeKeys);

  let longestStreak = 0;
  let runningStreak = 0;
  let prevDate: Date | null = null;

  for (const key of activeKeys) {
    const [yy, mm, dd] = key.split('-').map(Number);
    const currDate = new Date(yy, mm - 1, dd);
    if (prevDate) {
      const diffDays = Math.round(
        (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      runningStreak = diffDays === 1 ? runningStreak + 1 : 1;
    } else {
      runningStreak = 1;
    }
    if (runningStreak > longestStreak) longestStreak = runningStreak;
    prevDate = currDate;
  }

  // Current streak ending today (or yesterday if today hasn't been logged yet)
  let currentStreak = 0;
  const cursor = new Date(today);
  const todayCount = dayAgg[todayKey]?.count ?? 0;
  const yesterdayCount = dayAgg[yesterdayKey]?.count ?? 0;
  const streakAtRisk = todayCount === 0 && yesterdayCount > 0;

  if (!activeKeySet.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeKeySet.has(toLocalDateKey(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  if (currentStreak > longestStreak) longestStreak = currentStreak;

  // Build rolling Sunday -> Saturday heatmap grid
  const endOfGrid = new Date(today);
  // Advance to Saturday of current week so columns stay aligned
  endOfGrid.setDate(today.getDate() + (6 - today.getDay()));

  const totalCells = numWeeks * 7;
  const startOfGrid = new Date(endOfGrid);
  startOfGrid.setDate(endOfGrid.getDate() - (totalCells - 1));

  const dayMap: Record<string, DayActivity> = {};
  const weeks: DayActivity[][] = [];
  const monthLabels: Array<{ colIndex: number; label: string }> = [];
  let lastMonth = -1;

  for (let w = 0; w < numWeeks; w++) {
    const col: DayActivity[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(startOfGrid);
      cellDate.setDate(startOfGrid.getDate() + w * 7 + d);
      const key = toLocalDateKey(cellDate);
      const agg = dayAgg[key];
      const count = agg?.count ?? 0;
      const isFuture = cellDate.getTime() > today.getTime();
      const entry: DayActivity = {
        dateKey: key,
        date: cellDate,
        count,
        solvedCount: agg?.solvedSlugs.size ?? 0,
        maxScore: agg?.maxScore ?? 0,
        problemSlugs: agg ? Array.from(agg.problemSlugs) : [],
        level: isFuture ? 0 : getActivityLevel(count, dailyGoal),
        isToday: key === todayKey,
        isFuture,
      };
      col.push(entry);
      dayMap[key] = entry;

      // Record month label when a new month starts in this column (first row or day === 1)
      if (d === 0 || cellDate.getDate() === 1) {
        const m = cellDate.getMonth();
        if (m !== lastMonth && !isFuture) {
          // Avoid overlapping labels too close to the previous one
          const prev = monthLabels[monthLabels.length - 1];
          if (!prev || w - prev.colIndex >= 2) {
            monthLabels.push({ colIndex: w, label: MONTH_NAMES[m] });
            lastMonth = m;
          }
        }
      }
    }
    weeks.push(col);
  }

  return {
    currentStreak,
    longestStreak,
    streakAtRisk,
    todayCount,
    todaySolved: dayAgg[todayKey]?.solvedSlugs.size ?? 0,
    totalActiveDays: activeKeys.length,
    totalSubmissions: allSubmissions.length,
    lastActiveDateKey: activeKeys.length > 0 ? activeKeys[activeKeys.length - 1] : null,
    solvedCount,
    attemptedCount,
    totalProblems: problems.length,
    averageScore,
    byDifficulty,
    dayMap,
    weeks,
    monthLabels,
    recentSubmissions: allSubmissions.slice(0, 12),
  };
}

export function formatReadableDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
