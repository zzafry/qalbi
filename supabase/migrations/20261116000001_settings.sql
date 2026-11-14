-- Editable programme settings (Task 10: the daily target is data, not code).
create table public.settings (
  key text primary key,
  value text not null
);

alter table public.settings enable row level security;
create policy "everyone reads" on public.settings for select to authenticated using (true);
create policy "admin write" on public.settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.settings (key, value) values
  ('daily_target_ms', 'Baca surah topik anda 3 kali sehari, perlahan-lahan, sambil mendengar bacaan contoh.'),
  ('daily_target_en', 'Recite your topic''s surah 3 times a day, slowly, while listening to the model recitation.');

-- T5/T6: which programme session a live, paper or baseline assessment came from.
alter table public.assessments add column session text
  check (session in ('day1', 'online1', 'online2', 'online3', 'online4', 'day2'));
