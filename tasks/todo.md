# QALBI Task List

See `plan.md` for the order, dependencies and risks. Every task also passes these checks:

```
npm run lint
npm test
npm run build
```

---

## Phase 0: Foundation

## Task 1: Scaffold, lint, test and deploy
**Description:** Create a Next.js (App Router) + TypeScript app with `create-next-app` (ESLint, no Tailwind, no `src/` folder) and add Vitest. Add `lib/strings.ts` (ms/en), `app/manifest.ts`, a QALBI icon and base CSS for large text and high contrast. Import the GitHub repo into Vercel so every push deploys.
**Acceptance criteria:**
- [x] `npm run dev`, `build`, `test` and `lint` all work
- [ ] The Vercel URL serves a "QALBI" placeholder page with the manifest and icon, and pull requests get preview links
- [x] A test fails if any `strings.ts` key is missing in `ms` or `en`
**Verification:** Open the Vercel URL on a phone. "Add to Home screen" should show the QALBI icon.
**Dependencies:** None
**Files:** `package.json`, `next.config.ts`, `vitest.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `app/manifest.ts`, `app/icon.png`, `app/apple-icon.png`, `lib/strings.ts`, `tests/strings.test.ts`
**Scope:** M

## Task 2: Supabase base schema, roles, RLS and staff login
**Description:** Set up the Supabase project, add a `profiles` table with a role (participant, teacher or admin) and RLS, and the browser and server Supabase clients (`@supabase/ssr`, session in cookies). Teachers and admins log in with email and password. Each role's section checks the role in its `layout.tsx`.
> Env vars (`.env.local` and Vercel, listed in `.env.example`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, the server-only `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL` and `CRON_SECRET`.
**Acceptance criteria:**
- [x] A migration creates `profiles` with RLS: users can read their own row, and staff can read everyone's
- [x] Teachers and admins land on their own dashboard; logged-out users go to the login page
- [ ] An RLS test proves a participant can't read another participant's profile
**Verification:** `npx supabase db push`, then the RLS test script, then log in as a seeded teacher.
**Dependencies:** 1
**Files:** `supabase/migrations/001_profiles.sql`, `lib/supabase/client.ts`, `lib/supabase/server.ts`, `app/login/page.tsx`, `app/teacher/layout.tsx`, `app/admin/layout.tsx`, `tests/rls.test.ts`
**Scope:** M

## Task 3: Recorder spike on real Android and iPhone ⚠ highest risk
**Description:** Build the `Recorder` component: a big mic button using MediaRecorder at about 32 kbps with a 3-minute cap, play back or re-record, and upload to a private `recordings` bucket. If MediaRecorder isn't available, fall back to `<input type="file" accept="audio/*" capture>`. Put it on a temporary test page.
**Acceptance criteria:**
- [ ] Recording, play back and upload work on Android Chrome and iPhone Safari
- [ ] The fallback file input opens the phone's voice recorder, and its upload works
- [ ] The bucket is private: the public URL returns an error, and a signed URL plays the file
**Verification:** Manual test on at least 2 real devices. Write down each device model and result in `tasks/device-log.md`.
**Dependencies:** 2
**Files:** `components/Recorder.tsx`, `app/recorder-test/page.tsx`, `supabase/migrations/002_storage.sql`, `tasks/device-log.md`
**Scope:** M

## Task 4: Register participant and QR card login
**Description:**
- **Admin side (A1, minimal):** record name and consent, which creates an auth user with the internal email and a random password.
- **Card:** a printable card with the participant's name and QR code (`/k#<id>.<password>`).
- **Login:** the `/k` route signs in and keeps the session.
- **Reprint:** rotates the password.
**Acceptance criteria:**
- [ ] Scanning a printed card on a phone lands on the participant home with no typing
- [ ] Closing the browser and reopening keeps the participant logged in
- [ ] After a reprint, the old card shows a friendly "Kad ini tidak sah lagi / This card is no longer valid" message
**Verification:** Print a card, scan it with 2 phones, reprint it, and check the old card fails. Add a unit test for parsing the `/k` hash.
**Dependencies:** 2
**Files:** `app/admin/participants/page.tsx`, `app/k/page.tsx`, `components/LoginCard.tsx`, `app/admin/participants/actions.ts`, `tests/keyLogin.test.ts`
**Scope:** M
> Note: creating auth users needs the service key, so it runs in a Server Action (`import 'server-only'`) on Vercel and never in the browser. The `/k` page is a client component because the secret after `#` only exists in the browser.

