# Spec: QALBI — Digital Qur'an Companion website

Source of truth for requirements: `references/QALBI .pdf` (section numbers below refer to it).
Flow diagram: `qalbi-system-flow.png` (the current flow).

## Decisions (from review on 13 Nov 2026)

1. **It is a website people can add to their home screen.** Participants open it in the browser of their phone or tablet (many different brands). Both Android (Chrome: "Add to Home screen" / "Install app") and iOS (Safari: "Add to Home Screen") can put it on the home screen. From there it opens full-screen with the QALBI icon, like a normal app. It does not need to work offline.
2. **Size:** up to **40 participants** (the target; the final number isn't confirmed) and fewer than 15 teachers.
3. **Login uses a QR card.** Each participant gets a printed card with their name and a QR code. They scan it once with the phone camera, the site logs them in, and **they stay logged in on that device**. If they lose the card, an admin reprints it and the old card stops working. Teachers and admins log in with email and password. *Why:* it is the fewest steps for an elderly person. There is nothing to type or remember, and on Day 1 a volunteer can set it up for them in about 10 seconds.
4. **Recording happens in the browser.** Recordings are capped at 3 minutes and use low-bitrate speech audio (about 32 kbps). If in-browser recording fails, the fallback is the phone's own voice recorder, opened through `<input type="file" accept="audio/*" capture>`.
5. **Model audio is Mishary Alafasy's recitation, taken from a widely used Qur'an audio source** (Quran.com, from the Quran Foundation, or EveryAyah), and linked rather than copied. Nothing is shown to participants until the **Bureau of Teachers or the programme's ustaz signs it off in QALBI** (T10). That sign-off is our certification step. It is recorded with the approver's name and date.
6. **Recording retention:** audio is deleted on **1 Mar 2027**, which is 30 days after the 1-month follow-up. If a participant asks, their audio is deleted sooner. Text records (assessments, Passport, feedback) are kept, so participants can keep using QALBI after the programme (§4, Sustainability).
7. **Rubric:** we don't have it yet. Its criteria are **editable data**, not code (A5). The site launches with a draft rubric for the teachers to replace. Draft: Makhraj · Tajweed rule of the topic · Fluency · Waqaf/Ibtida', each scored 1–3.
8. **Content:** the PDF only gives the 9 topic titles and their surah ranges (§5.1). The topic notes therefore have to be written:
   - **Preferred source:** the actual *Bustan al-'Ilmi Module 8* text from the course lecturer.
   - **Fallback:** we draft the notes from recognised Malaysian tajweed references and Rasm Uthmani Qur'an text.
   - **Either way:** the ustaz approves the notes before they are published.
9. **Three roles:** `participant`, `teacher` and `admin`. One person can hold both teacher and admin.
10. **Deadlines:** the participant features and the Day 1 tools must be live by **16 Dec 2026**. The checkpoint tools are needed by 18 Dec, and the Day 2 tools by 30 Dec.

## Objective

Build a private website that supports the QALBI programme for elderly learners at PAWE Sungai Tua (§1, §5). The programme runs 27 hours over Basic → Intermediate → Advanced, covering 9 topics from Bustan al-'Ilmi Module 8 (§5.1, §5.2).

**Users and what they need**

| Role | Needs |
|---|---|
| Participant (warga emas) | Learn each topic, replay model recitations, practise daily, submit recordings without help, and see their progress and feedback |
| Teacher (Bureau of Teachers) | Review recordings, run live hearings, decide whether each participant progresses, give feedback, and log what was taught |
| Admin (committee) | Register participants with consent, manage content, produce KPI evidence, and delete data on schedule |

### Features

**Participant**
- P1 **Login:** scan the QR card and you're in, with no typing. The participant stays logged in on that device. A teacher can log a participant in on a shared tablet by scanning their card.
- P10 **Add to home screen:** the site shows a one-time BM/EN guide with pictures for Android and for iOS. A web app manifest makes it open full-screen with the QALBI icon.
- P2 **Home** with 5 large buttons: Today's target, Learn, Listen, Submit recording, My Passport.
- P3 **Learn:** teacher-approved notes for each of the 9 topics, in simple Malay or English (§5.4.1). Topics above the participant's current level are locked.
- P4 **Listen:** teacher-approved model audio, replayable, grouped by topic and surah (§5.4.2).
- P5 **Today's target and practice checklist:** a daily recitation target. The participant ticks off each practice session, and teachers can see the ticks (§2.3, §5.5).
- P6 **Submit recording:**
  - The first time, the participant sees a consent screen explaining who can hear the recording, what it's used for and when it's deleted. Recording is blocked until they agree (§5.4, §5.6).
  - Then a how-to tutorial (§5.4.3).
  - Then: pick topic → record → play back or re-record → submit. Status becomes `submitted`.
  - If the microphone fails, they can upload an audio file instead (§5.6).
- P7 **Extra exercises:** unlocked for a topic when a teacher marks it "Further practice" (§5.3).
- P8 **Learning Passport:** shows level, status per topic, assessment outcomes, teacher feedback and improvement areas (§5.4.4). After the final assessment it also includes the **programme feedback form** (§3.2).
- P9 **On every page:** a BM/EN switch, a Print button, large text and high contrast (§5.4.6).

**Teacher**
- T1 **Dashboard** showing pending submissions and participants due a checkpoint.
- T2 **Submission queue:** filter by level or topic, listen, then fill in the rubric. The rubric has a "needed extra guidance?" tick that feeds the 70% KPI (§3.2).
- T3 **Decision** for each checkpoint: `proficient`, `further_practice` or `individual_guidance` (§5.3). Choosing `proficient` at a checkpoint unlocks the next level. Any participant can resubmit as many times as needed; nobody is ever locked out of learning.
- T4 **Checkpoint checklist per participant:** shows whether the recorded audio and the live hearing are each done for that level (§5.3).
- T5 **Live hearing log** for Online 1, Online 3 and Day 2. It also accepts results entered later from paper assessments (§5.6).
- T6 **Day 1:** attendance and a baseline recitation record for every attendee (§3.2, §5.5).
- T7 **Day 2:** improvement areas and the 1-month follow-up date (§5.3).
- T8 **Log Book:** which topics were taught in each session (§3.2 Syllabus).
- T9 **Independent-use checklist:** whether each participant used QALBI without help during the SBL (self-based learning) sessions (§3.2 Digital access).
- T10 **Approve** topic notes and model audio before they are published.

**Admin**
- A1 **Register participants:** record consent (date, and who witnessed it), then generate and print the participant's QR login card. Reprinting a card cancels the old one.
- A5 **Rubric editor:** add or edit the rubric criteria and score scale. Once teachers have started using it, changes don't alter assessments already saved.
- A2 **Content management:** edit topic notes, extra exercises and model audio links. Nothing appears to participants until a teacher approves it (T10).
- A3 **Reports** with CSV export and print: attendance, baseline completion, percentage passing each checkpoint without extra guidance, independent-use percentage, feedback completion and the graduation list. These map to the KPIs in §3.2.
- A4 **Data and privacy:** delete one participant's recordings on request, plus a bulk delete when the retention period ends (§5.6).

### Not in scope
- Automatic tajweed or pronunciation scoring. Teachers make every assessment decision (§5).
- Pages open to the public, or social or sharing features (§5.6: "no public posting").
- Video calls. The online sessions use whatever tool the teachers already use (for example Google Meet).
- Needs-assessment interviews (§2.2). These happen offline before the programme.

## Tech Stack

Goal: long-term quality, easy to maintain, and easy for teammates to edit.

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js (App Router) + React + TypeScript, plain CSS | The most common React framework, so teammates can find tutorials and help easily. TypeScript catches mistakes before the site goes live. Server code (Route Handlers, Server Actions) runs on Vercel, so we need no separate backend for the few jobs that need the service key |
| Backend | Supabase (Postgres database, Auth, file Storage, Row Level Security), connected through `@supabase/ssr` | No server for the team to run or patch. Login, private audio storage and per-role access all come built in. Its web dashboard looks like a spreadsheet, so teammates can view and fix data without writing code |
| Hosting | Vercel (Hobby plan) | Free, and made by the Next.js team, so it runs Next.js with no setup. Every push to GitHub deploys automatically, and every pull request gets its own preview link teammates can click. Secrets live in Vercel's environment variables |
| Audio | Browser MediaRecorder API, with a file-input fallback | Built into browsers, so no extra library |
| i18n | One `lib/strings.ts` with `ms` and `en` objects; the choice is kept in a `lang` cookie | Teammates edit one file to change any wording |
| Home-screen app | `app/manifest.ts` (Next.js built-in) + icons in `app/` | Lets the site install to the home screen on Android and iOS |

**Who edits what:**
- Topic notes, audio links, exercises and the rubric are edited in the **admin pages**. No code or developer needed.
- Wording on screens is edited in `lib/strings.ts`.
- Everything else is code, changed through GitHub pull requests.

**How QR login works:**
- Each participant is a Supabase Auth user. Behind the scenes they have an internal email, `p<id>@qalbi.local`, and a random 24-character password.
- The QR code holds the link `https://<site>/k#<id>.<password>`. Because the secret sits after the `#`, it is never sent to the server or written to Vercel's logs. The `/k` page is therefore a client component that signs in from the browser.
- Reprinting a card resets the password, so the old card stops working.
- Creating participants and resetting passwords needs the Supabase service key. That code runs only on the server (a Server Action or Route Handler in `app/`, file marked `import 'server-only'`), and the key is a Vercel environment variable without the `NEXT_PUBLIC_` prefix, so it never reaches the browser.

**Free-tier limits to watch:**
- **Storage:** Supabase's free plan includes 1 GB of file storage. 40 people × ~15 recordings × ~0.5 MB comes to roughly 300 MB, which fits.
- **Pausing:** free projects pause after about 7 days with no activity. Because the site must keep working after the programme (§4), we need either a scheduled ping (a free Vercel Cron Job calling a small Route Handler that queries the database) or the paid plan.
- **Vercel Hobby:** free for non-commercial use, which this university project is. Cron Jobs on Hobby run at most once a day, which is enough for the ping and the retention purge.

## Data model (sketch)

| Table | Key fields |
|---|---|
| `profiles` | id, name, role, level (`basic`/`intermediate`/`advanced`/`graduated`), login_code, consent_at + consent_witness (A1, programme consent), recording_consent_at (P6) |
| `topics` | id, level, order, title_ms, title_en, notes_ms, notes_en, surah_range, approved_by |
| `model_audio` | id, topic_id, reciter, surah, url, approved_by |
| `exercises` | id, topic_id, body_ms, body_en, approved_by |
| `practice_log` | participant_id, date, topic_id |
| `submissions` | id, participant_id, topic_id, audio_path, status (`submitted`/`reviewed`), created_at |
| `rubric_criteria` | id, name_ms, name_en, max_score, active |
| `assessments` | id, participant_id, topic_id or checkpoint, source (`submission`/`live`/`paper`/`baseline`), rubric jsonb, needed_help bool, decision, feedback, teacher_id |
| `attendance` | participant_id, session (`day1`/`online1..4`/`day2`), present |
| `independent_use` | participant_id, sbl (1–3), independent bool, teacher_id |
| `logbook` | session, topic_id, teacher_id, notes |
| `followups` | participant_id, improvement_areas, follow_up_date |
| `feedback_forms` | participant_id, answers jsonb, submitted_at |

Access rules (Row Level Security):
- A participant can only read and write their own rows.
- A teacher can read all participant data and write assessments, attendance, logbook entries and follow-ups.
- An admin can do everything, including deletes.
- The audio storage bucket is private. Files are served through signed URLs that expire.

## Commands

```
Dev:    npm run dev            # next dev, http://localhost:3000
Build:  npm run build          # next build (also type-checks)
Test:   npm test               # vitest run
Lint:   npm run lint           # eslint (create-next-app default)
E2E:    npx playwright test    # smoke tests only
DB:     npx supabase db push   # apply migrations in supabase/migrations
```

## Project Structure

```
app/
  (participant)/       → home, today, learn, listen, submit, passport, exercises, feedback
  teacher/             → dashboard, queue, review, live-log, day1 (attendance), independent, day2, logbook, content, approve
  admin/               → participants, rubric, reports (+ CSV), privacy, settings
  k/page.tsx           → QR card login (client component)
  login/page.tsx       → staff email + password login
  api/cron/            → keep-alive and retention purge (Vercel Cron)
  manifest.ts          → home-screen manifest
components/            → AppBar, TabBar, StaffShell, Recorder, LoginCard, AssessmentFields
lib/supabase/          → client.ts (browser), server.ts (server components, actions)
lib/progression.ts     → level-unlock rules (pure functions, unit-tested)
lib/strings.ts         → ms / en strings
supabase/migrations/   → SQL schema + RLS policies
vercel.json            → cron schedule
tests/                 → vitest unit tests
e2e/                   → playwright smoke tests
references/            → proposal PDFs (read-only)
```

## Code Style

TypeScript strict mode, function components, no state-management library. Cache Components is off (`next.config.ts`), because every page depends on the logged-in user. Pages are Server Components by default; add `'use client'` only where the page needs the browser (recording, QR login, ticking checklists). Business rules live in `lib/` as pure functions:

```ts
// lib/progression.ts
export type Decision = 'proficient' | 'further_practice' | 'individual_guidance'
export type Level = 'basic' | 'intermediate' | 'advanced' | 'graduated'

const NEXT: Record<Level, Level> = {
  basic: 'intermediate', intermediate: 'advanced', advanced: 'graduated', graduated: 'graduated',
}

export function levelAfterCheckpoint(level: Level, decision: Decision): Level {
  return decision === 'proficient' ? NEXT[level] : level
}
```

- File names: Next.js route files (`page.tsx`, `layout.tsx`, `route.ts`) in lowercase kebab-case folders, `PascalCase.tsx` for components and `camelCase.ts` for lib files.
- Each role's section (`app/teacher`, `app/admin`) checks the user's role in its `layout.tsx` and redirects otherwise. This is for convenience only; RLS is the real gate.
- Text participants see always comes from `strings.ts`. Never hard-code it.
- Minimum body font is 20px, tap targets are at least 48px, and colour contrast meets WCAG AA or better.

## Testing Strategy

- **Unit tests (Vitest):** `lib/progression.ts`, the report and KPI calculations, and the strings check (every key exists in both `ms` and `en`).
- **Database (SQL tests or a Supabase test script):** RLS tests proving that participant A cannot read participant B's submissions or audio, and that a participant cannot write assessments.
- **E2E (Playwright, 3 smoke tests):**
  1. A participant logs in, records (fake media stream) and submits.
  2. A teacher reviews the submission and marks it `proficient`, which unlocks the participant's next level.
  3. An admin exports the graduation CSV.
- **Manual:** before Day 1, record and submit on at least one Android Chrome device and one iPhone Safari device.

## Boundaries

- **Always:** keep RLS on for every table. Serve audio only through signed URLs. Keep the service key in server-only files. Run `npm test` before every commit. Put all participant-facing text in BM and EN.
- **Ask first:** schema changes after Day 1, adding any dependency, changing the retention period, any feature not listed in this spec.
- **Never:** make recordings or participant data public. Commit Supabase service keys, or give the service key a `NEXT_PUBLIC_` name. Delete data outside the agreed retention process. Let software decide a participant's level without a teacher's decision.

## Success Criteria

Each of these maps to a §3.2 indicator:

1. All Day 1 attendees have an attendance record and a baseline assessment in QALBI by the end of 16 Dec.
2. Every participant can log in and submit a recording during SBL 1. Independent-use completion is recorded for 100% of participants.
3. At each checkpoint, teachers can see each participant's checklist (recorded audio plus live hearing) and record a decision. Choosing `proficient` unlocks the next level automatically.
4. The report shows the percentage of participants passing each checkpoint without extra guidance (target ≥ 70%).
5. Every participant who finishes the final assessment is offered the feedback form in their Passport.
6. The graduation list exports as CSV and prints on A4.
7. No participant can access another participant's data. This is proven by the RLS tests.
8. All participant pages work at 360px width with 20px+ text, and every participant page prints cleanly.
9. A participant goes from scanning their QR card to the Home screen with no typing, and reopening QALBI from the home-screen icon needs no login.
10. Recording and submitting works on at least 1 Android (Chrome) and 1 iPhone (Safari) device before Day 1, with the file-upload fallback tested on both.
11. The system handles 40 participants with all audio inside the free storage quota.

## Open Questions

1. **Bustan al-'Ilmi Module 8 text:** can you get the actual module from the course lecturer? It is the most authoritative source for the topic notes. Without it, we draft the notes from tajweed references and the ustaz reviews them.
2. **Content approver:** who is the named ustaz or Bureau of Teachers member who signs off the notes and audio (T10)? We need them before 16 Dec.
3. **Rubric:** the teachers' final criteria. Until then the draft in Decision 7 is used.
4. **Free-tier pausing:** do we use a Vercel Cron keep-alive ping (free), or does the team pay for Supabase Pro (about USD 25/month) after the programme?
5. **Participant count:** confirm the final number when PAWE replies. The design works for up to 40.
