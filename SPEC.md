# Spec: QALBI — Beyond the Pages

Source of truth: `references/latest_sources/QALBI @ Akar Budi.docx` (the proposal, section numbers below refer to it) and `references/latest_sources/Module Tajweed UIA Section 90.docx` (the tajweed notes). Both are gitignored; ask the project owner for copies.

> **This spec replaces the earlier one** for elderly learners at PAWE Sungai Tua (27 hours over several weeks, recordings, QR login for each learner). Code from that version is being reshaped to this spec. See `tasks/plan.md`.

## Decisions (confirmed 2 Dec 2026)

1. **Audience:** **34 primary school children** (the proposal planned up to 30) at Pusat Akar Budi IIUM, Batu 11. A one-day programme on **Saturday 12 Dec 2026** (§6, §7).
2. **Children have no devices and never log in.** The committee **projects** QALBI on a screen during teaching sessions. **Facilitators log in on their own phones** and record attendance, assessments, activity completion and decisions for their group.
3. **Each child gets a printed Learning Passport** at the end of the day (budget §9: RM5 × 30). It carries a **QR code** that opens a read-only online copy of that child's passport, so parents can see their child's progress and practise at home with no account. The QR holds an unguessable secret link. Reprinting a passport issues a new link and the old one stops working.
4. **No recordings.** Children's recitation is assessed live by facilitators (§5.3). QALBI stores no audio files.
5. **Learn and Listen are public.** The approved notes and model audio contain no personal data, so anyone with the link can read and play them (for projecting and for practice at home). Everything about a child is private to staff, plus the passport link holder.
6. **Model audio** is Mishary Rashid Alafasy, **linked** from EveryAyah (per ayah) and mp3quran (per surah), never copied. Nothing shows publicly until a teacher **approves** it (§5.4).
7. **Tajweed GO – Blind Mouse Challenge** (the Sight game, §5.2) will be a projector page inside QALBI. Its rules aren't final, so **only the page and its route are built now**. The game itself is built after the games team confirms the rules.
8. **Topics follow the module (decided 3 Dec).** The module's 3 phases replace the proposal's 9 topics, one topic per rule: Phase 1 Nun Mati/Tanwin (6 rules) as Basic, Phase 2 Mad (5) as Intermediate, Phase 3 Qalqalah (4) as Advanced. Notes are in Malay; the module's examples ("Contoh") are still blank (Open Question 8). Titles and notes stay editable, and admins can add or delete topics.
9. **Two staff roles:** `teacher` (instructors and facilitators) and `admin` (committee). An admin can do everything a teacher can. There are no public sign-ups.
10. **Stack:** Next.js on Vercel, Postgres on **Neon** with **Prisma**, **Better Auth** for staff login. Everything runs on free tiers (see Tech Stack).
11. **Repository is public** on GitHub so Vercel deploys every collaborator's branch and PR. No secrets, child data or proposal PDFs are ever committed.

## Objective

Support the one-day QALBI programme and let children keep learning afterwards:

- **On the day:** project tajweed notes and model recitation during the 3 teaching sessions. Let facilitators record each child's journey quickly on a phone. Print every child's passport before they go home.
- **After the day:** parents open the passport through its QR code. Anyone can keep using Learn and Listen. The committee exports KPI evidence for CCAP (§3.2, §5.5).

### The day, and what QALBI does at each step (§5.2, §7)

