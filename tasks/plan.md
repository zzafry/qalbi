# Plan: QALBI — Beyond the Pages

Spec: `../SPEC.md` · Rules: `../CLAUDE.md` · Contributing: `../CONTRIBUTING.md`

> `todo.md` describes the old elderly-learner build. It will be deleted once PR #1 is merged. This file replaces it.

**Event:** Saturday 12 Dec 2026. **Code freeze:** Thursday 10 Dec, 23:59. After the freeze, only fixes found in the rehearsal go in.

**Developers (equal say on every decision):** **Z** = Zafri (@zzafry) and **A** = Adib (@mitbol22). Either can review, approve and merge, and either can approve a new dependency or a stack change. The only difference is account ownership: the GitHub repo, the Vercel project and the Neon project sit under Zafri's accounts, so a few settings clicks (marked **Z**) need him until access is shared (0.2).

**C** = committee (non-code: content, consent, children list).

---

## Step 0: Before any code (2–3 Dec)

- [x] 0.1 **(Z) Review and merge PR #1.** Its editor, Arabic font and ayah pickers are reused in the rebuild (see "PR #1" below).
- [ ] 0.2 **(Z) Share ownership with Adib:**
  - GitHub → Settings → Collaborators → change @mitbol22's role from Write to **Admin**, so he can manage rulesets, secrets and settings too.
  - Neon → project `qalbi` → Settings → Collaborators (once 0.6 exists) → invite Adib's email, so either of you can manage the database.
  - Vercel Hobby can't add team members. Zafri keeps the Vercel project, and Adib never needs it: with a public repo his pushes deploy on their own. Changes to Vercel env vars go through Zafri.
- [x] 0.3 **(Z) Make the repo public:** GitHub → Settings → General → Danger Zone → Change visibility → Public. `references/` and `.env*` are gitignored and git history has no secrets (checked 2 Dec).
- [x] 0.4 **(Z or A) Protect `main`:** Settings → Rules → Rulesets → New branch ruleset, target `main`:
  - Require a pull request before merging (required approvals: **0**, so either developer can merge their own PR once CI is green; ask the other for a review on auth, passports or schema).
  - Require status checks to pass: `check`. **Add this only after task 1.1 has merged and CI has run once.** A required check that never runs blocks every merge.
  - Block force pushes and deletions.
- [/] 0.5 **(Z or A) Turn on free security:** Settings → Advanced Security → Dependabot alerts, Dependabot security updates, Secret scanning with push protection, CodeQL (default setup).
- [/] 0.6 **(Z) Create the Neon project:** neon.tech → sign up (free, no card) → project `qalbi`, region **AWS Asia Pacific (Singapore)**, Postgres 17. Rename the default branch to `production`, then create a branch `preview`.
- [/] 0.7 **(Z) Vercel env vars** (Project → Settings → Environment Variables):

  | Variable | Production | Preview |
  |---|---|---|
  | `DATABASE_URL` | Neon `production` pooled URL | Neon `preview` pooled URL |
  | `DATABASE_URL_UNPOOLED` | Neon `production` direct URL | Neon `preview` direct URL |
  | `BETTER_AUTH_SECRET` | `openssl rand -base64 32` | a different value |
  | `BETTER_AUTH_URL` | `https://qalbi-eight.vercel.app` | leave unset; task 1.3 builds it from Vercel's `VERCEL_URL` |
  | `NEXT_PUBLIC_SITE_URL` | `https://qalbi-eight.vercel.app` | leave unset; the code falls back to Vercel's `NEXT_PUBLIC_VERCEL_URL`, because a preview's passports live in the `preview` database and their QRs must open the preview |

  Keep the old Supabase variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `CRON_SECRET`) until task 1.4 is live, then delete them.

- [x] 0.8 ~~**(A) Re-run the failed preview on PR #1**~~ Not needed: PR #1 was merged on 2 Dec and production deployed.
- [/] 0.9 **(Z and A) Agree the split** below, and both set up locally with `CONTRIBUTING.md`.

## Step 1: New stack skeleton (Z and A, 3–5 Dec)

Everything else depends on this. One PR per task. Z does 1.1 → 1.2 while A does 1.4, then 1.3 once 1.2's schema is merged.

