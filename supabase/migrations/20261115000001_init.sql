-- QALBI schema (SPEC: Data model). RLS is on for every table; the app is never the only gate.

create type public.role as enum ('participant', 'teacher', 'admin');
create type public.level as enum ('basic', 'intermediate', 'advanced', 'graduated');
create type public.decision as enum ('proficient', 'further_practice', 'individual_guidance');

-- ─── People ────────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  role public.role not null default 'participant',
  level public.level not null default 'basic',
  login_code text unique,              -- participants only: p<code>@qalbi.local
  consent_at date,                     -- A1: programme consent, recorded by admin
  consent_witness text,
  recording_consent_at timestamptz,    -- P6: participant agreed on the consent screen
  created_at timestamptz not null default now()
);

-- security definer so policies can read profiles without recursing into their own RLS
create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('teacher', 'admin'));
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Every auth user gets a profile. Role is never read from metadata, so it always starts as participant;
-- staff are promoted with SQL (see README).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, login_code, consent_at, consent_witness)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'login_code',
    (new.raw_user_meta_data ->> 'consent_at')::date,
    new.raw_user_meta_data ->> 'consent_witness'
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Participants may only change their own recording consent; level/name are staff-only, role is admin-only.
create function public.guard_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if; -- service key or SQL editor
  if (new.id, new.login_code, new.created_at) is distinct from (old.id, old.login_code, old.created_at) then
    raise exception 'read-only profile field';
  end if;
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'only admins change roles';
  end if;
  if (new.name, new.level, new.consent_at, new.consent_witness)
     is distinct from (old.name, old.level, old.consent_at, old.consent_witness)
     and not public.is_staff() then
    raise exception 'only staff change this field';
  end if;
  return new;
end $$;

create trigger guard_profile before update on public.profiles
  for each row execute function public.guard_profile();

alter table public.profiles enable row level security;
create policy "read own or staff" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_staff());
create policy "update own or staff" on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_staff());
create policy "admin delete" on public.profiles for delete to authenticated
  using (public.is_admin());

-- ─── Content (A2, T10): hidden from participants until a teacher approves ────

create table public.topics (
  id smallint primary key,
  level public.level not null check (level <> 'graduated'),
  position smallint not null,
  title_ms text not null,
  title_en text not null,
  notes_ms text not null default '',
  notes_en text not null default '',
  surah_range text not null,
  approved_by uuid references public.profiles (id) on delete set null,
  approved_at timestamptz
);

create table public.model_audio (
  id bigint generated always as identity primary key,
  topic_id smallint not null references public.topics (id) on delete cascade,
  reciter text not null default 'Mishary Alafasy',
  surah text not null,
  url text not null check (url like 'https://%'),
  approved_by uuid references public.profiles (id) on delete set null,
  approved_at timestamptz
);

create table public.exercises (
  id bigint generated always as identity primary key,
  topic_id smallint not null references public.topics (id) on delete cascade,
  body_ms text not null,
  body_en text not null,
  approved_by uuid references public.profiles (id) on delete set null,
  approved_at timestamptz
);

-- Editing approved content clears the approval (Task 7).
create function public.reset_approval() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (to_jsonb(new) - 'approved_by' - 'approved_at') is distinct from (to_jsonb(old) - 'approved_by' - 'approved_at') then
    new.approved_by := null;
    new.approved_at := null;
  end if;
  return new;
end $$;

create trigger reset_approval before update on public.topics for each row execute function public.reset_approval();
create trigger reset_approval before update on public.model_audio for each row execute function public.reset_approval();
create trigger reset_approval before update on public.exercises for each row execute function public.reset_approval();

alter table public.topics enable row level security;
alter table public.model_audio enable row level security;
alter table public.exercises enable row level security;

create policy "approved or staff" on public.topics for select to authenticated
  using (approved_by is not null or public.is_staff());
create policy "staff update" on public.topics for update to authenticated
  using (public.is_staff());

create policy "approved or staff" on public.model_audio for select to authenticated
  using (approved_by is not null or public.is_staff());
create policy "staff write" on public.model_audio for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy "approved or staff" on public.exercises for select to authenticated
  using (approved_by is not null or public.is_staff());
create policy "staff write" on public.exercises for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ─── Participant activity ───────────────────────────────────────────────────