| Time   | Step                                       | QALBI                                                                                                                                                                                            |
| ------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Before | Registration and parental consent          | Admin registers each child with guardian consent and assigns a group                                                                                                                             |
| 8:30   | Registration on the day                    | Facilitator marks attendance                                                                                                                                                                     |
| 9:00   | QALBI introduction and initial observation | Projected intro. Facilitator records the **pre-assessment** for each child and ticks **QALBI introduced** (digital familiarisation)                                                              |
| 9:15   | Teaching 1: Basic                          | Projected Learn page (Basic topics) and Listen                                                                                                                                                   |
| 9:45   | Hearing: Listener and Reciter              | Facilitator ticks completion and an optional note                                                                                                                                                |
| 11:30  | Teaching 2: Intermediate                   | Projected Learn page                                                                                                                                                                             |
| 12:00  | Sight: Tajweed GO – Blind Mouse            | Projected game page (functions later). Facilitator ticks completion                                                                                                                              |
| 2:00   | Teaching 3: Advanced                       | Projected Learn page                                                                                                                                                                             |
| 2:30   | Touch: Mystery Makhraj                     | Facilitator ticks completion                                                                                                                                                                     |
| 3:45   | Smell: Scent to Sifat                      | Facilitator ticks completion                                                                                                                                                                     |
| 5:15   | Group recitation and recap                 | Facilitator ticks completion                                                                                                                                                                     |
| 5:45   | Post-assessment, feedback, closing         | Facilitator records the **post-assessment**, the **checkpoint decision per level** and the **child's feedback** (child taps smiley faces on the facilitator's phone). Admin prints all passports |
| After  | Parents and follow-up                      | Passport online through the QR. Reports and CSV for the committee                                                                                                                                |

### Features

**Public (no login)**

- **U1 Home:** the programme name, a large "Belajar / Learn" and "Dengar / Listen" button, and a BM/EN switch.
- **U2 Learn:** approved notes per topic, grouped by level (Basic, Intermediate, Advanced). Nothing is locked. Large Arabic text (Amiri Quran font) with ▶ buttons that play the linked ayah. Works on a projector (big type, high contrast) and on a phone.
- **U3 Listen:** approved model audio grouped by topic and surah.
- **U4 Blind Mouse page:** `/play/blind-mouse`, a projector page. For now it shows the game's name and "coming soon". Functions are added after the rules are confirmed (Decision 7).
- **U5 Online passport:** `/p/<secret>` shows one child's passport, read-only. It is not indexed by search engines and never shows other children.

**Teacher (logged in, phone-first)**

