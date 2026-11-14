-- The 9 topics of Bustan al-'Ilmi Module 8 (proposal §5.1). Notes are placeholders until the
-- content track (C1) fills them in; nothing shows to participants until a teacher approves it.
insert into public.topics (id, level, position, title_ms, title_en, surah_range) values
  (1, 'basic', 1, 'Pengenalan Tajwid / Hukum Nun (Izhar, Idgham)', 'Introduction to Tajwid / Rules of Nun (Izhar, Idgham)', 'Surah al-Nas – Surah al-Dhuha'),
  (2, 'basic', 2, 'Hukum Nun (Ikhfa'', Iqlab), Mim, Lam & Ra''', 'Rules of Nun (Ikhfa'', Iqlab), Mim, Lam & Ra''', 'Surah al-Nas – Surah al-Dhuha'),
  (3, 'basic', 3, 'Hukum Lam dan Ra''', 'Rules of Lam and Ra''', 'Surah al-Nas – Surah al-Dhuha'),
  (4, 'intermediate', 1, 'Hukum Mad (Bahagian 1)', 'Rules of Mad (Part 1)', 'Surah al-A''la – Surah al-Insyiqaq'),
  (5, 'intermediate', 2, 'Hukum Mad (Bahagian 2)', 'Rules of Mad (Part 2)', 'Surah al-A''la – Surah al-Insyiqaq'),
  (6, 'intermediate', 3, 'Waqaf dan Ibtida''', 'Waqaf and Ibtida''', 'Surah al-Infitar & Surah al-Mutaffifin'),
  (7, 'advanced', 1, 'Makhraj al-Huruf', 'Makhraj al-Huruf', 'Surah al-Takwir – Surah ''Abasa'),
  (8, 'advanced', 2, 'Sifat al-Huruf', 'Sifat al-Huruf', 'Surah al-Nazi''at'),
  (9, 'advanced', 3, 'Bacaan Tebal dan Nipis', 'Thick and thin recitation', 'Surah al-Naba''');

update public.topics set
  notes_ms = 'Nota akan ditambah oleh guru.',
  notes_en = 'Notes will be added by the teachers.';

-- Draft rubric (SPEC Decision 7) for the teachers to replace in the admin pages.
insert into public.rubric_criteria (position, name_ms, name_en, max_score) values
  (1, 'Makhraj', 'Makhraj', 3),
  (2, 'Hukum tajwid topik', 'Tajweed rule of the topic', 3),
  (3, 'Kelancaran', 'Fluency', 3),
  (4, 'Waqaf / Ibtida''', 'Waqaf / Ibtida''', 3);