create table public.practice_log (
  id bigint generated always as identity primary key,
  participant_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  date date not null default current_date,
  topic_id smallint references public.topics (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  topic_id smallint not null references public.topics (id),
  audio_path text,                     -- null once the audio is deleted (A4); the row stays
  status text not null default 'submitted' check (status in ('submitted', 'reviewed')),
  created_at timestamptz not null default now()
);

create table public.feedback_forms (
  participant_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  answers jsonb not null,
  submitted_at timestamptz not null default now()
);

alter table public.practice_log enable row level security;
alter table public.submissions enable row level security;
alter table public.feedback_forms enable row level security;

create policy "own or staff read" on public.practice_log for select to authenticated
  using (participant_id = auth.uid() or public.is_staff());
create policy "own insert" on public.practice_log for insert to authenticated
  with check (participant_id = auth.uid());
create policy "own delete" on public.practice_log for delete to authenticated
  using (participant_id = auth.uid());

create policy "own or staff read" on public.submissions for select to authenticated
  using (participant_id = auth.uid() or public.is_staff());
create policy "own insert" on public.submissions for insert to authenticated
  with check (
    participant_id = auth.uid() and status = 'submitted'
    and audio_path like auth.uid()::text || '/%'
    and exists (select 1 from public.profiles where id = auth.uid() and recording_consent_at is not null)
  );
create policy "staff update" on public.submissions for update to authenticated
  using (public.is_staff());
create policy "admin delete" on public.submissions for delete to authenticated
  using (public.is_admin());

create policy "own or staff read" on public.feedback_forms for select to authenticated
  using (participant_id = auth.uid() or public.is_staff());
create policy "own insert" on public.feedback_forms for insert to authenticated
  with check (participant_id = auth.uid());

-- ─── Assessment (A5, T2–T5) ─────────────────────────────────────────────────

create table public.rubric_criteria (
  id bigint generated always as identity primary key,
  position smallint not null default 0,
  name_ms text not null,
  name_en text not null,
  max_score smallint not null default 3 check (max_score > 0),
  active boolean not null default true
);

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.profiles (id) on delete cascade,
  topic_id smallint references public.topics (id),
  checkpoint public.level,             -- set when this decision is the checkpoint for that level
  submission_id uuid references public.submissions (id) on delete set null,
  source text not null check (source in ('submission', 'live', 'paper', 'baseline')),
  rubric jsonb not null default '[]',  -- snapshot of criteria + scores, so rubric edits never change it
  needed_help boolean not null default false,
  decision public.decision,
  feedback text,
  teacher_id uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.rubric_criteria enable row level security;
alter table public.assessments enable row level security;

create policy "everyone reads" on public.rubric_criteria for select to authenticated using (true);
create policy "admin write" on public.rubric_criteria for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "own or staff read" on public.assessments for select to authenticated
  using (participant_id = auth.uid() or public.is_staff());
create policy "staff insert" on public.assessments for insert to authenticated
  with check (public.is_staff());
create policy "staff update" on public.assessments for update to authenticated
  using (public.is_staff());
create policy "admin delete" on public.assessments for delete to authenticated
  using (public.is_admin());

-- ─── Sessions and teacher records (T6–T9) ───────────────────────────────────

create table public.attendance (
  participant_id uuid not null references public.profiles (id) on delete cascade,
  session text not null check (session in ('day1', 'online1', 'online2', 'online3', 'online4', 'day2')),
  present boolean not null,
  primary key (participant_id, session)
);

create table public.independent_use (
  participant_id uuid not null references public.profiles (id) on delete cascade,
  sbl smallint not null check (sbl between 1 and 3),
  independent boolean not null,
  teacher_id uuid default auth.uid() references public.profiles (id) on delete set null,
  primary key (participant_id, sbl)
);

create table public.followups (
  participant_id uuid primary key references public.profiles (id) on delete cascade,
  improvement_areas text not null default '',
  follow_up_date date,
  teacher_id uuid default auth.uid() references public.profiles (id) on delete set null
);

create table public.logbook (
  id bigint generated always as identity primary key,
  session text not null,
  topic_id smallint references public.topics (id),
  teacher_id uuid default auth.uid() references public.profiles (id) on delete set null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

alter table public.attendance enable row level security;
alter table public.independent_use enable row level security;
alter table public.followups enable row level security;
alter table public.logbook enable row level security;

create policy "own or staff read" on public.attendance for select to authenticated
  using (participant_id = auth.uid() or public.is_staff());
create policy "staff write" on public.attendance for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy "own or staff read" on public.independent_use for select to authenticated
  using (participant_id = auth.uid() or public.is_staff());
create policy "staff write" on public.independent_use for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy "own or staff read" on public.followups for select to authenticated
  using (participant_id = auth.uid() or public.is_staff());
create policy "staff write" on public.followups for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy "staff all" on public.logbook for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ─── Recordings bucket: private, one folder per participant, signed URLs only ─

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recordings', 'recordings', false, 15728640, array['audio/*']);

create policy "participant uploads to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'recordings' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own or staff read" on storage.objects for select to authenticated
  using (bucket_id = 'recordings' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));
create policy "admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'recordings' and public.is_admin());
