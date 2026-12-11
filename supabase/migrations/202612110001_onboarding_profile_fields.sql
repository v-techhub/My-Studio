-- Add onboarding completion tracking, workflow context, and persisted accent preference
alter table public.profiles
  add column if not exists discipline text,
  add column if not exists client_volume text,
  add column if not exists replaced_tools text[] not null default '{}',
  add column if not exists accent_color text not null default 'blue',
  add column if not exists onboarding_completed_at timestamptz;
