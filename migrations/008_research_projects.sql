-- 008: Add John's research project to Passion Projects.
-- Two projects with checklist milestones: the provisional patent application
-- and the anatomy study (10 lessons, Mon/Thu Jan 4 – Feb 4, 2027).
-- Safe to run more than once: it skips a project that already exists by name.

do $$
declare
  sid uuid;
  pid uuid;
  n   int;
begin
  -- Find the student: the only student account, or the one named John.
  select count(*) into n from students;
  if n = 1 then
    select id into sid from students;
  else
    select s.id into sid
    from students s join profiles p on p.id = s.id
    where p.full_name ilike 'John%'
    order by p.created_at
    limit 1;
  end if;
  if sid is null then
    raise exception 'Could not find John''s student record. Replace the lookup with his id.';
  end if;

  -- Project 1: provisional patent application
  if not exists (select 1 from projects where student_id = sid and name = 'Provisional patent application') then
    insert into projects (student_id, name, stage, description, impact)
    values (sid, 'Provisional patent application', 'Planning',
      'Document the invention well enough to file a provisional patent application. Target: ready before the invention competition (~Mar 18, 2027). Work happens in the Wednesday invention blocks.',
      'Holds a filing date for 12 months and lets the invention be described as "patent pending".')
    returning id into pid;

    insert into project_milestones (project_id, body, position) values
      (pid, 'Identify the invention''s purpose, the problem it solves, and how it should work', 0),
      (pid, 'Document features, components, and how it works', 1),
      (pid, 'Create sketches, diagrams, and supporting illustrations', 2),
      (pid, 'Research existing inventions and prior art', 3),
      (pid, 'Write the invention description and supporting documents', 4),
      (pid, 'Final review and file the provisional application', 5);
  end if;

  -- Project 2: anatomy study
  if not exists (select 1 from projects where student_id = sid and name = 'Anatomy study: nervous tissue, spinal cord & vertebral column') then
    insert into projects (student_id, name, stage, description, impact)
    values (sid, 'Anatomy study: nervous tissue, spinal cord & vertebral column', 'Planning',
      'Ten 45-minute lessons, Mon/Thu 3:45–4:30 PM, Jan 4 – Feb 4, 2027. Each lesson adds one entry to the Anatomy Research Notebook: a labeled drawing, vocabulary, a short explanation, and five review questions. Resources: OpenStax Anatomy & Physiology 2e, Kenhub, Innerbody.',
      'Builds the biomedical science foundation behind the research and the invention.')
    returning id into pid;

    insert into project_milestones (project_id, body, position) values
      (pid, 'Lesson 1 (Jan 4): Introduction to nervous tissue', 0),
      (pid, 'Lesson 2 (Jan 7): Neurons — structure and function', 1),
      (pid, 'Lesson 3 (Jan 11): Neuroglia and myelin', 2),
      (pid, 'Lesson 4 (Jan 14): Gray matter vs. white matter', 3),
      (pid, 'Lesson 5 (Jan 18): Nervous tissue review + 15-question check', 4),
      (pid, 'Lesson 6 (Jan 21): Spinal cord anatomy', 5),
      (pid, 'Lesson 7 (Jan 25): Spinal nerves and neural pathways', 6),
      (pid, 'Lesson 8 (Jan 28): Vertebral column anatomy', 7),
      (pid, 'Lesson 9 (Feb 1): Intervertebral discs and spinal protection', 8),
      (pid, 'Lesson 10 (Feb 4): Integrated review + 20-question assessment', 9);
  end if;
end $$;
