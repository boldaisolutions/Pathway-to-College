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

// ---------- goals & badges ---------------------------------------------------

export type CompletionRow = { item_key: string; kind: string; done_on: string; points: number };

export function totalPoints(rows: CompletionRow[]): number {
  return rows.reduce((a, r) => a + (r.points || 0), 0);
}
export function streakFromRows(rows: CompletionRow[], todayIso: string): number {
  return computeStreak(new Set(rows.map((r) => r.done_on)), todayIso);
}

export type WeekCounts = { total: number; byKind: Record<string, number> };
export function weekCounts(rows: CompletionRow[], weekStartIso: string): WeekCounts {
  const end = addDays(weekStartIso, 6);
  const inWk = rows.filter((r) => r.done_on >= weekStartIso && r.done_on <= end);
  const byKind: Record<string, number> = {};
  for (const r of inWk) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
  return { total: inWk.length, byKind };
}

export const WEEKLY_GOALS = [
  { key: "total", target: 12, label: "Check off 12 things", emoji: "✅", tint: ["#eafaf1", "#047857"] as [string, string] },
  { key: "psat", target: 3, label: "3 PSAT sessions", emoji: "📘", tint: ["#eef0fc", "#4338ca"] as [string, string] },
  { key: "project", target: 3, label: "3 project sessions", emoji: "🔧", tint: ["#f3eefe", "#7c3aed"] as [string, string] },
];
export function goalProgress(wc: WeekCounts) {
  return WEEKLY_GOALS.map((g) => ({
    ...g,
    done: g.key === "total" ? wc.total : wc.byKind[g.key] || 0,
  }));
}

export type Badge = { id: string; label: string; emoji: string; hint: string; earned: boolean };
export function earnedBadges(rows: CompletionRow[], streak: number, points: number): Badge[] {
  const n = rows.length;
  const byKind: Record<string, number> = {};
  for (const r of rows) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
  const list: Badge[] = [
    { id: "first", label: "First step", emoji: "👟", hint: "Check off your first thing", earned: n >= 1 },
    { id: "streak3", label: "3-day streak", emoji: "🔥", hint: "3 days in a row", earned: streak >= 3 },
    { id: "streak7", label: "Week warrior", emoji: "⚡", hint: "7-day streak", earned: streak >= 7 },
    { id: "streak14", label: "Locked in", emoji: "🧲", hint: "14-day streak", earned: streak >= 14 },
    { id: "pts100", label: "Century", emoji: "💯", hint: "Earn 100 points", earned: points >= 100 },
    { id: "pts500", label: "High scorer", emoji: "🏆", hint: "Earn 500 points", earned: points >= 500 },
    { id: "grind50", label: "Grinder", emoji: "⛏️", hint: "50 things checked off", earned: n >= 50 },
    { id: "psat5", label: "PSAT regular", emoji: "📘", hint: "5 PSAT sessions", earned: (byKind["psat"] || 0) >= 5 },
    { id: "proj5", label: "Maker", emoji: "🛠️", hint: "5 project sessions", earned: (byKind["project"] || 0) >= 5 },
    { id: "robot5", label: "Teammate", emoji: "🤖", hint: "5 robotics sessions", earned: (byKind["robotics"] || 0) >= 5 },
  ];
  return list;
}

/** Days until an ISO date from today (negative = past). */
export function daysUntil(dateIso: string, todayIso: string): number {
  const a = new Date(dateIso + "T00:00:00").getTime();
  const b = new Date(todayIso + "T00:00:00").getTime();
  return Math.round((a - b) / 86400000);
}
