/**
 * Schedule model for the 2026–2027 plan (Dec 2026 – Apr 2027).
 *
 * Everything here is a fixed plan rather than per-student data, so it lives in
 * code: the Schedule page renders Day / Week / Month views from it. Times are
 * local "HH:MM" (24h). Update the PHASES, templates, and EVENTS below as the
 * "still to confirm" items firm up.
 */

export type BlockKind =
  | "personal"
  | "homework"
  | "project"
  | "robotics"
  | "psat"
  | "meal"
  | "family"
  | "free"
  | "event"
  | "off";

export type Block = { start: string; end: string; label: string; kind: BlockKind; detail?: string };

export type DaySchedule = {
  iso: string;
  dow: number; // 0=Sun..6=Sat
  phase: string;
  phaseLabel: string;
  blocks: Block[];
  events: SchedEvent[];
};

export type SchedEvent = {
  date: string; // YYYY-MM-DD
  title: string;
  time?: string;
  kind: BlockKind;
  note?: string;
};

export const KIND_COLOR: Record<BlockKind, [string, string]> = {
  personal: ["#f3f2ee", "#6b7079"],
  homework: ["#eaf1fe", "#2563bd"],
  project: ["#f3eefe", "#7c3aed"],
  robotics: ["#fef0e7", "#c2410c"],
  psat: ["#eef0fc", "#4338ca"],
  meal: ["#faf6f0", "#8a7a63"],
  family: ["#eafaf1", "#1b9e5f"],
  free: ["#faf9f7", "#9aa0ab"],
  event: ["#fef2f2", "#dc2626"],
  off: ["#f0fdf4", "#1b9e5f"],
};

export const KIND_LABEL: Record<BlockKind, string> = {
  personal: "Personal",
  homework: "Homework",
  project: "Project",
  robotics: "Robotics",
  psat: "PSAT",
  meal: "Meal",
  family: "Family",
  free: "Free",
  event: "Event",
  off: "Off",
};

// ---------- date helpers -----------------------------------------------------

export function iso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export function parseIso(s: string): Date {
  return new Date(s + "T00:00:00");
}
export function addDays(s: string, n: number): string {
  const d = parseIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}
