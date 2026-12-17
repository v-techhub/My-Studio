-- Add optional start_date and phase columns to tasks for Timeline (Gantt) scheduling.
-- Both columns are nullable so existing tasks remain valid without backfill.

alter table public.tasks
  add column if not exists start_date date,
  add column if not exists phase text;

alter table public.tasks
  drop constraint if exists tasks_date_range_check;

alter table public.tasks
  add constraint tasks_date_range_check
  check (start_date is null or due_date is null or start_date <= due_date);

alter table public.tasks
  drop constraint if exists tasks_phase_nonempty_check;

alter table public.tasks
  add constraint tasks_phase_nonempty_check
  check (phase is null or char_length(trim(phase)) > 0);

create index if not exists tasks_project_phase_idx
  on public.tasks (project_id, phase);
