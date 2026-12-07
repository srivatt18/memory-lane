create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  age_range text not null default 'Prefer not to say',
  cognitive_wellness_rating smallint not null default 5
    check (cognitive_wellness_rating between 1 and 10),
  stress_rating smallint not null default 5
    check (stress_rating between 1 and 10),
  responsibility_rating smallint not null default 5
    check (responsibility_rating between 1 and 10),
  audio_genres text[] not null default array[]::text[],
  brain_games text[] not null default array[]::text[],
  notifications_enabled boolean not null default false,
  reminder_hour text not null default '08',
  reminder_minute text not null default '00',
  reminder_period text not null default 'AM'
    check (reminder_period in ('AM', 'PM')),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists full_name text not null default '',
  add column if not exists age_range text not null default 'Prefer not to say',
  add column if not exists cognitive_wellness_rating smallint not null default 5,
  add column if not exists stress_rating smallint not null default 5,
  add column if not exists responsibility_rating smallint not null default 5,
  add column if not exists audio_genres text[] not null default array[]::text[],
  add column if not exists brain_games text[] not null default array[]::text[],
  add column if not exists notifications_enabled boolean not null default false,
  add column if not exists reminder_hour text not null default '08',
  add column if not exists reminder_minute text not null default '00',
  add column if not exists reminder_period text not null default 'AM',
  add column if not exists onboarding_completed boolean not null default false,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

update public.profiles
set
  age_range = coalesce(nullif(age_range, ''), 'Prefer not to say'),
  cognitive_wellness_rating = case
    when cognitive_wellness_rating between 1 and 10 then cognitive_wellness_rating
    else 5
  end,
  stress_rating = case
    when stress_rating between 1 and 10 then stress_rating
    else 5
  end,
  responsibility_rating = case
    when responsibility_rating between 1 and 10 then responsibility_rating
    else 5
  end,
  audio_genres = coalesce(audio_genres, array[]::text[]),
  brain_games = coalesce(brain_games, array[]::text[]),
  notifications_enabled = coalesce(notifications_enabled, false),
  reminder_hour = coalesce(nullif(reminder_hour, ''), '08'),
  reminder_minute = coalesce(nullif(reminder_minute, ''), '00'),
  reminder_period = coalesce(nullif(reminder_period, ''), 'AM');
