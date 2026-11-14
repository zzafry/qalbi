# Implementation Plan: QALBI website

Spec: `../SPEC.md` · Flow: `../qalbi-system-flow.excalidraw` · Task list: `todo.md`

## Overview
QALBI is a private website that elderly participants can add to their home screen. Participants learn the 9 tajweed topics, replay model audio, practise, and submit recordings. Teachers assess the recordings, record decisions and give feedback. Admins register participants, manage content and pull the KPI reports.

The work is built as vertical slices, in the order the programme needs them:

| Programme date | Features that must be live |
|---|---|
| Day 1 (16 Dec) | Participant learning and submitting, Day 1 attendance and baseline |
| Online 1 (18 Dec) | Assessment |
| Day 2 (30 Dec) | Follow-up, feedback form, reports |

## Architecture Decisions
- **Next.js (App Router) + TypeScript + Supabase + Vercel** (SPEC, Tech Stack). There is no separate backend: the few jobs that need the Supabase service key (creating participants, reprinting cards, purging recordings, the keep-alive ping) run as Next.js Server Actions or Route Handlers on Vercel. All access rules are enforced in the database with Row Level Security (RLS), so the Next.js code is never the only gate.
- **QR login** (SPEC, Decision 3): the participant's credentials sit after the `#` in the URL, so they are never sent to the server. Reprinting a card rotates the password and cancels the old card.
- **Progression rules are pure functions** in `lib/progression.ts`, unit-tested. The UI and reports call them; they are never written out again inline.
- **Content and rubric are data, not code.** Notes, audio links, exercises, rubric criteria and the daily target live in tables that the admin pages edit. The open questions (rubric, daily target, Module 8 text) therefore don't block the code, only the content.
- **Every submission links to a topic. A checkpoint is a level.** This handles either answer to essential question 3:
  - "One recording per topic": the checkpoint needs all 3 topic recordings.
  - "One recording per level": the checkpoint needs any 1 recording at that level.

  The rule lives in a single setting.
- **Recording is the riskiest part, so it is built first**, as a spike tested on real phones (Task 3).

## Dependency Graph
```
1 Scaffold + deploy
└─ 2 Supabase schema base + roles + staff login
   ├─ 3 Recorder spike (real phones)        ← highest risk, early
   ├─ 4 QR login + register participant
   │   └─ 9 Home + BM/EN + print + install guide
   ├─ 5 Topics + Learn ─┬─ 6 Listen
   │                    ├─ 7 Content editor + approve
   │                    └─ 8 Submit flow (needs 3, 4)
   │                         └─ 10 Daily target + practice checklist
   ├─ 11 Day 1 attendance + baseline (needs 4)
   ├─ 12 progression.ts ─ 13 Rubric ─ 14 Review queue + decision (needs 8)
   │                                   ├─ 15 Live/paper log + checkpoint checklist
   │                                   ├─ 16 Passport
   │                                   └─ 17 Extra exercises
   ├─ 18 Independent-use + Log Book
   ├─ 19 Day 2 follow-up + feedback form (needs 16)
   ├─ 20 Reports + CSV (needs 11, 14, 18, 19)
   └─ 21 Privacy deletes + keep-alive
22 E2E smoke tests (after 20)
C1–C3 content track runs in parallel; not code.
```

## Task List (details in `todo.md`)

> **Skeleton (15 Nov 2026):** the whole schema (`supabase/migrations/…_init.sql`) and every screen in the flow exist. Tasks 1, 2, 4, 5, 6, 7, 8, 9, 12 and 14 have working first versions, and the other screens are placeholders. Tick a task only after its acceptance criteria pass against the real Supabase project and on real phones.

### Phase 0: Foundation (target 22 Nov)
- [ ] 1 Scaffold, lint, test and deploy to Vercel
- [ ] 2 Supabase base schema, roles, RLS and staff login
- [ ] 3 Recorder spike on real Android and iPhone
- [ ] 4 Register participant and QR card login
### Checkpoint A: a participant can scan a card on a real phone, record, and the file lands in private storage

