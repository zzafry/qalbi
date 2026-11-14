# QALBI

A private website that supports the QALBI tajweed programme for elderly learners at PAWE Sungai Tua (IIUM, Usrah in Action).

- What it does and why: [`SPEC.md`](SPEC.md)
- Build order and tasks: [`tasks/plan.md`](tasks/plan.md), [`tasks/todo.md`](tasks/todo.md)
- Flow diagram: [`qalbi-system-flow.png`](qalbi-system-flow.png), shown below

Stack: Next.js (App Router) + TypeScript, Supabase (database, login, private audio storage, RLS), hosted on Vercel.

## Current system flow

This is the current flow of QALBI: what participants, teachers and admins can do, how a recording moves from submission to a teacher's decision, and how a participant moves up a level.

![QALBI system flow](qalbi-system-flow.png)

## New here? Read in this order

1. **`SPEC.md`**: who uses QALBI, every feature (P1–P10, T1–T10, A1–A5) and the decisions behind them.
2. **"How the core flow works"** below: the journey from registering a participant to their Passport.
3. **`supabase/migrations/`**: the database tables and the rules about who can read or change what.
4. **`app/`**: one folder per screen. `(participant)` is the elderly learners' side, `teacher` and `admin` are the staff side.
5. **`tasks/plan.md`**: what's done, what's next, and the deadlines.

To run it you need the `.env.local` values from the project owner. They are never committed.

## Run it locally

```
npm install
cp .env.example .env.local   # fill in the values (ask the project owner)
npm run dev                  # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm test` | Unit tests (Vitest). The RLS tests run only when `.env.test.local` exists |
| `npm run lint` | ESLint |
| `npm run build` | Type-check and production build |

## One-time setup (project owner)

### 1. Supabase
1. Create a project at supabase.com (region: Singapore).
2. **Authentication → Sign In / Providers:** turn **off** "Allow new users to sign up". Accounts are only created by admins in QALBI.
3. **Authentication → URL Configuration:** set Site URL to the Vercel address.
4. **Project Settings → API Keys:** copy the URL, the **publishable** key and the **secret** key into `.env.local`.
5. Apply the schema (creates every table, the RLS rules, the private `recordings` bucket, the 9 topics and the draft rubric):
   ```
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push --remote   # without --remote the CLI targets a local Docker database
   ```
6. Create the first admin. In **Authentication → Users → Add user**, add your email and a password (tick "Auto Confirm"). Then in the **SQL Editor**:
   ```sql
   update public.profiles set role = 'admin', name = 'Your Name' where id = (select id from auth.users where email = 'you@example.com');
   ```
   Teachers are added the same way with `role = 'teacher'`.

### 2. Vercel
1. Import the GitHub repo at vercel.com/new (framework: Next.js, no other settings).
2. **Settings → Environment Variables:** add everything from `.env.example`. `SUPABASE_SECRET_KEY` and `CRON_SECRET` are secrets, so never give them a `NEXT_PUBLIC_` name.
3. Set `NEXT_PUBLIC_SITE_URL` to the production address, so QR cards printed from a preview deploy still point at production.
4. The daily keep-alive cron in `vercel.json` starts after the first production deploy.

### 3. RLS tests (optional, recommended)
Add 2 test participants (register them in **Admin → Participants**; their emails are `p<code>@qalbi.local`, and the password is the part after the `.` in the card link) and 1 test teacher. Copy `.env.test.local.example` to `.env.test.local`, fill it in, and run `npm test`.

## How the core flow works

1. **Admin** registers a participant with consent (**Admin → Participants**) and prints their QR card.
2. **Participant** scans the card and lands on Home. They stay logged in on that phone.
3. **Teacher** approves topic notes and audio (**Approve content**). Participants see nothing until it's approved.
4. **Participant** gives recording consent once, then records and sends a recording (**Hantar rakaman**).
5. **Teacher** reviews it in the **Queue**: scores the rubric, chooses a decision, writes feedback. Ticking "checkpoint decision" with **Proficient** moves the participant up a level.
6. **Participant** sees the outcome and feedback in **My Passport**.

Also built: Today's target and practice ticks, extra exercises, the feedback form (after graduating), live/paper hearings, Day 1 attendance and baseline, independent-use checklist, Day 2 follow-up, Log Book, rubric editor, reports with CSV, privacy deletes and settings.

**Testing locally:** a QR card points at `localhost`, which a phone can't reach. Use **Copy link** under the card and paste it into a private browser window to log in as that participant.

## Team rules

1. One branch per task, then a pull request. Vercel posts a preview link on every PR.
2. Before opening a PR, run `npm test`, `npm run lint` and `npm run build`. All three must pass.
3. **Never commit `.env*` files, Supabase keys or the `references/` PDFs.** They are git-ignored, but double-check.
4. All text participants see goes in `lib/strings.ts`, in both Malay and English.
5. Database changes go in a new file in `supabase/migrations/`. Never edit one that has already been pushed.

## Project layout

```
app/(participant)/   home, today, learn, listen, submit, passport, exercises, feedback
app/teacher/         dashboard, queue, review/[id], live-log, day1 (attendance), independent, day2, logbook, approve
app/admin/           participants, content, rubric, reports (+ csv), privacy, settings
app/k/               QR card login
app/login/           staff login
app/api/cron/        keep-alive for the free Supabase project
components/          AppBar, TabBar, StaffShell, Recorder, LoginCard, AssessmentFields
lib/                 auth, assess, card, checkpoint, privacy, progression, reports, strings, supabase clients
supabase/migrations/ SQL schema + RLS policies + seed
tests/               Vitest
```
