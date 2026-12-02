-- =============================================================================
-- 007 — Engagement: checkable items, streaks, points, badges
-- Paste into the Supabase SQL editor and RUN. Idempotent.
--
-- One row per thing the student checks off (a schedule block, a task, a study
-- session). Streak, points, weekly goals and badges are derived from these.
-- =============================================================================

create table if not exists day_completions (
  student_id  uuid not null references students(id) on delete cascade,
  item_key    text not null,              -- e.g. "2026-12-04#invention-problem-concept"
  kind        text not null default 'block',
  label       text default '',
  points      int not null default 10,
  done_on     date not null,
  created_at  timestamptz not null default now(),
  primary key (student_id, item_key)
);
create index if not exists day_completions_student_idx on day_completions (student_id, done_on);

grant select, insert, update, delete on day_completions to anon, authenticated;

alter table day_completions enable row level security;

drop policy if exists dc_select on day_completions;
drop policy if exists dc_write  on day_completions;
create policy dc_select on day_completions for select using (can_view_student(student_id));
create policy dc_write  on day_completions for all using (student_id = auth.uid()) with check (student_id = auth.uid());