- [ ] 1.1 **(Z) Tooling:** move to pnpm, `src/` layout, TypeScript 6, Prettier, Tailwind 4, `pnpm check`, `.nvmrc`, and a GitHub Actions `check` workflow (format, lint, typecheck, test, build). Delete `vercel.json` (the keep-alive cron isn't needed on Neon).
- [ ] 1.2 **(Z) Database:** Prisma 7 + `prisma.config.ts`, the full schema from SPEC "Data model", the first migration, and a seed (proposal topics, draft checklist, first admin from env). The Vercel build runs `pnpm db:deploy`.
- [ ] 1.3 **(A) Staff login:** Better Auth (email + password, sign-up disabled), `/login`, `requireTeacher` / `requireAdmin`, and access tests.
- [ ] 1.4 **(A) Remove Supabase:** delete `lib/supabase`, `proxy.ts`, `supabase/`, and the participant, recording, queue, today, independent and Day 2 code. Keep `strings.ts`, the PR #1 components and `lib/quran.ts`.
  - **Acceptance:** `pnpm check` and `pnpm build` pass, a seeded admin can log in on the preview link, and a logged-out request to every teacher/admin Server Action is rejected.

## Step 2: Public pages and content (A, 5–8 Dec)

- [ ] 2.1 **Learn and Listen, public:** levels → topics, no lock, projector-friendly type, Amiri Quran, ▶ ayah buttons. Cached with `"use cache"` + `cacheTag`.
- [ ] 2.2 **Content editor and Approve** ported to Prisma: rich notes (PR #1), surah/ayah audio picker, approval resets on edit, can't approve your own edit.
- [ ] 2.3 **Child-friendly theme:** Tailwind tokens, colours, big buttons, BM/EN switch.
- [ ] 2.4 **Blind Mouse page** `/play/blind-mouse`: title, the activity's level, and "coming soon". No game logic yet (SPEC Decision 7).

## Step 3: The day's facilitator flow (Z, 5–9 Dec)

- [ ] 3.1 **Children and groups (admin):** register with guardian consent, assign group, assign facilitators to groups.
- [ ] 3.2 **My group (teacher):** one row per child with status chips; attendance in one tap.
- [ ] 3.3 **Pre/post assessment** with the editable checklist, plus the checklist editor (admin).
- [ ] 3.4 **Activity ticks** (QALBI intro, Hearing, Sight, Touch, Smell, group recitation) with notes.
- [ ] 3.5 **Checkpoint decision per level** and the smiley-face feedback form.
- [ ] 3.6 **Log Book** for the 3 teaching sessions.
  - **Acceptance:** on a phone, a facilitator records one child's whole day in under 2 minutes in total.

## Step 4: Passports and reports (A for 4.1, Z for 4.2–4.3; 8–10 Dec)

- [ ] 4.1 **Passport:** print view (A5, one per page, "print all") with the QR code, plus the public `/p/[token]` page (noindex, no-referrer), and reprint that rotates the token.
- [ ] 4.2 **Reports + CSV:** every number in SPEC "Success Criteria", with unit tests on a fixture.
- [ ] 4.3 **Privacy:** delete one child; bulk delete on the retention date.

## Step 5: Rehearsal and the day (everyone, 10–12 Dec)

- [ ] 5.1 **Thu 10 Dec, rehearsal:** projector laptop and venue speakers, 2 facilitators (Android and iPhone) record a fake child end to end, print 1 passport and scan its QR on another phone. Fix what breaks. **Freeze at 23:59.**
- [ ] 5.2 **Fri 11 Dec (C + Z + A):** delete rehearsal data. Load the real children, groups and staff accounts. Approve the final content. Print a staff login sheet (handed out privately) and paper backup checklists (Risk §5.6).
- [ ] 5.3 **Sat 12 Dec:** one person on standby for QALBI issues. Print all passports after the post-assessment (about 5:45 pm). Bring a backup laptop and printer.
- [ ] 5.4 **After the day:** export reports and CSV for CCAP, post-mortem, and change all staff passwords or delete staff accounts that aren't needed.

## After 12 Dec

- [ ] Blind Mouse game logic, once the rules are confirmed (Open Question 3).
- [ ] Final module content (Open Questions 1 and 8).
- [ ] Retention delete on the agreed date (Open Question 4).
- [ ] Monthly: merge Dependabot PRs and check the free-tier usage on Neon and Vercel.

## Committee to-do (C, non-code; Z and A follow up)

- [ ] Answer SPEC Open Questions 1–9, especially groups (6) and approver (7) by **8 Dec**.
- [ ] Guardian consent form wording that mentions QALBI and the passport QR. Collect forms before the day.
- [ ] The final children list (name, group, guardian name, consent date).
- [ ] Teacher list (name, email) for staff accounts.
- [ ] Topic notes and ayah examples (module "Contoh") approved by the ustaz.
- [ ] Blind Mouse game rules from the games team.
- [ ] Book the projector, speakers, printer and paper (passports are in the budget: RM5 × 30).

## PR #1 (Adib's rich notes, Arabic font, ayah pickers)

**Merge it first, before the rebuild.** Checked on 2 Dec: it is mergeable, and lint, 31 tests and the build pass locally. Its UI parts (`RichTextEditor`, `Wheel`, `AyahPicker`, `AyahArea`, `Notes`, `lib/notes.ts`, `lib/quran.ts`, the Amiri font) are exactly what Learn and Content need. Only its Supabase `actions.ts` is rewritten in 2.2. Merging now avoids a large conflict later. Before merging, click through Content → add audio and the ▶ buttons on its preview link (step 0.8) or locally (`gh pr checkout 1 && npm install && npm run dev`).

## Risks

| Risk | Mitigation |
|---|---|
| 10 days for a stack switch and new flow | Step 1 is the critical path. If it isn't done by 5 Dec, keep Supabase for the day and switch after. Decide on 5 Dec |
| Venue Wi-Fi or mobile data fails | Facilitators keep paper checklists as backup. The committee types results in afterwards. Passports can be printed after the day and sent home |
| Content not final by 11 Dec | Show only approved topics. Unapproved ones stay hidden |
| Neon cold start on the first request of the day | Open the site once before 8:30 |
| A passport link is shared further than the parent | It only shows that child's name and progress. Reprint rotates the link |
