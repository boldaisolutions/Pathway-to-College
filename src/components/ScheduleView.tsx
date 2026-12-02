"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  scheduleForDate,
  daySummary,
  weekStart,
  addDays,
  parseIso,
  iso,
  to12h,
  blockRange,
  KIND_COLOR,
  KIND_LABEL,
  MONTHS,
  MON_ABBR,
  DOW_ABBR,
  SCHEDULE_RULES,
  TO_CONFIRM,
  KEY_DATES,
  type Block,
  type BlockKind,
  type DaySchedule,
} from "@/lib/schedule";
import { CHECKABLE_KINDS, pointsFor, blockKey, levelFor, totalPoints, streakFromRows, weekCounts, goalProgress, earnedBadges, daysUntil, type CompletionRow } from "@/lib/engagement";
import { toggleCompletion } from "@/app/(app)/schedule/actions";

const DOW_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function prettyDate(s: string): string {
  const d = parseIso(s);
  return `${DOW_FULL[d.getDay()]}, ${MON_ABBR[d.getMonth()]} ${d.getDate()}`;
}

export function ScheduleView({ today, rows: initialRows }: { today: string; rows: CompletionRow[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"today" | "week" | "month">("today");
  const [anchor, setAnchor] = useState(today);
  const [rows, setRows] = useState<CompletionRow[]>(initialRows);
  const [, start] = useTransition();
  const [toast, setToast] = useState<string | null>(null);

  const done = new Set(rows.map((r) => r.item_key));
  const points = totalPoints(rows);
  const streak = streakFromRows(rows, today);

  function flash(msg: string, ms = 1600) {
    setToast(msg);
    setTimeout(() => setToast(null), ms);
  }

  function toggle(dateIso: string, b: Block) {
    const key = blockKey(dateIso, b.label);
    const isDone = done.has(key);
    const p = pointsFor(b.kind);
    let next: CompletionRow[];
    if (isDone) {
      next = rows.filter((r) => r.item_key !== key);
    } else {
      next = [...rows, { item_key: key, kind: b.kind, done_on: dateIso, points: p }];
      // Day-complete celebration if this was the last checkable block of the day.
      const dayBlocks = scheduleForDate(dateIso).blocks.filter((x) => CHECKABLE_KINDS.includes(x.kind));
      const doneNow = dayBlocks.filter((x) => next.some((r) => r.item_key === blockKey(dateIso, x.label))).length;
      if (dayBlocks.length > 0 && doneNow === dayBlocks.length) flash("Day complete! 🎉  +" + p, 2600);
      else flash(`+${p} points${b.kind === "robotics" ? " · 🤖" : b.kind === "psat" ? " · 📘" : ""}`);
    }
    setRows(next);
    start(async () => {
      await toggleCompletion({ itemKey: key, kind: b.kind, label: b.label, points: p, doneOn: dateIso });
      router.refresh();
    });
  }

  return (
    <div className="space-y-[18px]">
      {toast && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-pw-fade rounded-pill bg-ink px-5 py-2.5 text-[14px] font-bold text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Stats */}
      <StatsBar streak={streak} points={points} today={today} done={done} />

      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex rounded-card border border-border bg-surface p-1">
          {(["today", "week", "month"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); if (t === "today") setAnchor(today); }}
              className="rounded-nav px-4 py-[7px] text-[13px] font-semibold capitalize transition"
              style={{ background: tab === t ? "#eef0fc" : "transparent", color: tab === t ? "#4338ca" : "#6b7079" }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {tab !== "month" && (
            <button onClick={() => setAnchor(today)} className="text-[12.5px] font-semibold text-accent hover:text-accent-hover">
              Jump to today
            </button>
          )}
          <a href="/schedule/print" className="rounded-btn border border-border-input px-3.5 py-[7px] text-[12.5px] font-semibold text-ink-3 transition hover:border-accent hover:text-accent">
            Full plan / print →
          </a>
        </div>
      </div>

      {/* Always-visible key dates with countdowns */}
      <KeyDatesStrip today={today} onPick={(s) => { setAnchor(s); setTab("today"); }} />

      {tab === "today" && <TodayView day={scheduleForDate(anchor)} isToday={anchor === today} done={done} onToggle={toggle} onShift={(n) => setAnchor(addDays(anchor, n))} />}
      {tab === "week" && <WeekView anchor={anchor} today={today} onShift={(n) => setAnchor(addDays(anchor, n * 7))} onPick={(s) => { setAnchor(s); setTab("today"); }} />}
      {tab === "month" && <MonthView anchor={anchor} today={today} onShift={(n) => setAnchor(shiftMonth(anchor, n))} onPick={(s) => { setAnchor(s); setTab("today"); }} />}

      {/* Weekly goals + badges */}
      <GoalsBadges rows={rows} today={today} streak={streak} points={points} />


      {/* Rules + to-confirm */}
      <div className="grid grid-cols-1 gap-[14px] lg:grid-cols-2">
        <section className="card p-5">
          <h3 className="mb-2 text-[14px] font-bold">The rules everything follows</h3>
          <ul className="space-y-1.5">
            {SCHEDULE_RULES.map((r, i) => (
              <li key={i} className="flex gap-2 text-[12.5px] text-ink-3"><span className="mt-[2px] text-accent">•</span>{r}</li>
            ))}
          </ul>
        </section>
        <section className="card p-5">
          <h3 className="mb-2 text-[14px] font-bold">Still to confirm</h3>
          <ul className="space-y-1.5">
            {TO_CONFIRM.map((r, i) => (
              <li key={i} className="flex gap-2 text-[12.5px] text-ink-muted"><span className="mt-[1px]">☐</span>{r}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

// ---------- stats bar --------------------------------------------------------

function StatsBar({ streak, points, today, done }: { streak: number; points: number; today: string; done: Set<string> }) {
  const lvl = levelFor(points);
  const todays = scheduleForDate(today).blocks.filter((b) => CHECKABLE_KINDS.includes(b.kind));
  const doneToday = todays.filter((b) => done.has(blockKey(today, b.label))).length;
  const pct = lvl.next ? Math.min(100, Math.round(((points - lvl.floor) / (lvl.next - lvl.floor)) * 100)) : 100;

  return (
    <div className="grid grid-cols-2 gap-[12px] md:grid-cols-4">
      <StatTile value={String(streak)} label={streak === 1 ? "day streak" : "day streak"} emoji="🔥" tint={["#fef0e7", "#c2410c"]} />
      <StatTile value={points.toLocaleString()} label="points" emoji="⭐" tint={["#eef0fc", "#4338ca"]} />
      <StatTile value={`${doneToday}/${todays.length || 0}`} label="done today" emoji="✅" tint={["#eafaf1", "#047857"]} />
      <div className="card flex flex-col justify-center p-4">
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] font-bold text-ink-2">Lv {lvl.level} · {lvl.title}</span>
          {lvl.next && <span className="font-mono text-[11px] text-ink-subtle">{lvl.next - points} to go</span>}
        </div>
        <div className="mt-2 h-[7px] overflow-hidden rounded-pill bg-border">
          <div className="h-full rounded-pill bg-gradient-to-r from-accent to-accent-deeper" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

function StatTile({ value, label, emoji, tint }: { value: string; label: string; emoji: string; tint: [string, string] }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] text-[20px]" style={{ background: tint[0] }}>{emoji}</div>
      <div>
        <div className="display-number text-[24px] leading-none" style={{ color: tint[1] }}>{value}</div>
        <div className="mt-1 text-[11.5px] text-ink-muted">{label}</div>
      </div>
    </div>
  );
}

// ---------- Today ------------------------------------------------------------

function TodayView({ day, isToday, done, onToggle, onShift }: { day: DaySchedule; isToday: boolean; done: Set<string>; onToggle: (dateIso: string, b: Block) => void; onShift: (n: number) => void }) {
  const checkable = day.blocks.filter((b) => CHECKABLE_KINDS.includes(b.kind));
  const doneCount = checkable.filter((b) => done.has(blockKey(day.iso, b.label))).length;

  return (
    <div className="space-y-[14px]">
      <Header title={prettyDate(day.iso)} badge={isToday ? "Today" : undefined} sub={day.phaseLabel} onPrev={() => onShift(-1)} onNext={() => onShift(1)} />

      {day.events.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {day.events.map((e, i) => {
            const [bg, fg] = KIND_COLOR[e.kind];
            return (
              <span key={i} className="rounded-pill px-3 py-[5px] text-[12.5px] font-semibold" style={{ background: bg, color: fg }}>
                {e.title}{e.time ? ` · ${e.time}` : ""}
              </span>
            );
          })}
        </div>
      )}

      {checkable.length > 0 && (
        <div className="flex items-center gap-2 text-[12.5px] text-ink-muted">
          <span className="font-semibold text-ink-2">{doneCount}/{checkable.length}</span> checked off — tap a circle to earn points
          {doneCount === checkable.length && checkable.length > 0 && <span className="font-bold text-success">· day complete! 🎉</span>}
        </div>
      )}

      <div className="card p-0">
        {day.blocks.map((b, i) => {
          const [bg, fg] = KIND_COLOR[b.kind];
          const allDay = b.start === "00:00" && b.end === "23:59";
          const can = CHECKABLE_KINDS.includes(b.kind);
          const isDone = can && done.has(blockKey(day.iso, b.label));
          return (
            <div key={i} className="flex gap-3 border-b border-border-inner px-4 py-3 last:border-b-0" style={{ opacity: isDone ? 0.6 : 1 }}>
              <div className="w-[76px] shrink-0 pt-[1px] text-right font-mono text-[11.5px] font-semibold text-ink-subtle">
                {allDay ? "All day" : <>{to12h(b.start)}<br /><span className="text-ink-placeholder">{to12h(b.end)}</span></>}
              </div>
              {can ? (
                <button
                  onClick={() => onToggle(day.iso, b)}
                  className="mt-[1px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition"
                  style={{ borderColor: isDone ? fg : "#cfd3da", background: isDone ? fg : "transparent" }}
                  aria-label={isDone ? "Mark not done" : "Mark done"}
                >
                  {isDone && <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>}
                </button>
              ) : (
                <div className="w-1 shrink-0 rounded-full" style={{ background: fg }} />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[13.5px] font-semibold text-ink-2 ${isDone ? "line-through" : ""}`}>{b.label}</span>
                  <span className="rounded-chip px-1.5 py-[1px] text-[10px] font-bold" style={{ background: bg, color: fg }}>{KIND_LABEL[b.kind]}</span>
                  {can && !isDone && <span className="font-mono text-[10px] font-bold text-ink-placeholder">+{pointsFor(b.kind)}</span>}
                </div>
                {b.detail && <div className="mt-0.5 text-[12px] text-ink-muted">{b.detail}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Week -------------------------------------------------------------

function WeekView({ anchor, today, onShift, onPick }: { anchor: string; today: string; onShift: (n: number) => void; onPick: (s: string) => void }) {
  const start = weekStart(anchor);
  const days = Array.from({ length: 7 }, (_, i) => scheduleForDate(addDays(start, i)));
  const end = addDays(start, 6);
  const title = `${MON_ABBR[parseIso(start).getMonth()]} ${parseIso(start).getDate()} – ${MON_ABBR[parseIso(end).getMonth()]} ${parseIso(end).getDate()}`;

  return (
    <div className="space-y-[14px]">
      <Header title={title} sub="Week view" onPrev={() => onShift(-1)} onNext={() => onShift(1)} />
      <div className="grid grid-cols-1 gap-[12px] md:grid-cols-2 xl:grid-cols-3">
        {days.map((day) => {
          const isToday = day.iso === today;
          const d = parseIso(day.iso);
          return (
            <button key={day.iso} onClick={() => onPick(day.iso)} className="card flex flex-col p-4 text-left transition hover:border-accent" style={isToday ? { borderColor: "#4f46e5", boxShadow: "0 0 0 1px #4f46e5" } : undefined}>
              <div className="mb-2 flex items-center justify-between">
                <div className="text-[13px] font-bold text-ink-2">{DOW_FULL[d.getDay()]} <span className="font-normal text-ink-muted">{MON_ABBR[d.getMonth()]} {d.getDate()}</span></div>
                {isToday && <span className="rounded-chip bg-accent px-1.5 py-[1px] text-[9px] font-bold text-white">TODAY</span>}
              </div>
              {day.events.map((e, i) => {
                const [bg, fg] = KIND_COLOR[e.kind];
                return <div key={i} className="mb-1.5 rounded-input px-2 py-1 text-[11.5px] font-semibold" style={{ background: bg, color: fg }}>{e.title}{e.time ? ` · ${e.time}` : ""}</div>;
              })}
              <div className="space-y-1">
                {day.blocks.filter((b) => b.kind !== "free" && b.kind !== "personal" && b.kind !== "meal").slice(0, 5).map((b, i) => {
                  const [, fg] = KIND_COLOR[b.kind];
                  const allDay = b.start === "00:00" && b.end === "23:59";
                  return (
                    <div key={i} className="flex items-start gap-2 text-[12px]">
                      <span className="w-[62px] shrink-0 font-mono text-[10.5px] text-ink-subtle">{allDay ? "all day" : to12h(b.start)}</span>
                      <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: fg }} />
                      <span className="text-ink-3">{b.label}</span>
                    </div>
                  );
                })}
                {day.blocks.every((b) => ["free", "personal", "meal", "family"].includes(b.kind)) && (
                  <div className="text-[12px] text-ink-muted">Open / family day</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Month ------------------------------------------------------------

function shiftMonth(anchor: string, n: number): string {
  const d = parseIso(anchor);
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  return iso(d);
}

function MonthView({ anchor, today, onShift, onPick }: { anchor: string; today: string; onShift: (n: number) => void; onPick: (s: string) => void }) {
  const d = parseIso(anchor);
  const year = d.getFullYear();
  const month = d.getMonth();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => iso(new Date(year, month, i + 1))),
  ];

  return (
    <div className="space-y-[14px]">
      <Header title={`${MONTHS[month]} ${year}`} sub="Month view" onPrev={() => onShift(-1)} onNext={() => onShift(1)} />
      <div className="card p-4">
        <div className="mb-1 grid grid-cols-7 gap-1 text-center">
          {["S", "M", "T", "W", "T", "F", "S"].map((x, i) => <div key={i} className="pb-1 text-[11px] font-bold text-ink-subtle">{x}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((s, i) => {
            if (!s) return <div key={i} className="aspect-square" />;
            const sum = daySummary(s);
            const isToday = s === today;
            const dayNum = parseIso(s).getDate();
            const evt = sum.hasEvent;
            return (
              <button
                key={i}
                onClick={() => onPick(s)}
                className="flex aspect-square flex-col items-center justify-start gap-1 rounded-input p-1 text-[12px] transition hover:bg-app"
                style={{ background: isToday ? "#eef0fc" : evt ? "#fef5f5" : "#fbfaf8", border: isToday ? "1px solid #4f46e5" : "1px solid transparent" }}
              >
                <span className="font-mono" style={{ fontWeight: isToday ? 800 : 500, color: isToday ? "#4338ca" : "#4a4f59" }}>{dayNum}</span>
                <div className="flex flex-wrap items-center justify-center gap-[2px]">
                  {sum.off && <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#1b9e5f" }} title="Off" />}
                  {sum.kinds.map((k) => <span key={k} className="h-1.5 w-1.5 rounded-full" style={{ background: KIND_COLOR[k][1] }} title={KIND_LABEL[k]} />)}
                </div>
              </button>
            );
          })}
        </div>
        {/* Legend */}
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-border-inner pt-3">
          {(["robotics", "psat", "project", "event", "off"] as BlockKind[]).map((k) => (
            <span key={k} className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: KIND_COLOR[k][1] }} />{KIND_LABEL[k]}
            </span>
          ))}
        </div>
      </div>
      {/* Events this month */}
      <MonthEvents year={year} month={month} onPick={onPick} />
    </div>
  );
}

function MonthEvents({ year, month, onPick }: { year: number; month: number; onPick: (s: string) => void }) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const rows: { s: string; title: string; kind: BlockKind; time?: string }[] = [];
  for (let i = 1; i <= daysInMonth; i++) {
    const s = iso(new Date(year, month, i));
    for (const e of scheduleForDate(s).events) if (e.kind === "event" || e.kind === "off" || (e.kind === "psat" && e.title.includes("diagnostic"))) rows.push({ s, title: e.title, kind: e.kind, time: e.time });
  }
  if (rows.length === 0) return null;
  return (
    <section className="card p-5">
      <h3 className="mb-3 text-[14px] font-bold">Key dates this month</h3>
      <div className="space-y-2">
        {rows.map((r, i) => {
          const [bg, fg] = KIND_COLOR[r.kind];
          const d = parseIso(r.s);
          return (
            <button key={i} onClick={() => onPick(r.s)} className="flex w-full items-center gap-3 text-left">
              <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-[9px]" style={{ background: bg }}>
                <span className="text-[8.5px] font-bold uppercase" style={{ color: fg }}>{MON_ABBR[d.getMonth()]}</span>
                <span className="font-mono text-[14px] font-bold" style={{ color: fg }}>{d.getDate()}</span>
              </div>
              <div className="flex-1">
                <div className="text-[13px] font-semibold text-ink-2">{r.title}</div>
                <div className="text-[11.5px] text-ink-muted">{DOW_ABBR[d.getDay()]}{r.time ? ` · ${r.time}` : ""}</div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ---------- key dates strip --------------------------------------------------

function KeyDatesStrip({ today, onPick }: { today: string; onPick: (s: string) => void }) {
  const upcoming = KEY_DATES.filter((e) => e.date >= today);
  const list = upcoming.length ? upcoming : KEY_DATES;
  return (
    <section className="card p-5">
      <h3 className="mb-3 text-[14px] font-bold">Key dates ahead</h3>
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {list.map((e, i) => {
          const [bg, fg] = KIND_COLOR[e.kind];
          const d = parseIso(e.date);
          const tbd = (e.note || "").toLowerCase().includes("school picks");
          const past = e.date < today;
          return (
            <button
              key={i}
              onClick={() => onPick(e.date)}
              className="flex w-[150px] shrink-0 flex-col rounded-card border border-border-inner p-3 text-left transition hover:border-accent"
              style={{ opacity: past ? 0.55 : 1 }}
            >
              <div className="flex items-center gap-1.5">
                <span className="rounded-chip px-1.5 py-[1px] text-[10px] font-bold uppercase" style={{ background: bg, color: fg }}>
                  {tbd ? MON_ABBR[d.getMonth()] : `${MON_ABBR[d.getMonth()]} ${d.getDate()}`}
                </span>
                {tbd && <span className="text-[10px] font-semibold text-ink-placeholder">TBD</span>}
              </div>
              <div className="mt-1.5 text-[12.5px] font-semibold leading-snug text-ink-2">{e.title}</div>
              {!tbd && !past && (
                <div className="mt-1 font-mono text-[11px] font-bold" style={{ color: fg }}>
                  {daysUntil(e.date, today) === 0 ? "today" : daysUntil(e.date, today) === 1 ? "tomorrow" : `in ${daysUntil(e.date, today)} days`}
                </div>
              )}
              {(e.time || e.note) && <div className="mt-0.5 text-[11px] text-ink-muted">{e.time || e.note}</div>}
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ---------- weekly goals + badges --------------------------------------------

function Ring({ done, target, color }: { done: number; target: number; color: string }) {
  const pct = Math.min(1, done / target);
  const r = 20;
  const c = 2 * Math.PI * r;
  return (
    <svg width={52} height={52} viewBox="0 0 52 52" className="shrink-0">
      <circle cx={26} cy={26} r={r} fill="none" stroke="#efeeea" strokeWidth={6} />
      <circle cx={26} cy={26} r={r} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 26 26)" />
      <text x={26} y={30} textAnchor="middle" className="fill-ink-2 font-mono text-[12px] font-bold">{done}/{target}</text>
    </svg>
  );
}

function GoalsBadges({ rows, today, streak, points }: { rows: CompletionRow[]; today: string; streak: number; points: number }) {
  const wc = weekCounts(rows, weekStart(today));
  const goals = goalProgress(wc);
  const badges = earnedBadges(rows, streak, points);
  const earned = badges.filter((b) => b.earned);
  return (
    <div className="grid grid-cols-1 gap-[14px] lg:grid-cols-2">
      <section className="card p-5">
        <h3 className="mb-3 text-[14px] font-bold">This week&apos;s goals</h3>
        <div className="space-y-3">
          {goals.map((g) => (
            <div key={g.key} className="flex items-center gap-3">
              <Ring done={Math.min(g.done, g.target)} target={g.target} color={g.tint[1]} />
              <div className="flex-1">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-2">{g.emoji} {g.label}</div>
                <div className="text-[12px] text-ink-muted">{g.done >= g.target ? "Done — nice work! 🎉" : `${g.target - g.done} to go this week`}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="card p-5">
        <h3 className="mb-1 text-[14px] font-bold">Badges</h3>
        <p className="mb-3 text-[12px] text-ink-muted">{earned.length} of {badges.length} earned</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {badges.map((b) => (
            <div key={b.id} className="flex flex-col items-center rounded-card border border-border-inner p-2 text-center" style={{ opacity: b.earned ? 1 : 0.4 }} title={b.hint}>
              <span className="text-[22px]" style={{ filter: b.earned ? "none" : "grayscale(1)" }}>{b.emoji}</span>
              <span className="mt-1 text-[10px] font-semibold leading-tight text-ink-3">{b.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ---------- shared header ----------------------------------------------------

function Header({ title, sub, badge, onPrev, onNext }: { title: string; sub?: string; badge?: string; onPrev: () => void; onNext: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[17px] font-extrabold tracking-[-.01em]">{title}</h2>
          {badge && <span className="rounded-chip bg-accent px-2 py-[2px] text-[10px] font-bold text-white">{badge}</span>}
        </div>
        {sub && <div className="text-[12.5px] text-ink-muted">{sub}</div>}
      </div>
      <div className="flex gap-1.5">
        <NavBtn dir="prev" onClick={onPrev} />
        <NavBtn dir="next" onClick={onNext} />
      </div>
    </div>
  );
}

function NavBtn({ dir, onClick }: { dir: "prev" | "next"; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex h-8 w-8 items-center justify-center rounded-nav border border-border-input text-ink-3 transition hover:border-accent hover:text-accent" aria-label={dir}>
      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        {dir === "prev" ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
      </svg>
    </button>
  );
}
