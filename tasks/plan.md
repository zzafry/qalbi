# Plan: QALBI — Beyond the Pages

Spec: `../SPEC.md` · Rules: `../CLAUDE.md` · Contributing: `../CONTRIBUTING.md`

**Event:** Saturday 12 Dec 2026. **Code freeze:** Thursday 10 Dec, 23:59. After the freeze, only fixes found in the rehearsal go in.

**Developers:** Zafri (@zzafry) and Adib (@mitbol22), both Admins with equal say. **C** = committee (non-code: content, consent, children list).

## How we work: one shared list, no owners

Nobody owns a task. Whoever is free takes the next open task whose dependencies are merged, and whoever is around finishes a task the other had to leave. The goal is every task done by 10 Dec, not who did which.

1. **Claim by opening a draft PR right away.** Branch from `main`, make a first commit, push, and run `gh pr create --draft`. Put the task number in the title (`1.2 Database: Prisma schema and seed`) and tick the task here as `[/]` in that PR. A draft PR is the "someone is on this" signal.
2. **Push at least at the end of every working session,** even if it's broken. Unpushed work can't be picked up.
3. **Keep a handover note at the top of the PR description:**
   ```
   Done:     schema for children, groups, topics
   Next:     seed.ts, then pnpm db:deploy in the Vercel build
   Blocked:  nothing
   ```
4. **To take over:** say so in the chat or a PR comment, then `gh pr checkout <number>`, keep the same branch, and carry on from "Next". Only one person pushes to a branch at a time. Before you start, run `git pull`.
5. **Finished:** mark the PR ready, wait for `check` to pass, and squash-merge. Either of you can merge any PR. Ask the other for a review on auth, passports or schema changes.
6. **Two tasks at once** is fine when the table below says they can run in parallel. Otherwise finish and merge the earlier one first.

**The only account-bound job:** Vercel Hobby can't add members, so Vercel env var changes go through Zafri. Everything else (GitHub settings, Neon, code) either of you can do.

## Order and dependencies

| Task                            | Needs merged first          | Can run in parallel with                           |
| ------------------------------- | --------------------------- | -------------------------------------------------- |
| 1.4 Remove Supabase             | —                           | nothing (done first, so 1.1 moves far fewer files) |
| 1.1 Tooling                     | 1.4                         | nothing, merge it fast                             |
| 1.2 Database                    | 1.1                         | 2.3, 2.4                                           |
| 1.3 Staff login                 | 1.2                         | 2.3, 2.4                                           |
| 2.1 Learn and Listen            | 1.2                         | 2.3, 2.4, Step 3                                   |
| 2.2 Content and Approve         | 1.3                         | Step 3                                             |
| 2.3 Theme, 2.4 Blind Mouse page | 1.1                         | anything                                           |
| 3.1–3.6 Facilitator flow        | 1.3 (3.2–3.6 also need 3.1) | Step 2                                             |
| 4.1 Passport                    | 3.1                         | 4.2, 4.3                                           |
| 4.2 Reports, 4.3 Privacy        | 3.5 (4.2), 3.1 (4.3)        | 4.1                                                |

Between 1.4 and 1.3 the live site has no login. Nobody uses it before 12 Dec, so that's fine.

---

## Step 0: Before any code (2–3 Dec) ✅

- [x] 0.1 Review and merge PR #1.
- [x] 0.2 Make Adib an Admin on GitHub and a collaborator on Neon.
- [x] 0.3 Make the repo public. `references/` and `.env*` are gitignored and git history has no secrets (checked 2 Dec).
- [x] 0.4 Protect `main` with the `protect-main` ruleset: PR required (0 approvals), no force pushes or deletions.
  - Required status check `check` added (3 Dec).
- [x] 0.5 Dependabot alerts and security updates, secret scanning and push protection on. CodeQL (Default setup) back on since 3 Dec.
- [x] 0.6 Neon project `qalbi` (Singapore) with branches `production` and `preview`.
- [x] 0.7 Vercel env vars:

  | Variable                | Production                       | Preview                                                                                                              |
  | ----------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
  | `DATABASE_URL`          | Neon `production` pooled URL     | Neon `preview` pooled URL                                                                                            |
  | `DATABASE_URL_UNPOOLED` | Neon `production` direct URL     | Neon `preview` direct URL                                                                                            |
  | `BETTER_AUTH_SECRET`    | `openssl rand -base64 32`        | a different value                                                                                                    |
  | `BETTER_AUTH_URL`       | `https://qalbi-eight.vercel.app` | unset; task 1.3 builds it from Vercel's `VERCEL_URL`                                                                 |
  | `NEXT_PUBLIC_SITE_URL`  | `https://qalbi-eight.vercel.app` | unset; the code falls back to `NEXT_PUBLIC_VERCEL_URL`, because a preview's passports live in the `preview` database |

  Keep the old Supabase variables until task 1.4 is live, then delete them.

- [x] 0.8 Not needed: PR #1 was merged and production deployed.
- [ ] 0.9 Commit the new docs (`docs/new-spec` PR), and both set up locally with `CONTRIBUTING.md`.
- [x] 0.10 Merge Dependabot PRs #2 (cross-spawn) and #3 (minimatch, typescript-eslint). Both only change `package-lock.json`, their Vercel builds pass, and they clear the 3 open alerts. Task 1.1 replaces the lockfile anyway.

## Step 1: New stack skeleton (3–5 Dec) ✅

Everything else depends on this. One PR per task.