- **T1 My group:** the children in the facilitator's group, with a row of status chips per child: present · pre · Hearing · Sight · Touch · Smell · recitation · post · decisions · feedback. Tapping a chip opens that step.
- **T2 Attendance:** one tap per child.
- **T3 Pre- and post-assessment:** the same editable checklist both times (e.g. letter recognition, makhraj, basic tajweed, fluency, each scored 1–3), so the report can show improvement (§3.2 Baseline and Post Assessment).
- **T4 Activity completion:** a tick for each of the 4 sensory activities, group recitation, and "QALBI introduced", each with an optional observation note (§5.5 Learning Activities).
- **T5 Checkpoint decision per level:** Basic, Intermediate and Advanced/Overall, each `proficient`, `further_practice` or `individual_guidance`, plus "needed extra guidance?" and a short feedback note (§5.3). A decision never blocks the child from the next activity.
- **T6 Feedback:** a child-friendly form with smiley faces, filled in by the child on the facilitator's phone (§3.2 Feedback).
- **T7 Content:** edit topic notes (rich text editor from PR #1) and add model audio with the surah/ayah picker.
- **T8 Approve:** approve notes and audio before they go public. A teacher can't approve content they last edited.
- **T9 Log Book:** what was taught in each of the 3 teaching sessions, and by whom (§3.2 Learning Content Delivery).

**Admin**

- **A1 Children:** register a child (name, group, guardian name, consent date and who recorded it). Assign groups. Reprint a passport, which issues a new secret link.
- **A2 Staff:** create teacher and admin accounts. There is no self sign-up.
- **A3 Passports:** print all passports (or one) on A5 or A4: name, group, attendance, pre/post scores, activities completed, decisions and feedback per level, and the QR code.
- **A4 Reports:** KPI numbers from §3.2, print and CSV export (see Success Criteria).
- **A5 Checklist editor:** edit the pre/post checklist criteria. Changes don't alter assessments already saved.
- **A6 Privacy:** delete one child's record on a guardian's request. A bulk delete of children's personal data on the retention date (Open Question 4).

### Not in scope

- Child accounts or child logins.
- Recording or storing children's audio, photos or video.
- Automatic tajweed scoring. Teachers make every decision.
- Email, SMS or notifications.
- Building the Blind Mouse game logic before its rules are confirmed.
- Social or sharing features.

## Tech Stack (all free)

| Layer           | Choice                                                                   | Free tier that matters                                                                                                                    |
| --------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Hosting         | Vercel Hobby                                                             | Free for non-commercial use. Every push to a public repo deploys, and every PR gets a preview link                                        |
| Framework       | Next.js 16 App Router, React 19, TypeScript 6 (strict)                   | n/a                                                                                                                                       |
| Database        | Postgres on **Neon** (Singapore, `aws-ap-southeast-1`)                   | 0.5 GB per project, scales to zero when idle and wakes on the next request. It doesn't pause the way Supabase does, so no keep-alive cron |
| ORM             | Prisma 7 with `@prisma/adapter-pg`                                       | n/a                                                                                                                                       |
| Staff login     | Better Auth 1.7, email + password, sign-up disabled                      | Library only, data lives in Neon                                                                                                          |
| Validation      | zod 4                                                                    | n/a                                                                                                                                       |
| Styling         | Tailwind CSS 4                                                           | n/a                                                                                                                                       |
| Rich notes      | Tiptap 3 + sanitize-html (from PR #1)                                    | n/a                                                                                                                                       |
| Arabic font     | `@fontsource/amiri-quran` (self-hosted)                                  | n/a                                                                                                                                       |
| QR codes        | `qrcode`                                                                 | n/a                                                                                                                                       |
| Model audio     | Links to EveryAyah and mp3quran                                          | Free, not stored by us                                                                                                                    |
| CI and security | GitHub Actions, Dependabot, secret scanning with push protection, CodeQL | Free and unlimited on public repos                                                                                                        |

**Not needed** (and so not used): file storage (no recordings), email (no notifications), a custom domain (`qqalbi.vercel.app` is free).

**Database size check:** 34 children × a few dozen rows each, plus notes, is far under 1 MB of the 0.5 GB.

## Data model (Prisma)

| Model                                        | Key fields                                                                                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `User`, `Session`, `Account`, `Verification` | Better Auth's tables. `User.role`: `teacher` \| `admin` (an admin can also do everything a teacher can)                                                            |
| `Group`                                      | id, name, `facilitators` (users)                                                                                                                                   |
| `Child`                                      | id, name, groupId, guardianName, consentAt, consentRecordedById, passportToken (unique, 32 random bytes, base64url), passportIssuedAt                              |
| `Topic`                                      | id, level (`basic`/`intermediate`/`advanced`), position, titleMs, titleEn, notesMs, notesEn (sanitised HTML), surahRange, lastEditedById, approvedById, approvedAt |
| `ModelAudio`                                 | id, topicId, surah, ayah (null = whole surah), url, lastEditedById, approvedById, approvedAt                                                                       |
| `ChecklistCriterion`                         | id, position, nameMs, nameEn, maxScore, active                                                                                                                     |
| `Assessment`                                 | id, childId, kind (`pre`/`post`), scores (json, a snapshot of criteria and scores), note, teacherId                                                                |
| `ActivityRecord`                             | childId, activity (`qalbi_intro`/`hearing`/`sight`/`touch`/`smell`/`group_recitation`), completed, note, teacherId. Unique on (childId, activity)                  |
| `CheckpointDecision`                         | childId, level (`basic`/`intermediate`/`advanced`), decision, neededHelp, feedback, teacherId. Unique on (childId, level)                                          |
| `Attendance`                                 | childId, present, markedById                                                                                                                                       |
| `Feedback`                                   | childId, answers (json), submittedAt                                                                                                                               |
| `LogbookEntry`                               | session (`teaching1`/`teaching2`/`teaching3`), topicIds, teacherId, notes                                                                                          |
| `Setting`                                    | key, value (programme date, retention date)                                                                                                                        |

**Access rules** (checked in server code, see CLAUDE.md):

- Public: approved topics and audio only, and one child's passport by its exact token.
- Teacher: read every child, write attendance, assessments, activities, decisions, feedback, content and logbook.
- Admin: everything, including registering children, staff accounts, reprints and deletes.

## Project Structure

```
src/app/(public)/         home, learn, learn/[id], listen, play/blind-mouse, p/[token]
src/app/login/            staff login
src/app/teacher/          group, child/[id], content, approve, logbook
src/app/admin/            children, staff, passports, reports (+ csv), checklist, privacy
src/app/api/auth/[...all] Better Auth route handler
src/components/           ui/ and one folder per area
src/config/               env loaders (zod) and site constants
src/lib/                  pure logic with unit tests: reports, passport token, levels, quran links, notes sanitising
src/lib/validation/       zod schemas
src/server/               server-only: db, auth, auth-guard
src/server/data/          the data access layer, the ONLY code that queries Prisma
prisma/                   schema.prisma, migrations/, seed.ts
```

## Commands

```
pnpm dev            # http://localhost:3000
pnpm check          # lint + typecheck + test
pnpm build          # production build
pnpm db:migrate --name <change>
pnpm db:deploy      # apply migrations (runs in the Vercel build)
pnpm db:seed        # module topics (only over untouched topics), draft checklist, first admin; safe to re-run
```

## Testing Strategy

- **Unit (Vitest):** report and KPI calculations, passport token generation and lookup, notes sanitising, Quran link building, and the strings check (every key in `ms` and `en`).
- **Access tests:** every teacher and admin Server Action rejects a logged-out caller and a caller with the wrong role. A passport token returns exactly one child, and a wrong or rotated token returns the same "not found".
- **Manual rehearsal before the day:** the projector laptop shows Learn and Listen and plays audio through the venue speakers. Two facilitators record a full fake child on their phones (Android and iPhone). One passport prints, and its QR opens on a parent's phone.

## Boundaries

- **Always:** keep children's data behind staff login or the exact passport token. Validate every input with zod on the server. Put child-facing and public text in BM and EN.
- **Ask first:** schema changes after 10 Dec, new dependencies, the retention date, any feature not in this spec.
- **Never:** commit secrets, `.env*` files or files from `references/`. Put a child's name or passport token in logs, analytics or a URL other than `/p/<token>`. Store audio, photos or video of children. Let software decide a child's level.

## Success Criteria (from §3.2)

1. Every registered child has a guardian consent record (Targeted Participants).
2. The report shows how many children completed all 4 activities plus group recitation. Target: at least 25 (Completion).
3. Every attending child has a pre- and a post-assessment, and the report shows the change (Baseline and Post Assessment).
4. The report shows, per level, the % of children who were Proficient without needing extra guidance. Target: at least 70% (Progress).
5. The report shows participation in each sensory activity (Activity Participation).
6. Every child has "QALBI introduced" ticked (Digital Familiarisation).
7. The report shows feedback completion (Feedback).
8. The Log Book shows the topics taught in each teaching session (Learning Content Delivery).
9. All passports print on the day, and each QR opens only that child's passport.
10. Facilitator screens work at 360px width with 44px tap targets. Learn is readable from the back of the room on a projector.
11. No logged-out person can read any child's data except through that child's passport link (access tests).

## Open Questions

1. ~~**Topics:** 9 topics from the proposal, or the module's 3 phases?~~ Decided 3 Dec: the module's phases, one topic per rule (Decision 8). Still to confirm with the ustaz: Ikhfa' Haqiqi lists 13 of its 15 letters (ط and ظ are missing), and Mad Lin doesn't name the huruf lin.
2. **Checkpoint mapping:** §5.3 pairs Basic with Sight and Intermediate with Hearing, but §5.2 and §7 pair Basic with Hearing and Intermediate with Sight. QALBI records decisions per level, so this only affects wording. Which is correct?
3. **Blind Mouse rules:** board, cards, scoring, timing. Waiting for the games team.
4. **Retention:** when are children's names and guardian details deleted? Proposed: 30 Jun 2027, keeping anonymous counts for reports.
5. **Pre/post checklist:** the real criteria from the Bureau of Teachers. Until then a draft is seeded.
6. **Groups:** how many groups, and which facilitators lead each? Admins create and name groups freely, so any answer fits (up to 30 children, proposal "Targeted Participants").
7. **Content approver:** which ustaz or teacher signs off the notes and audio?
8. **Module examples:** every "Contoh" in the module document is blank. We need the examples (ayah references) to add ▶ buttons.
9. **Maintenance after the programme:** who owns the Vercel and Neon accounts and updates dependencies after December?
10. **Child feedback form:** which questions does the child answer? Until then QALBI asks 3 draft questions with 3 faces (no / okay / yes): did you enjoy today, did you like the games, do you want to learn more Qur'an (`src/lib/feedback.ts`).