### Phase 1: Participant core and Day 1 (target 7 Dec, trial with elderly users 9–10 Dec)
- [ ] 5 Topics schema and Learn page with level lock
- [ ] 6 Listen: model audio library
- [ ] 7 Content editor and teacher approval
- [ ] 8 Submit flow: consent, tutorial, record, submit
- [ ] 9 Home, BM/EN switch, print styles, install guide
- [ ] 10 Today's target and practice checklist
- [ ] 11 Day 1: attendance and baseline record
### Checkpoint B: the whole Day 1 flow works end to end on phones, and the elderly-user trial is done

### Phase 2: Assessment (target 17 Dec, before Online 1 on 18 Dec)
- [x] 12 progression.ts and unit tests
- [ ] 13 Rubric criteria, editor and draft seed
- [ ] 14 Teacher queue, review and decision that unlocks the next level
- [ ] 15 Live hearing log (incl. paper results) and checkpoint checklist
- [ ] 16 Learning Passport
- [ ] 17 Extra exercises after Further practice
- [ ] 18 Independent-use checklist and Log Book
### Checkpoint C: from submission to a teacher decision to the next level unlocked, both with a recording and with a live hearing

### Phase 3: Day 2, reports and privacy (target 29 Dec)
- [ ] 19 Day 2 follow-up and programme feedback form
- [ ] 20 Reports, CSV and print
- [ ] 21 Privacy deletes and keep-alive job
- [ ] 22 E2E smoke tests
### Checkpoint D: every SPEC success criterion is met

### Content track (parallel, owner: content team plus the approving ustaz)
- [ ] C1 Topic notes for 9 topics, BM and EN (from Module 8, or drafted from references)
- [ ] C2 Alafasy audio links for every surah in §5.1
- [ ] C3 Extra exercises and the consent text

## How the open answers affect the tasks
| Essential question | Tasks affected | Can we start before the answer? |
|---|---|---|
| Q1 approving ustaz | 7, C1–C3 | Yes. Build the approve role; only the named approver is pending |
| Q2 audio source | 6, C2 | Yes. Build with Quran.com links and swap them if the answer changes |
| Q3 recordings per topic or per level | 8, 12, 15 | Yes. It is one setting (see Architecture Decisions) |
| Q4 daily target | 10 | Yes. The target is an editable value |
| Q5 Module 8 text | C1 | Content only |
| Q6 IIUM consent form | 8, C3 | Yes. The consent text is editable |
| Q7 participants' phones | 3 | Partly. Test on any Android and iPhone now, and retest on their models later |
| Q8 Wi-Fi at the venue | Day 1 logistics | Code isn't affected. Bring a mobile hotspot |
| Q9 who codes and who enters content | Parallel work | Yes |
| Q10 who maintains it after the programme | 21 | Yes |

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| In-browser recording fails on some Android or iOS devices | High | Task 3 is a spike on real phones, with the phone's own voice recorder as a file-upload fallback. Volunteers help on Day 1 |
| Topic notes not ready or not approved by 16 Dec | High | Run the content track in parallel. The Day 1 teaching is face-to-face anyway, and the notes are only needed for SBL 1 |
| An RLS mistake exposes other participants' recordings | High | RLS tests for every table; the storage bucket is private and served only through signed URLs |
| The service key leaks to the browser | High | Only server files (`import 'server-only'`) read it, and its env var never has the `NEXT_PUBLIC_` prefix |
| Elderly users can't scan the QR card | Med | A volunteer scans it on Day 1, and the site stays logged in afterwards. A teacher can also log them in on a shared tablet |
| Supabase free project pauses after the programme | Med | Daily Vercel Cron ping (Task 21) |
| The rubric arrives late | Low | The rubric is editable data, seeded with the draft |
| Teammates new to React and Next.js | Med | Small tasks and a code-review checkpoint at the end of each phase |

## Parallelization (if more than one teammate codes)
- Tasks 1, 2 and 4 must be done in order.
- After Checkpoint A, these four streams can run in parallel:
  - {5, 6, 7}
  - {8, 10}
  - {9}
  - {11}
- Task 12 can be done any time.
- After Task 14, these four streams can run in parallel:
  - {15}
  - {16, 17}
  - {18}
  - {19}
- Database migrations must be done one at a time. Whoever owns a migration merges it before anyone builds on it.