## Checkpoint A (target 22 Nov)
- [x] All tests pass and the build is clean
- [ ] On a real phone: scan the card, record, and the file uploads to private storage
- [ ] Review with the team before continuing

---

## Phase 1: Participant core and Day 1

## Task 5: Topics schema and Learn page with level lock
**Description:** Add a `topics` table for the 9 topics (BM/EN titles and notes, surah range, `approved_by`), seeded with titles from §5.1 and placeholder notes. The Learn page lists topics up to the participant's level. Higher levels show as locked.
**Acceptance criteria:**
- [x] A Basic participant sees 3 open topics and 6 locked ones
- [x] Only approved notes are visible to participants (enforced by RLS)
**Verification:** RLS test, then a manual check as a Basic participant.
**Dependencies:** 4
**Files:** `supabase/migrations/003_topics.sql`, `supabase/seed.sql`, `app/(participant)/learn/page.tsx`, `tests/rls.test.ts`
**Scope:** M

## Task 6: Listen: model audio library
**Description:** Add a `model_audio` table (topic, reciter, surah, url, `approved_by`). The Listen page groups audio by topic, with a large play/replay control.
**Acceptance criteria:**
- [ ] Each approved surah in the participant's open topics can be played and replayed
- [x] Audio that isn't approved is hidden from participants
**Verification:** Manual playback on a phone.
**Dependencies:** 5
**Files:** `supabase/migrations/004_audio.sql`, `app/(participant)/listen/page.tsx`
**Scope:** S

## Task 7: Content editor and teacher approval (A2, T10)
**Description:** Admins edit topic notes and audio links. A teacher presses "Approve", which records their name and the date. Editing an approved item clears the approval.
**Acceptance criteria:**
- [x] An admin can edit notes and audio links in BM and EN
- [x] A teacher can approve, and the approver and date are shown
- [x] Editing resets the item to unapproved
**Verification:** Edit, then approve, then check the participant view updates.
**Dependencies:** 5, 6
**Files:** `app/admin/content/page.tsx`, `app/teacher/approve/page.tsx`, `supabase/migrations/005_approval.sql`
**Scope:** M

