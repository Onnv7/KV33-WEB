import type { ReactNode } from 'react';

export const badgeTones = {
  neutral: 'bg-slate-500/10 text-slate-900',
  cyan: 'bg-cyan-500/10 text-cyan-900',
  sky: 'bg-sky-500/10 text-sky-900',
  emerald: 'bg-emerald-500/10 text-emerald-900',
  amber: 'bg-amber-500/10 text-amber-900',
  red: 'bg-red-500/10 text-red-900',
  violet: 'bg-violet-500/10 text-violet-900',
  indigo: 'bg-indigo-500/10 text-indigo-900',
} as const;

export type BadgeTone = keyof typeof badgeTones;

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={`inline-block max-w-full rounded-full px-2.5 py-0.5 text-xs font-semibold wrap-anywhere whitespace-normal ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}
