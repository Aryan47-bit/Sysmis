import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function getScoreColorClass(score: number): string {
  if (score >= 85) return 'text-emerald-400';
  if (score >= 65) return 'text-indigo-400';
  if (score >= 40) return 'text-amber-400';
  return 'text-rose-400';
}

export function getScoreStrokeColor(score: number): string {
  if (score >= 85) return '#10B981';
  if (score >= 65) return '#6366F1';
  if (score >= 40) return '#F59E0B';
  return '#EF4444';
}

export function getDifficultyBadgeClasses(difficulty: 'Easy' | 'Medium' | 'Hard'): string {
  switch (difficulty) {
    case 'Easy':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
    case 'Medium':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
    case 'Hard':
      return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
  }
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function generateId(prefix = 'node'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36).slice(-4)}`;
}