## Task 8: Submit flow: consent, tutorial, record, submit (P6)
**Description:**
- **First time:** a consent screen (who can hear the recording, why, when it's deleted) with an "I agree" button that stores `consent_at`, then a tutorial with step-by-step pictures.
- **Then:** pick topic → Recorder → submit. This adds a row to the `submissions` table with status `submitted`.
**Acceptance criteria:**
- [x] Recording is blocked until consent is given
- [x] After submitting, the participant sees "Dihantar / Sent" and the row appears for teachers
- [ ] A participant can't read other participants' submissions (RLS test)
**Verification:** RLS test, then manual submission on a phone.
**Dependencies:** 3, 5
**Files:** `supabase/migrations/006_submissions.sql`, `app/(participant)/submit/page.tsx`, `app/(participant)/consent/page.tsx`, `tests/rls.test.ts`
**Scope:** M

## Task 9: Home, BM/EN switch, print styles, install guide (P2, P9, P10)
**Description:** A home screen with 5 big buttons, and a header with a BM/EN switch (remembered per participant) and a Print button. Add print CSS. Show a one-time "Add to Home screen" guide for Android and iOS.
**Acceptance criteria:**
- [ ] Every participant page works at 360px width, with text of 20px or more and tap targets of 48px or more
- [x] Switching language changes all participant text
- [ ] Printing the Learn and Passport pages gives clean A4 pages with no buttons
**Verification:** Manual checks in the browser's phone view and print preview, plus a Lighthouse accessibility score of 90 or more.
**Dependencies:** 4
**Files:** `app/(participant)/home/page.tsx`, `components/Header.tsx`, `components/InstallGuide.tsx`, `app/globals.css`
**Scope:** M

## Task 10: Today's target and practice checklist (P5)
**Description:** The daily target is an editable admin setting. Participants tick "Saya sudah berlatih / I practised" for each session. Teachers can see the ticks.
**Acceptance criteria:**
- [x] An admin can change the target text, and participants see the change
- [ ] A tick is saved to `practice_log`, with at most one per day per topic
  > Not built as written: each tap logs one session for the day, with no topic and no daily limit.
**Verification:** Manual check, plus a unit test for the one-per-day rule.
**Dependencies:** 8
**Files:** `supabase/migrations/007_practice.sql`, `app/(participant)/today/page.tsx`, `app/admin/settings/page.tsx`
**Scope:** S

## Task 11: Day 1 attendance and baseline (T6)
**Description:** A teacher screen listing participants, with an attendance toggle per session and a baseline entry for each person. The baseline is a short note plus an optional recording made with the Recorder.
**Acceptance criteria:**
- [x] A teacher can mark attendance for `day1` through `day2`
- [x] A baseline is saved as an assessment with source `baseline`
- [ ] It works on a tablet without Wi-Fi problems (tested on a mobile hotspot)
**Verification:** Manual check on a tablet.
**Dependencies:** 4, 3
**Files:** `supabase/migrations/008_attendance.sql`, `app/teacher/day1/page.tsx`
**Scope:** M

## Checkpoint B (target 7 Dec, then the elderly-user trial on 9–10 Dec)
- [x] All tests pass and the build is clean
- [ ] The whole Day 1 flow works on real phones: card login → learn → listen → consent → submit
- [ ] Trial with 2–3 elderly users; fix the top issues found
- [ ] Content C1 and C2 are approved for the Basic level

---

## Phase 2: Assessment (before Online 1 on 18 Dec)

## Task 12: progression.ts and unit tests
**Description:** Pure functions:
- `levelAfterCheckpoint`
- `checkpointRequirements(level, submissions, hearings)`, which returns whether the recording and live-hearing requirements are each met
- `RECORDING_RULE: 'per_topic' | 'per_level'`
**Acceptance criteria:**
- [x] Only `proficient` advances the level, and `graduated` is the end state
- [x] Both recording-rule modes are covered by tests (the default is `per_level` until essential question 3 is answered)
**Verification:** `npm test -- progression`
**Dependencies:** 1
**Files:** `lib/progression.ts`, `tests/progression.test.ts`
**Scope:** S

## Task 13: Rubric criteria, editor and draft seed (A5)
**Description:** Add a `rubric_criteria` table seeded with the draft rubric (Makhraj, the topic's tajweed rule, Fluency, Waqaf/Ibtida', each scored 1–3), plus an admin editor. Each assessment stores a snapshot of the criteria it was scored against.
**Acceptance criteria:**
- [x] An admin can add, edit or deactivate criteria
- [x] Editing criteria doesn't change assessments already saved
**Verification:** Manual check, plus an SQL check on an old assessment.
**Dependencies:** 2
**Files:** `supabase/migrations/009_rubric.sql`, `app/admin/rubric/page.tsx`
**Scope:** S

## Task 14: Teacher queue, review and decision (T1–T3)
**Description:**
- **Dashboard:** the number of pending submissions.
- **Queue:** filter by level and topic.
- **Review:** play the audio (signed URL), score the rubric, tick "needed extra guidance?", choose a decision and write feedback. This saves an assessment.
- **Proficient** at a checkpoint updates the participant's level through `progression.ts`.
**Acceptance criteria:**
- [x] After review, the submission status is `reviewed` and the assessment is saved
- [x] A Proficient decision on a completed checkpoint unlocks the next level's topics for that participant
- [x] Further practice or Individual guidance leaves the level unchanged and allows resubmission
**Verification:** Manual run from submission to unlock, plus an RLS test that participants can't insert assessments.
**Dependencies:** 8, 12, 13
**Files:** `supabase/migrations/010_assessments.sql`, `app/teacher/dashboard/page.tsx`, `app/teacher/queue/page.tsx`, `app/teacher/review/page.tsx`, `tests/rls.test.ts`
**Scope:** M

## Task 15: Live hearing log (incl. paper results) and checkpoint checklist (T4, T5)
**Description:** Teachers record live hearings for Online 1, Online 3 and Day 2, including results entered later from paper assessments (source `live` or `paper`). Each participant shows a checklist of whether the recording and the live hearing are done for their current checkpoint.
**Acceptance criteria:**
- [x] A live or paper hearing can be entered with the rubric and a decision
- [x] The checklist reflects `checkpointRequirements` correctly
**Verification:** Manual check, plus the unit tests from Task 12.
**Dependencies:** 14
**Files:** `app/teacher/live-log/page.tsx`, `components/CheckpointChecklist.tsx`
**Scope:** S

## Task 16: Learning Passport (P8)
**Description:** The participant sees their level, the status of each topic, assessment outcomes, teacher feedback and improvement areas. It prints cleanly.
**Acceptance criteria:**
- [x] It shows the decision and comments for each topic and checkpoint
  > Rubric numbers are never shown to participants; the setting to show them is not built yet.
- [ ] It doesn't show rubric numbers to participants unless the teachers decide otherwise (one setting)
**Verification:** Manual check, plus print preview.
**Dependencies:** 14
**Files:** `app/(participant)/passport/page.tsx`
**Scope:** S

## Task 17: Extra exercises after Further practice (P7)
**Description:** Add an `exercises` table edited in the content editor and approved like other content. A topic's exercises become visible to a participant once it is marked `further_practice` for them.
**Acceptance criteria:**
- [x] Exercises are hidden until the topic is marked Further practice, then visible
- [x] Only approved exercises are shown
**Verification:** Manual check.
**Dependencies:** 7, 14
**Files:** `supabase/migrations/011_exercises.sql`, `app/(participant)/exercises/page.tsx`, `app/admin/content/page.tsx`
**Scope:** S

## Task 18: Independent-use checklist and Log Book (T8, T9)
**Description:**
- **Independent-use checklist:** for each SBL session (1–3), a teacher ticks whether each participant used QALBI on their own.
- **Log Book:** topics taught in each session, with notes.
**Acceptance criteria:**
- [x] The independent-use ticks are saved for each participant per SBL
- [x] Log Book entries are listed by session
**Verification:** Manual check.
**Dependencies:** 4, 5
**Files:** `supabase/migrations/012_logbook.sql`, `app/teacher/independent/page.tsx`, `app/teacher/logbook/page.tsx`
**Scope:** M

## Checkpoint C (target 17 Dec)
- [x] All tests pass and the build is clean
- [ ] Recording → review → Proficient → next level unlocked
- [ ] The same result through a live hearing and through paper entry
- [ ] Teachers practise on the queue before Online 1

---

## Phase 3: Day 2, reports and privacy

## Task 19: Day 2 follow-up and feedback form (T7, P8)
**Description:**
- **Teacher:** records improvement areas and the follow-up date (`followups` table).
- **Participant:** once the final assessment is done, a feedback form appears in their Passport.
**Acceptance criteria:**
- [x] The feedback form appears only after the final assessment, and can be submitted once
- [x] Improvement areas appear in the participant's Passport
**Verification:** Manual check.
**Dependencies:** 16
**Files:** `supabase/migrations/013_followup_feedback.sql`, `app/teacher/day2/page.tsx`, `app/(participant)/feedback-form/page.tsx`
**Scope:** M

## Task 20: Reports, CSV and print (A3)
**Description:** Reports for:
- attendance
- baseline completion
- % passing each checkpoint without extra guidance (target ≥ 70%)
- independent-use %
- feedback offered and completed
- the graduation list

Each report has CSV export and A4 print. The KPI calculations are pure functions.
**Acceptance criteria:**
- [x] The numbers match a seeded fixture with known answers (unit test)
- [ ] The graduation list CSV opens correctly in Excel
**Verification:** `npm test -- reports`, plus a manual export.
**Dependencies:** 11, 14, 18, 19
**Files:** `lib/reports.ts`, `tests/reports.test.ts`, `app/admin/reports/page.tsx`
**Scope:** M

## Task 21: Privacy deletes and keep-alive (A4)
**Description:** An admin can delete one participant's recordings. A bulk delete removes all recordings after the retention date (1 Mar 2027) and asks for confirmation, with the count shown. A Vercel Cron Job calls `/api/cron/keepalive` daily, which runs one small query so the free Supabase project doesn't pause. The route checks Vercel's `CRON_SECRET` header.
**Acceptance criteria:**
- [x] Deleting removes both the files and the `audio_path` values. Assessments stay
- [x] The bulk delete refuses to run before the retention date
- [ ] The keep-alive cron shows a successful run in the Vercel dashboard, and the route refuses requests without `CRON_SECRET`
**Verification:** Manual check on test data, plus a manual run of the cron job from the Vercel dashboard.
**Dependencies:** 8
**Files:** `app/admin/privacy/page.tsx`, `app/admin/privacy/actions.ts`, `app/api/cron/keepalive/route.ts`, `vercel.json`
**Scope:** M

## Task 22: E2E smoke tests
**Description:** Three Playwright tests:
1. A participant logs in by key link and submits, with a fake media stream.
2. A teacher reviews, marks Proficient, and the next level unlocks.
3. An admin exports the graduation CSV.
**Acceptance criteria:**
- [ ] `npx playwright test` passes against `next build && next start` and a local Supabase
**Verification:** Run the command.
**Dependencies:** 20
**Files:** `e2e/participant.spec.ts`, `e2e/teacher.spec.ts`, `e2e/admin.spec.ts`, `playwright.config.ts`
**Scope:** M

## Checkpoint D (target 29 Dec)
- [ ] All the SPEC success criteria are met
- [ ] Final review with the team before Day 2

---

## Content track (parallel, not code)
- [ ] **C1 Topic notes:** notes for 9 topics in BM and EN, from the Module 8 text or drafted from tajweed references. The ustaz approves them in QALBI. Basic is needed by 7 Dec, and the rest by 17 Dec.
- [ ] **C2 Model audio:** Alafasy audio links for every surah in §5.1, approved by the ustaz. Basic is needed by 7 Dec.
- [ ] **C3 Exercises and consent:** extra exercises per topic, plus the consent text, checked against any IIUM consent form.

---

## Audio plan (decided 1 Dec 2026; how audio gets added is still open)
Reciter: Mishary Alafasy, linked from Quran.com / EveryAyah, not copied (SPEC Decision 5). Learners get three kinds of model audio:
- [ ] **A1 Full surah recitations** on Listen: one track per surah in each topic's range. Fills C2.
- [ ] **A2 Short clips per tajweed rule:** a few seconds each (e.g. Izhar: مَنْ ءَامَنَ), grouped under the rule on Listen. Use per-ayah Alafasy audio (EveryAyah) where an ayah shows the rule.
- [ ] **A3 Play buttons inside notes:** a small ▶ beside an Arabic example in the topic notes, added from the notes editor and playing the linked ayah.
- [ ] **A4 Decide how audio is added:** pre-filled links generated for every surah, an upload button with a content storage bucket, or both. Decide before building A1–A3.

---

## Suggestions (not decided yet)
Content approval:
- [ ] **S1 "Waiting for approval" count on the teacher dashboard:** notes, audio and exercises waiting, tapping through to Approve content, so new content isn't missed. (Recommended first.)
- [ ] **S2 Approve button on the Content page:** only with a rule that you can't approve content you edited yourself (needs a "last edited by" column), so the second check stays real.
- [ ] **S3 Keep the last approved version visible while an edit waits:** draft vs published copy of each topic, so fixing a typo never hides a topic from learners.

Saving notes:
- [ ] **S4 "Unsaved changes" / "Saved ✓" label** beside Save notes.
- [ ] **S5 Warn before leaving** the Content page (switching topic or closing the tab) with unsaved notes.
- [ ] **S6 Ctrl+S saves notes.** No autosave: every saved change resets approval, so saving stays deliberate.