- [x] 1.1 **Tooling:** move to pnpm, `src/` layout, TypeScript 6, Prettier, Tailwind 4, `pnpm check`, `.nvmrc`, and a GitHub Actions `check` workflow (format, lint, typecheck, test, build). Delete `vercel.json` (the keep-alive cron isn't needed on Neon).
- [x] 1.2 **Database:** Prisma 7 + `prisma.config.ts`, the full schema from SPEC "Data model", the first migration, and a seed (proposal topics, draft checklist, first admin from env). The Vercel build runs `pnpm db:deploy`.
- [x] 1.3 **Staff login:** Better Auth (email + password, sign-up disabled), `/login`, `requireTeacher` / `requireAdmin`, and access tests.
  - **Acceptance:** `pnpm check` and `pnpm build` pass, a seeded admin can log in on the preview link, and a logged-out request to every teacher/admin Server Action is rejected.
- [x] 1.4 **Remove Supabase:** delete `lib/supabase`, `proxy.ts`, `supabase/`, and the participant, recording, queue, today, independent and Day 2 code. Keep `strings.ts`, the PR #1 components and `lib/quran.ts`.

## Step 2: Public pages and content (5–8 Dec) ✅ code done; content from the committee pending

- [x] 2.1 **Learn and Listen, public:** levels → topics, no lock, projector-friendly type, Amiri Quran, ▶ ayah buttons. Cached with `"use cache"` + `cacheTag`.
- [x] 2.2 **Content editor and Approve** ported to Prisma: rich notes (PR #1), surah/ayah audio picker, approval resets on edit, can't approve your own edit.
- [x] 2.3 **Child-friendly theme:** Tailwind tokens, colours, big buttons, BM/EN switch.
- [x] 2.4 **Blind Mouse page** `/play/blind-mouse`: title, the activity's level, and "coming soon". No game logic yet (SPEC Decision 7).

## Step 3: The day's facilitator flow (5–9 Dec) ✅ code done; acceptance test on a phone pending

- [x] 3.1 **Children and groups (admin)**:
  - [x] 3.1a Groups (add, rename, delete) and children (register with guardian consent, assign a group). Up to 30 children, shown as a counter, not enforced.
  - [x] 3.1b Staff accounts (SPEC A2: admin creates teacher and admin accounts) and assigning facilitators to groups.
- [x] 3.2 **My group (teacher):** one row per child with status chips; attendance in one tap.
- [x] 3.3 **Pre/post assessment** with the editable checklist, plus the checklist editor (admin).
- [x] 3.4 **Activity ticks** (QALBI intro, Hearing, Sight, Touch, Smell, group recitation) with notes.
- [x] 3.5 **Checkpoint decision per level** and the smiley-face feedback form.
- [x] 3.6 **Log Book** for the 3 teaching sessions.
  - **Acceptance:** on a phone, a facilitator records one child's whole day in under 2 minutes in total.

## Step 4: Passports and reports (8–10 Dec) ✅ code done; print test on the real printer pending

- [x] 4.1 **Passport:** print view (A5, one per page, "print all") with the QR code, plus the public `/p/[token]` page (noindex, no-referrer), and reprint that rotates the token.
- [x] 4.2 **Reports + CSV:** every number in SPEC "Success Criteria", with unit tests on a fixture.
- [x] 4.3 **Privacy:** delete one child; bulk delete on the retention date.

## Step 5: Rehearsal and the day (both, 10–12 Dec)

- [ ] 5.1 **Thu 10 Dec, rehearsal:** projector laptop and venue speakers, 2 facilitators (Android and iPhone) record a fake child end to end, print 1 passport and scan its QR on another phone. Fix what breaks. **Freeze at 23:59.**
- [ ] 5.2 **Fri 11 Dec (committee + both of you):** delete rehearsal data. Load the real children, groups and staff accounts. Approve the final content. Print a staff login sheet (handed out privately) and paper backup checklists (Risk §5.6).
- [ ] 5.3 **Sat 12 Dec:** one person on standby for QALBI issues. Print all passports after the post-assessment (about 5:45 pm). Bring a backup laptop and printer.
- [ ] 5.4 **After the day:** export reports and CSV for CCAP, post-mortem, and change all staff passwords or delete staff accounts that aren't needed.

## After 12 Dec

- [ ] Blind Mouse game logic, once the rules are confirmed (Open Question 3).
- [ ] Final module content (Open Questions 1 and 8).
- [ ] Retention delete on the agreed date (Open Question 4).
- [ ] Monthly: merge Dependabot PRs and check the free-tier usage on Neon and Vercel.

## Committee to-do (C, non-code; either of you follows up)

- [ ] Answer SPEC Open Questions 1–9, especially groups (6) and approver (7) by **8 Dec**.
- [ ] Guardian consent form wording that mentions QALBI and the passport QR. Collect forms before the day.
- [ ] The final children list (name, group, guardian name, consent date).
- [ ] Teacher list (name, email) for staff accounts.
- [ ] Topic notes and ayah examples (module "Contoh") approved by the ustaz.
- [ ] Blind Mouse game rules from the games team.
- [ ] Book the projector, speakers, printer and paper (passports are in the budget: RM5 × 30).

## Risks

| Risk                                              | Mitigation                                                                                                                                    |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 10 days for a stack switch and new flow           | Step 1 is the critical path. If it isn't done by 5 Dec, keep Supabase for the day and switch after. Decide on 5 Dec                           |
| Venue Wi-Fi or mobile data fails                  | Facilitators keep paper checklists as backup. The committee types results in afterwards. Passports can be printed after the day and sent home |
| Content not final by 11 Dec                       | Show only approved topics. Unapproved ones stay hidden                                                                                        |
| Neon cold start on the first request of the day   | Open the site once before 8:30                                                                                                                |
| A passport link is shared further than the parent | It only shows that child's name and progress. Reprint rotates the link                                                                        |
