import { Topbar } from "@/components/Topbar";
import { PrintButton } from "@/components/PrintButton";
import { getSession } from "@/lib/queries";
import {
  scheduleForDate,
  weekStart,
  addDays,
  parseIso,
  iso,
  to12h,
  KIND_COLOR,
  MON_ABBR,
  MONTHS,
  DOW_ABBR,
  PLAN_END,
  TIMELINE,
  PSAT_SESSIONS,
  PSAT_MONTHLY,
  PROJECT_MILESTONES,
  WEEKEND_NOTES,
  SCHEDULE_RULES,
  type DaySchedule,
} from "@/lib/schedule";

const DOW_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Build the list of days from `from` through `to`, grouped by month then week.
function buildAgenda(from: string, to: string) {
  const months: { label: string; weeks: { label: string; days: DaySchedule[] }[] }[] = [];
  let cursor = weekStart(from);
  const guard = 400;
  let n = 0;
  while (cursor <= to && n < guard) {
    n++;
    const weekDays: DaySchedule[] = [];
    for (let i = 0; i < 7; i++) {
      const s = addDays(cursor, i);
      if (s < from || s > to) continue;
      weekDays.push(scheduleForDate(s));
    }
    cursor = addDays(cursor, 7);
    if (weekDays.length === 0) continue;

    const first = weekDays[0];
    const last = weekDays[weekDays.length - 1];
    const d0 = parseIso(first.iso);
    const d1 = parseIso(last.iso);
    const monthLabel = `${MONTHS[d0.getMonth()]} ${d0.getFullYear()}`;
    let month = months.find((m) => m.label === monthLabel);
    if (!month) { month = { label: monthLabel, weeks: [] }; months.push(month); }
    const weekLabel = `Week of ${MON_ABBR[d0.getMonth()]} ${d0.getDate()} – ${MON_ABBR[d1.getMonth()]} ${d1.getDate()}`;
    month.weeks.push({ label: weekLabel, days: weekDays });
  }
  return months;
}

