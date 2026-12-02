import { addDays } from "@/lib/schedule";
import type { BlockKind } from "@/lib/schedule";

/** Which block kinds are "do-able" and therefore checkable. */
export const CHECKABLE_KINDS: BlockKind[] = ["homework", "project", "psat", "robotics"];

/** Points awarded per completed item kind. */
export const POINTS: Record<string, number> = {
  homework: 10,
  project: 15,
  psat: 15,
  robotics: 10,
  task: 10,
  study: 15,
};
export const pointsFor = (kind: string) => POINTS[kind] ?? 10;

/** Stable per-day key for a schedule block. */
export function blockKey(iso: string, label: string): string {
  const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  return `${iso}#${slug}`;
}

/** Consecutive days with at least one completion, ending today (or yesterday). */
export function computeStreak(doneDates: Set<string>, todayIso: string): number {
  let cur = todayIso;
  if (!doneDates.has(cur)) cur = addDays(cur, -1); // today not done yet — streak can still stand from yesterday
  let streak = 0;
  while (doneDates.has(cur)) {
    streak++;
    cur = addDays(cur, -1);
  }
  return streak;
}

export type Level = { level: number; title: string; floor: number; next: number | null };

const LEVELS: { title: string; floor: number }[] = [
  { title: "Getting started", floor: 0 },
  { title: "On a roll", floor: 100 },
  { title: "Building momentum", floor: 300 },
  { title: "Dialed in", floor: 600 },
  { title: "Relentless", floor: 1000 },
  { title: "Unstoppable", floor: 1600 },
];

export function levelFor(points: number): Level {
  let i = 0;
  for (let k = 0; k < LEVELS.length; k++) if (points >= LEVELS[k].floor) i = k;
  const next = i < LEVELS.length - 1 ? LEVELS[i + 1].floor : null;
  return { level: i + 1, title: LEVELS[i].title, floor: LEVELS[i].floor, next };
}