/** Monday-start week containing `s`. */
export function weekStart(s: string): string {
  const d = parseIso(s);
  const dow = d.getDay(); // 0 Sun
  const diff = dow === 0 ? -6 : 1 - dow;
  return addDays(s, diff);
}
export function to12h(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const ap = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${ap}` : `${h12}:${String(m).padStart(2, "0")} ${ap}`;
}
export function blockRange(b: Block): string {
  return `${to12h(b.start)}–${to12h(b.end)}`;
}

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MON_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const DOW_ABBR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Last day the written plan covers (algebra test-out exam). */
export const PLAN_END = "2027-05-15";

// ---------- phases -----------------------------------------------------------

type Phase = { key: string; label: string; start: string; end: string };

const PHASES: Phase[] = [
  { key: "dec", label: "December school weeks", start: "2026-12-01", end: "2026-12-18" },
  { key: "break", label: "Christmas break", start: "2026-12-19", end: "2027-01-03" },
  { key: "season", label: "Robotics season", start: "2027-01-04", end: "2027-04-29" },
  { key: "algebra", label: "Algebra test-out sprint", start: "2027-04-30", end: "2027-05-15" },
  { key: "post", label: "After the algebra test-out", start: "2027-05-16", end: "2027-12-31" },
];

export function phaseFor(s: string): Phase {
  for (const p of PHASES) if (s >= p.start && s <= p.end) return p;
  return { key: "other", label: "Open schedule", start: s, end: s };
}

// ---------- fixed events & break sessions -----------------------------------

const EVENTS: SchedEvent[] = [
  // Christmas break off days (the push works around these)
  { date: "2026-12-24", title: "Christmas — off", kind: "off" },
  { date: "2026-12-25", title: "Christmas — off", kind: "off" },
  { date: "2026-12-26", title: "Christmas — off", kind: "off" },
  { date: "2026-12-27", title: "Christmas — off", kind: "off" },
  { date: "2026-12-31", title: "New Year's — off", kind: "off" },
  { date: "2027-01-01", title: "New Year's — off", kind: "off" },
  // Season + milestones
  { date: "2027-01-04", title: "Robotics season starts", note: "Mon/Tue/Thu/Fri 5:30–9 PM + Saturday", kind: "robotics" },
  { date: "2027-01-04", title: "Anatomy study starts", note: "10 lessons, Mon/Thu 3:45–4:30 through Feb 4", kind: "event" },
  { date: "2027-02-04", title: "Anatomy study: final review", note: "Integrated review + 20-question assessment", kind: "event" },
  { date: "2027-02-06", title: "Test-out exam", kind: "event", note: "After this, that time goes back to PSAT & projects" },
  { date: "2027-03-19", title: "SMSEF — Science & Engineering Fair", time: "9:00 AM – 3:00 PM", kind: "event" },
  { date: "2027-03-22", title: "Invention Competition (tentative)", note: "~Mar 22–26; invention gets every free slot after SMSEF", kind: "event" },
  { date: "2027-04-29", title: "Robotics season ends", note: "Schedule lightens from Apr 30", kind: "robotics" },
  { date: "2027-05-15", title: "Algebra test-out exam", note: "Study ramps up from March", kind: "event" },
];

export function eventsForDate(s: string): SchedEvent[] {
  return EVENTS.filter((e) => e.date === s);
}

// Christmas break "big push": two focused blocks per work day (AM + PM), around
// the off days (Dec 24–27, New Year's) and Sundays. Invention, Science &
// Engineering, test-out prep, and the PSAT diagnostic all move forward.
const BREAK_PLAN: Record<string, Block[]> = {
  "2026-12-19": [
    { start: "09:30", end: "11:00", label: "Invention: lock concept & finalize materials", kind: "project" },
    { start: "13:30", end: "15:00", label: "Science & Engineering: experiment design", kind: "project" },
  ],
  "2026-12-21": [
    { start: "09:30", end: "11:00", label: "Invention: start prototype build", kind: "project" },
    { start: "13:30", end: "15:00", label: "Test-out: study & practice questions", kind: "project" },
  ],
  "2026-12-22": [
    { start: "09:30", end: "11:00", label: "Science & Engineering: run experiment & record data", kind: "project" },
    { start: "13:30", end: "15:00", label: "Test-out: essay draft", kind: "project" },
  ],
  "2026-12-23": [
    { start: "09:30", end: "11:00", label: "Invention: build & test", kind: "project" },
    { start: "13:30", end: "15:00", label: "Science & Engineering: analyze data", kind: "project" },
  ],
  "2026-12-28": [
    { start: "09:30", end: "11:00", label: "Invention: refine prototype", kind: "project" },
    { start: "13:30", end: "15:00", label: "Test-out: full practice exam", kind: "project" },
  ],
  "2026-12-29": [
    { start: "09:30", end: "11:00", label: "Science & Engineering: report draft & board", kind: "project" },
    { start: "13:30", end: "15:00", label: "Test-out: essay revise", kind: "project" },
  ],
  "2026-12-30": [
    { start: "09:30", end: "11:00", label: "Invention: finish prototype & document", kind: "project" },
    { start: "13:30", end: "15:00", label: "PSAT: diagnostic prep", kind: "psat" },
  ],
  "2027-01-02": [
    { start: "09:30", end: "11:30", label: "PSAT diagnostic practice test (~2 hrs)", kind: "psat" },
    { start: "13:30", end: "14:30", label: "Invention: photos, notes & next steps", kind: "project" },
  ],
};

// Wednesday project rotation during robotics season (by date).
const WED_PROJECT: Record<string, string> = {
  "2027-01-06": "Science & Engineering: run experiments",
  "2027-01-13": "Test-out exam prep",
  "2027-01-20": "Science & Engineering: run experiments",
  "2027-01-27": "Test-out exam prep",
  "2027-02-03": "Test-out final review (exam Sat Feb 6)",
  "2027-02-10": "Science & Engineering: data & report",
  "2027-02-17": "Invention: build & test",
  "2027-02-24": "Science & Engineering: report & board",
  "2027-03-03": "Invention: build & test",
  "2027-03-10": "Science & Engineering: board & practice talk",
  "2027-03-17": "Science & Engineering: practice talk",
  "2027-03-24": "Invention: finish & rehearse",
  "2027-03-31": "Algebra test-out: study",
};
function wedProject(s: string): string {
  if (WED_PROJECT[s]) return WED_PROJECT[s];
  if (s >= "2027-03-31") return "Algebra test-out: study";
  if (s >= "2027-03-24") return "Invention: finish & rehearse";
  if (s > "2027-03-19") return "Free hour";
  return "Project block";
}

// Anatomy study (research project): 10 lessons, Mon/Thu 3:45–4:30 during the
// first five weeks of robotics season. Takes the back part of the homework hour.
const ANATOMY_LESSONS: Record<string, { label: string; detail: string }> = {
  "2027-01-04": { label: "Anatomy 1: Intro to Nervous Tissue", detail: "CNS vs PNS, neurons & neuroglia — draw an organization diagram" },
  "2027-01-07": { label: "Anatomy 2: Neurons", detail: "Soma, dendrites, axon, myelin, synapses — label a neuron" },
  "2027-01-11": { label: "Anatomy 3: Neuroglia & Myelin", detail: "Glial cell comparison chart" },
  "2027-01-14": { label: "Anatomy 4: Gray vs White Matter", detail: "Compare brain and spinal cord cross-sections" },
  "2027-01-18": { label: "Anatomy 5: Nervous Tissue Review", detail: "Labeling + 15-question check" },
  "2027-01-21": { label: "Anatomy 6: Spinal Cord", detail: "Regions, horns, columns, roots, meninges — label a cross-section" },
  "2027-01-25": { label: "Anatomy 7: Spinal Nerves & Pathways", detail: "Sensory/motor pathways, reflex arcs" },
  "2027-01-28": { label: "Anatomy 8: Vertebral Column", detail: "C1–C7, T1–T12, L1–L5, sacrum, coccyx" },
  "2027-02-01": { label: "Anatomy 9: Discs & Spinal Protection", detail: "Annulus fibrosus, nucleus pulposus, foramina" },
  "2027-02-04": { label: "Anatomy 10: Integrated Review", detail: "Full labeling + 20-question assessment" },
};

// December-weeks focus block (Mon/Wed/Fri 4:45–5:30), by date. Before break,
// weekday focus is INVENTION and SCIENCE & ENGINEERING only — test-out study
// and essays move to the weekends; weekdays are class work + these projects.
const DEC_FOCUS: Record<string, { label: string; detail: string }> = {
  "2026-12-02": { label: "Science & Engineering", detail: "Research question & hypothesis" },
  "2026-12-04": { label: "Invention: problem & concept", detail: "Define the problem; first concept" },
  "2026-12-07": { label: "Science & Engineering", detail: "Experiment design" },
  "2026-12-09": { label: "Invention: materials list", detail: "What to build it from" },
  "2026-12-11": { label: "Science & Engineering", detail: "Plan experiments & gather materials" },
  "2026-12-14": { label: "Invention: design sketches", detail: "Sketch and refine the design" },
  "2026-12-16": { label: "Science & Engineering", detail: "Prep materials to start in January" },
  "2026-12-18": { label: "Invention: refine design", detail: "Tighten the concept before break" },
};
function decFocus(s: string, dow: number): { label: string; detail: string } {
  if (DEC_FOCUS[s]) return DEC_FOCUS[s];
  if (dow === 5) return { label: "Invention: build", detail: "Work the current invention step" };
  return { label: "Science & Engineering", detail: "Advance the fair project" };
}

// ---------- daily templates --------------------------------------------------

function decWeekDay(s: string, dow: number): Block[] {
  const base: Block[] = [
    { start: "14:30", end: "15:30", label: "Dog, eat, snack, decompress", kind: "personal" },
    { start: "15:30", end: "16:30", label: "Homework", kind: "homework" },
  ];
  if (dow === 2 || dow === 4) {
    // Tue/Thu — robotics night
    return [
      ...base,
      { start: "16:30", end: "17:30", label: "Free time", kind: "free" },
      { start: "17:30", end: "18:00", label: "Dinner, travel", kind: "meal" },
      { start: "18:00", end: "20:00", label: "Robotics", kind: "robotics" },
      { start: "20:00", end: "21:00", label: "Home, wind down, bed", kind: "personal" },
    ];
  }
  // Mon/Wed/Fri — focus block
  const f = decFocus(s, dow);
  return [
    ...base,
    { start: "16:30", end: "16:45", label: "Break", kind: "free" },
    { start: "16:45", end: "17:30", label: f.label, kind: "project", detail: f.detail },
    { start: "17:30", end: "18:00", label: "Dinner", kind: "meal" },
    { start: "18:00", end: "20:00", label: "Free time, family", kind: "family" },
    { start: "20:00", end: "21:00", label: "Wind down, bed on time", kind: "personal" },
  ];
}

function seasonWeekDay(s: string, dow: number): Block[] {
  const base: Block[] = [{ start: "14:30", end: "15:30", label: "Dog, eat, snack, decompress", kind: "personal" }];
  if (dow === 1 || dow === 2 || dow === 4) {
    // Mon/Tue/Thu — robotics
    const anatomy = ANATOMY_LESSONS[s];
    return [
      ...base,
      ...(anatomy
        ? [
            { start: "15:30", end: "15:45", label: "Homework", kind: "homework" as BlockKind },
            { start: "15:45", end: "16:30", label: anatomy.label, kind: "project" as BlockKind, detail: anatomy.detail },
          ]
        : [{ start: "15:30", end: "16:30", label: "Homework", kind: "homework" as BlockKind }]),
      { start: "16:30", end: "17:00", label: "Get ready for robotics", kind: "personal" },
      { start: "17:00", end: "17:30", label: "Dinner, travel", kind: "meal" },
      { start: "17:30", end: "21:00", label: "Robotics", kind: "robotics" },
      { start: "21:00", end: "21:45", label: "Home, shower, bed", kind: "personal" },
    ];
  }
  if (dow === 3) {
    // Wednesday — project block
    return [
      ...base,
      { start: "15:30", end: "16:30", label: "Homework", kind: "homework" },
      { start: "16:30", end: "16:45", label: "Break", kind: "free" },
      { start: "16:45", end: "17:45", label: wedProject(s), kind: "project" },
      { start: "17:45", end: "18:30", label: "Dinner, free time", kind: "meal" },
      { start: "18:30", end: "21:00", label: "Free time, bed on time", kind: "free" },
    ];
  }
  if (dow === 5) {
    // Friday — PSAT R&W then robotics
    return [
      ...base,
      { start: "15:30", end: "16:00", label: "Homework", kind: "homework" },
      { start: "16:00", end: "17:00", label: "PSAT — Reading & Writing", kind: "psat", detail: "Vocab, reading, grammar, review" },
      { start: "17:00", end: "17:30", label: "Dinner, travel", kind: "meal" },
      { start: "17:30", end: "21:00", label: "Robotics", kind: "robotics" },
      { start: "21:00", end: "21:45", label: "Home, shower, bed", kind: "personal" },
    ];
  }
  return [];
}

function seasonSaturday(s: string): Block[] {
  const algebra = s >= "2027-03-01"; // algebra test-out study starts in March
  return [
    { start: "09:00", end: algebra ? "10:45" : "12:00", label: "Free time / morning", kind: "free" },
    ...(algebra ? [{ start: "10:45", end: "11:45", label: "Algebra test-out: study", kind: "project" as BlockKind, detail: "Exam May 15 — start light, build up" }] : []),
    { start: "12:00", end: "13:00", label: "PSAT — Math (60 min)", kind: "psat", detail: "Before or after robotics" },
    { start: "13:00", end: "17:00", label: "Robotics (time TBD) + free time", kind: "robotics" },
    { start: "17:00", end: "21:00", label: "Free time; one project session only if a deadline needs it", kind: "free" },
  ];
}

// After robotics ends (Apr 30 – May 15): the algebra test-out sprint. Robotics is
// over, so weekday afternoons go to algebra until the May 15 exam. (Sundays are
// handled by the Sunday template, which switches its review block to algebra.)
function algebraSprintDay(dow: number): Block[] {
  if (dow === 6) {
    return [
      { start: "09:30", end: "11:00", label: "Algebra test-out: study", kind: "project", detail: "Practice problems & review" },
      { start: "11:00", end: "21:00", label: "Free time, family", kind: "free" },
    ];
  }
  return [
    { start: "14:30", end: "15:30", label: "Dog, eat, snack, decompress", kind: "personal" },
    { start: "15:30", end: "16:30", label: "Homework", kind: "homework" },
    { start: "16:30", end: "18:00", label: "Algebra test-out: study", kind: "project", detail: "Practice sets, weak spots — exam May 15" },
    { start: "18:00", end: "21:00", label: "Dinner, free time, family", kind: "free" },
  ];
}

// December Saturdays: no robotics or PSAT yet (both start in January). Test-out
// study and essay live on the weekend until Christmas break.
function decSaturday(): Block[] {
  return [
    { start: "09:30", end: "10:45", label: "Test-out: study", kind: "project", detail: "Topics, notes, practice questions" },
    { start: "11:00", end: "12:15", label: "Test-out: essay", kind: "project", detail: "Outline → draft → revise" },
    { start: "12:15", end: "21:00", label: "Free time, family", kind: "free" },
  ];
}

function sunday(s: string): Block[] {
  const review = s <= "2027-02-06" ? "Test-out review" : s >= "2027-04-30" ? "Algebra test-out: study" : "PSAT mixed practice";
  const reviewKind: BlockKind = s <= "2027-02-06" ? "project" : s >= "2027-04-30" ? "project" : "psat";
  return [
    { start: "09:00", end: "13:00", label: "Church & family", kind: "family" },
    { start: "13:00", end: "16:00", label: "Family meal", kind: "family" },
    { start: "16:00", end: "16:30", label: "Home, decompress", kind: "personal" },
    { start: "16:30", end: "17:30", label: "Wash & dry laundry", kind: "personal" },
    { start: "17:30", end: "18:00", label: "Fold & put away", kind: "personal" },
    { start: "18:00", end: "18:30", label: "Organize room & backpack; check the week's assignments", kind: "homework" },
    { start: "18:30", end: "19:30", label: review, kind: reviewKind },
    { start: "19:30", end: "21:00", label: "Lay out Monday's clothes, relax, bed", kind: "personal" },
  ];
}

// ---------- assembly ---------------------------------------------------------

export function scheduleForDate(s: string): DaySchedule {
  const d = parseIso(s);
  const dow = d.getDay();
  const phase = phaseFor(s);
  const events = eventsForDate(s);
  const isOff = events.some((e) => e.kind === "off");

  let blocks: Block[] = [];
  if (isOff) {
    blocks = [{ start: "00:00", end: "23:59", label: events.find((e) => e.kind === "off")!.title, kind: "off" }];
  } else if (phase.key === "break") {
    if (BREAK_PLAN[s]) {
      // Interleave the planned AM/PM work blocks with breaks and free time.
      const plan = BREAK_PLAN[s];
      blocks = [];
      let prev = "09:00";
      for (const b of plan) {
        if (b.start > prev) blocks.push({ start: prev, end: b.start, label: "Free / break", kind: "free" });
        blocks.push(b);
        prev = b.end;
      }
      blocks.push({ start: prev, end: "23:59", label: "Free — the rest of the day is his", kind: "free" });
    } else {
      blocks = [{ start: "00:00", end: "23:59", label: dow === 0 ? "Family, laundry, get ready for the week" : "Free day", kind: dow === 0 ? "family" : "free" }];
    }
  } else if (dow === 0) {
    blocks = sunday(s);
  } else if (dow === 6) {
    blocks = phase.key === "season" ? seasonSaturday(s) : phase.key === "dec" ? decSaturday() : phase.key === "algebra" ? algebraSprintDay(6) : [{ start: "00:00", end: "23:59", label: "Free day", kind: "free" }];
  } else if (phase.key === "dec") {
    blocks = decWeekDay(s, dow);
  } else if (phase.key === "season") {
    blocks = seasonWeekDay(s, dow);
  } else if (phase.key === "algebra") {
    blocks = algebraSprintDay(dow);
  } else {
    // December-style light default for post-season / other weekdays.
    blocks = [
      { start: "14:30", end: "15:30", label: "Dog, eat, snack, decompress", kind: "personal" },
      { start: "15:30", end: "16:30", label: "Homework", kind: "homework" },
      { start: "16:30", end: "21:00", label: "Free time, family", kind: "free" },
    ];
  }

  return { iso: s, dow, phase: phase.key, phaseLabel: phase.label, blocks, events };
}

/** Lightweight day summary for the month grid. */
export function daySummary(s: string): { kinds: BlockKind[]; hasEvent: boolean; off: boolean } {
  const day = scheduleForDate(s);
  const kinds = new Set<BlockKind>();
  for (const b of day.blocks) if (["robotics", "psat", "project", "event"].includes(b.kind)) kinds.add(b.kind);
  for (const e of day.events) if (["event", "robotics", "psat", "project"].includes(e.kind)) kinds.add(e.kind);
  return { kinds: [...kinds], hasEvent: day.events.some((e) => e.kind === "event"), off: day.blocks.some((b) => b.kind === "off") };
}

/** The rules everything else follows. */
export const SCHEDULE_RULES = [
  "2:30–3:30 PM every school day is his: dog, food, snack, decompress.",
  "Homework always comes first. If it runs long, the project or study block shrinks — not sleep.",
  "No studying after robotics.",
  "Wednesday = one protected 1-hour project block (4:45–5:45 PM); the project rotates.",
  "PSAT is Friday, Saturday, Sunday — 60 minutes each. Never Mon–Thu.",
  "Sunday = church, family meal, laundry, getting ready for the week.",
  "Aim for 8–10 hours of sleep.",
];

export const TO_CONFIRM = [
  "Invention competition date (thought to be the week after SMSEF, ~Mar 22–26)",
  "Saturday robotics hours (robotics Saturdays begin in January)",
  "PSAT day in April, and PSAT 10 vs 8/9",
  "Whether robotics meets over Christmas break",
  "What time he actually gets home from school (2:30 PM assumed)",
];

// ---------- written plan (verbiage shown on the site + printout) -------------

export const TIMELINE: { when: string; what: string; means: string }[] = [
  { when: "Dec 1 – 18", what: "School weeks; robotics Tue/Thu 6–8 PM", means: "Weekdays: class work + invention & Science-and-Engineering focus blocks. Test-out study and essays on the weekends." },
  { when: "Dec 19 – Jan 3", what: "Christmas break — a big push", means: "Two focused blocks per work day (invention, S&E, test-out, PSAT), around the off days. PSAT diagnostic taken over break." },
  { when: "Mon, Jan 4", what: "Back to school; robotics season starts (Mon/Tue/Thu/Fri 5:30–9 PM + Saturday)", means: "Test-out prep, S&E experiments, weekly PSAT begins." },
  { when: "Jan 4 – Feb 4", what: "Anatomy study (research project)", means: "10 lessons, Mon/Thu 3:45–4:30: nervous tissue, spinal cord, vertebral column." },
  { when: "Sat, Feb 6", what: "Test-out exam", means: "After this, that time goes back to PSAT and projects." },
  { when: "Feb 10 – Mar 17", what: "Robotics continues", means: "S&E data, report, and board; invention build on Wednesdays." },
  { when: "Fri, Mar 19", what: "SMSEF, 9:00 AM – 3:00 PM", means: "Science & Engineering Fair day." },
  { when: "~Mar 22 – 26", what: "Invention competition (tentative)", means: "Invention gets every free project slot after SMSEF." },
  { when: "April", what: "PSAT (school picks the day)", means: "Final PSAT review." },
  { when: "Thu, Apr 29", what: "Robotics season ends", means: "Schedule lightens from Apr 30 — and the algebra test-out sprint begins." },
  { when: "Apr 30 – May 15", what: "Algebra test-out sprint", means: "Robotics is over, so weekday afternoons and weekends focus on algebra." },
  { when: "Sat, May 15", what: "Algebra test-out exam", means: "Studying started in March and ramped up after robotics ended." },
];

export const PSAT_SESSIONS: { day: string; focus: string; parts: string[] }[] = [
  { day: "Friday", focus: "Reading & Writing", parts: ["Vocabulary & reading warm-up (10)", "Reading comprehension (20)", "Grammar, punctuation, writing (20)", "Review wrong answers (10)"] },
  { day: "Saturday", focus: "Math", parts: ["Formulas & concepts (10)", "Algebra & advanced math (20)", "Data analysis & geometry (20)", "Review wrong answers (10)"] },
  { day: "Sunday", focus: "Mixed", parts: ["Reading & Writing questions (20)", "Math questions (20)", "Review missed questions (15)", "Note next week's focus (5)"] },
];

export const PSAT_MONTHLY: { month: string; goal: string }[] = [
  { month: "December", goal: "No weekly PSAT yet. One diagnostic practice test over break; list weak spots." },
  { month: "January", goal: "Build the basics: reading, grammar, algebra, charts & graphs." },
  { month: "February", goal: "Drill the weak spots with timed sets." },
  { month: "March", goal: "One full-length practice test early in the month; review every miss." },
  { month: "April", goal: "Final full practice test 1–2 weeks out; light review; sleep." },
];

export const PROJECT_MILESTONES: { project: string; deadline: string; dec: string; janFeb: string; marApr: string }[] = [
  { project: "Test-out exam", deadline: "Sat, Feb 6", dec: "Study on weekends, essays on weekends, big push over break", janFeb: "Wednesday & Sunday prep; done Feb 6", marApr: "—" },
  { project: "Science & Engineering (SMSEF)", deadline: "Fri, Mar 19", dec: "Question, hypothesis, experiment design", janFeb: "Experiments, data, analysis", marApr: "Board, report, practice talk, compete Mar 19" },
  { project: "Invention", deadline: "~week of Mar 22", dec: "Problem, concept, materials list, sketches (starts Dec 4)", janFeb: "Build & test (break + Feb Wednesdays)", marApr: "Finish & rehearse after SMSEF" },
  { project: "Anatomy study (research)", deadline: "Thu, Feb 4", dec: "—", janFeb: "10 lessons Mon/Thu Jan 4 – Feb 4; research notebook", marApr: "—" },
  { project: "Provisional patent", deadline: "~Mar 18 (before competition)", dec: "Purpose, features, sketches in the invention notebook", janFeb: "Prior-art search; written description; drawings", marApr: "Final review and file before competition" },
  { project: "PSAT", deadline: "April", dec: "Diagnostic test over break", janFeb: "Weekly practice", marApr: "Practice tests, April exam" },
  { project: "Algebra test-out", deadline: "Sat, May 15", dec: "—", janFeb: "—", marApr: "Start in March (Wednesdays + Saturdays); daily sprint after robotics ends Apr 29" },
];

export const WEEKEND_NOTES = [
  "Saturday is built around robotics (season only). PSAT Math 60 min before or after; one project session only if a deadline needs it; otherwise free.",
  "Sunday is family and reset: church & family meal, laundry, organize for the week, then test-out review (until Feb 6) or PSAT mixed practice.",
  "Before Christmas break, test-out study and essays live on the weekend; weekdays stay for class work plus invention and Science & Engineering.",
];

/** Big milestones, always shown on the Schedule page so they're visible from any view. */
export const KEY_DATES: SchedEvent[] = [
  { date: "2026-12-04", title: "Invention work begins", kind: "project", note: "Concept → materials → sketches in December" },
  { date: "2026-12-19", title: "Christmas break — big push", kind: "project", note: "Two focused blocks per work day" },
  { date: "2027-01-02", title: "PSAT diagnostic practice test", kind: "psat" },
  { date: "2027-01-04", title: "Robotics season starts", kind: "robotics", note: "+ Saturdays begin" },
  { date: "2027-01-04", title: "Anatomy study starts", kind: "project", note: "10 lessons, Mon/Thu 3:45–4:30 through Feb 4" },
  { date: "2027-02-06", title: "Test-out exam", kind: "event" },
  { date: "2027-03-18", title: "Provisional patent application ready", kind: "project", note: "Target: file before showing the invention at competition" },
  { date: "2027-03-19", title: "SMSEF — Science & Engineering Fair", time: "9 AM – 3 PM", kind: "event" },
  { date: "2027-03-22", title: "Invention Competition", kind: "event", note: "Tentative (~Mar 22–26)" },
  { date: "2027-04-01", title: "PSAT 10 / 8–9 exam", kind: "psat", note: "April — school picks the exact day" },
  { date: "2027-04-29", title: "Robotics season ends", kind: "robotics" },
  { date: "2027-05-15", title: "Algebra test-out exam", kind: "event", note: "Study starts in March" },
];