export default async function SchedulePrintPage() {
  const { profile } = await getSession();
  const today = iso(new Date());
  const months = buildAgenda(today, PLAN_END);

  const initials =
    profile.full_name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "S";
  const name = profile.full_name || "Student";

  return (
    <>
      <div className="no-print">
        <Topbar title="Full Schedule" subtitle="Printable plan, today forward" name={name} initials={initials} />
      </div>

      <div className="animate-pw-fade px-[28px] py-[22px]">
        <div className="no-print mb-5 flex items-center justify-between gap-3">
          <a href="/schedule" className="text-[13px] font-semibold text-accent hover:text-accent-hover">← Back to Schedule</a>
          <PrintButton />
        </div>

        <div className="resume-document mx-auto max-w-[820px] space-y-7">
          {/* Title */}
          <header className="border-b border-border pb-4">
            <h1 className="text-[26px] font-extrabold tracking-[-.02em]">{name} — Weekly Schedule</h1>
            <p className="mt-1 text-[13px] text-ink-muted">Dec 2026 – Apr 2027 · printed from {DOW_FULL[parseIso(today).getDay()]}, {MON_ABBR[parseIso(today).getMonth()]} {parseIso(today).getDate()}, {parseIso(today).getFullYear()}</p>
          </header>

          {/* Rules */}
          <section>
            <h2 className="mb-2 text-[16px] font-bold">The rules everything follows</h2>
            <ul className="space-y-1 text-[13px] text-ink-2">
              {SCHEDULE_RULES.map((r, i) => <li key={i} className="flex gap-2"><span className="text-accent">•</span>{r}</li>)}
            </ul>
          </section>

          {/* Timeline */}
          <section>
            <h2 className="mb-2 text-[16px] font-bold">Timeline</h2>
            <table className="w-full border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-border text-left text-ink-subtle">
                  <th className="py-1.5 pr-3 font-semibold">When</th>
                  <th className="py-1.5 pr-3 font-semibold">What</th>
                  <th className="py-1.5 font-semibold">What it means</th>
                </tr>
              </thead>
              <tbody>
                {TIMELINE.map((t, i) => (
                  <tr key={i} className="border-b border-border-inner align-top">
                    <td className="py-1.5 pr-3 font-semibold text-ink-2 whitespace-nowrap">{t.when}</td>
                    <td className="py-1.5 pr-3 text-ink-2">{t.what}</td>
                    <td className="py-1.5 text-ink-muted">{t.means}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Project milestones */}
          <section>
            <h2 className="mb-2 text-[16px] font-bold">Project milestones</h2>
            <table className="w-full border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-border text-left text-ink-subtle">
                  <th className="py-1.5 pr-3 font-semibold">Project</th>
                  <th className="py-1.5 pr-3 font-semibold">Deadline</th>
                  <th className="py-1.5 pr-3 font-semibold">Dec + break</th>
                  <th className="py-1.5 pr-3 font-semibold">Jan–Feb</th>
                  <th className="py-1.5 font-semibold">Mar–Apr</th>
                </tr>
              </thead>
              <tbody>
                {PROJECT_MILESTONES.map((m, i) => (
                  <tr key={i} className="border-b border-border-inner align-top">
                    <td className="py-1.5 pr-3 font-semibold text-ink-2">{m.project}</td>
                    <td className="py-1.5 pr-3 text-ink-2 whitespace-nowrap">{m.deadline}</td>
                    <td className="py-1.5 pr-3 text-ink-muted">{m.dec}</td>
                    <td className="py-1.5 pr-3 text-ink-muted">{m.janFeb}</td>
                    <td className="py-1.5 text-ink-muted">{m.marApr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* PSAT plan */}
          <section>
            <h2 className="mb-2 text-[16px] font-bold">PSAT plan</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PSAT_SESSIONS.map((s) => (
                <div key={s.day} className="rounded-card border border-border-inner p-3">
                  <div className="text-[13px] font-bold">{s.day} <span className="font-normal text-ink-muted">· {s.focus}</span></div>
                  <ul className="mt-1 space-y-0.5 text-[12px] text-ink-3">
                    {s.parts.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              ))}
            </div>
            <ul className="mt-3 space-y-1 text-[12.5px] text-ink-2">
              {PSAT_MONTHLY.map((m, i) => <li key={i}><b>{m.month}:</b> {m.goal}</li>)}
            </ul>
          </section>

          {/* Weekend structure */}
          <section>
            <h2 className="mb-2 text-[16px] font-bold">Weekends</h2>
            <ul className="space-y-1 text-[13px] text-ink-2">
              {WEEKEND_NOTES.map((w, i) => <li key={i} className="flex gap-2"><span className="text-accent">•</span>{w}</li>)}
            </ul>
          </section>

          {/* Day-by-day agenda */}
          <section>
            <h2 className="mb-1 text-[16px] font-bold">Day by day — today forward</h2>
            <p className="mb-3 text-[12px] text-ink-muted">Every day from today through the end of robotics season (Apr 29), grouped by month and week.</p>
            {months.map((m) => (
              <div key={m.label} className="mb-5 break-inside-avoid">
                <h3 className="mb-2 border-b-2 border-accent/30 pb-1 text-[15px] font-extrabold text-accent">{m.label}</h3>
                {m.weeks.map((wk) => (
                  <div key={wk.label} className="mb-3">
                    <div className="eyebrow mb-1">{wk.label}</div>
                    <div className="space-y-1.5">
                      {wk.days.map((day) => <AgendaDay key={day.iso} day={day} />)}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}

function AgendaDay({ day }: { day: DaySchedule }) {
  const d = parseIso(day.iso);
  const off = day.blocks.some((b) => b.kind === "off");
  const shown = day.blocks.filter((b) => !(b.start === "00:00" && b.end === "23:59") && b.kind !== "free");
  return (
    <div className="flex gap-3 text-[12px]">
      <div className="w-[96px] shrink-0 font-semibold text-ink-2">
        {DOW_ABBR[d.getDay()]} {MON_ABBR[d.getMonth()]} {d.getDate()}
      </div>
      <div className="min-w-0 flex-1">
        {day.events.length > 0 && (
          <div className="mb-0.5 flex flex-wrap gap-1.5">
            {day.events.map((e, i) => {
              const [bg, fg] = KIND_COLOR[e.kind];
              return <span key={i} className="rounded-chip px-1.5 py-[1px] text-[10.5px] font-bold" style={{ background: bg, color: fg }}>{e.title}{e.time ? ` · ${e.time}` : ""}</span>;
            })}
          </div>
        )}
        {off ? (
          <span className="text-[12px] font-semibold text-success">Off</span>
        ) : shown.length === 0 ? (
          <span className="text-ink-muted">Open / family day</span>
        ) : (
          <span className="text-ink-3">
            {shown.map((b, i) => (
              <span key={i}>
                {i > 0 && <span className="text-ink-placeholder"> · </span>}
                <b className="font-mono text-ink-subtle">{to12h(b.start)}</b> {b.label}
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
