# Developing QALBI

QALBI has two maintainers with equal say: **@zzafry** (Zafri) and **@mitbol22** (Adib). This guide is how both of us work, and how anyone joining later gets set up without asking for access. Read `SPEC.md` (what we build), `CLAUDE.md` (the rules) and `tasks/plan.md` (the task list, the order, and how to claim or take over a task) first.

## Access

- Both maintainers are **Admins** on `github.com/zzafry/qalbi`: push branches, open, review and merge PRs, and manage repo settings. A later contributor gets Write access and the same flow.
- **No preview links:** Vercel builds only `main` (`vercel.json`). You test every change on your own laptop first (see "Every change").
- **Production deploys** happen when a PR is merged into `main`. `main` is protected: you need a PR, and the `check` CI must be green. No approval is required, so you can merge your own PR once CI passes. Ask the other maintainer to review anything risky (auth, passports, schema).

The Vercel project sits on Zafri's Hobby account, which can't add members, so Vercel env var changes go through him. The Neon project is shared with both maintainers. Day-to-day work never needs either: you develop against Postgres on your own laptop.

## One-time setup

1. Install Node 24 (`nvm install`, reads `.nvmrc`) and enable pnpm: `corepack enable`.
2. Install Postgres and create the local database (macOS, Homebrew):
   ```bash
   brew install postgresql@17 && brew services start postgresql@17
   /opt/homebrew/opt/postgresql@17/bin/createuser -s qalbi
   /opt/homebrew/opt/postgresql@17/bin/psql -d postgres -c "alter user qalbi password 'qalbi'"
   /opt/homebrew/opt/postgresql@17/bin/createdb -O qalbi qalbi
   ```
3. Clone and configure:
   ```bash
   git clone https://github.com/zzafry/qalbi.git && cd qalbi
   cp .env.example .env.local
   ```
   Fill in `.env.local`:
   - `DATABASE_URL` and `DATABASE_URL_UNPOOLED`: already filled in for the local database above
   - `BETTER_AUTH_SECRET`: output of `openssl rand -base64 32`
   - `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL`: `http://localhost:3000`
   - `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (at least 12 characters): your local admin login
4. Install, set up the database and run:
   ```bash
   pnpm install
   pnpm db:deploy    # creates the tables in your local database
   pnpm db:seed      # the module's topics, draft checklist, and your local admin
   pnpm dev          # http://localhost:3000
   ```

> Until tasks 1.1 and 1.2 in `tasks/plan.md` are merged, `main` still runs on Supabase and npm, so the setup above only works after that. Check the "Order and dependencies" table before picking a task.

## Every change

```bash
git switch main && git pull
git switch -c feat/<short-name>          # or fix/, chore/, docs/
# ...work...
pnpm dev                                 # test every screen you changed, locally
pnpm check && pnpm build                 # must pass
git commit -m "feat: <what changed>"     # conventional commits
git push -u origin feat/<short-name>
gh pr create --fill                      # or open the PR on GitHub
```

- One task from `tasks/plan.md` per PR, ideally under about 400 changed lines. Put the task number in the title, open it as a draft as soon as you start, and keep the Done / Next / Blocked note current so the other can take over (see "How we work" in the plan).
- Schema change? Run `pnpm db:migrate --name <change>` and commit the migration in the same PR. Test it locally; the Vercel build applies it to `production` after merge.
- New dependency or version bump? Say so in the PR description and wait for the other maintainer's OK.
- Test locally before you merge: merging deploys straight to the live site. Check phone width (360px; or open `pnpm dev --hostname 0.0.0.0` on a phone on the same Wi-Fi via your laptop's IP) and, for Learn/Listen, a big screen. Say in the PR what you tested.

## Rules that matter most

- Never commit `.env*` files or anything from `references/` (both gitignored). GitHub push protection blocks known secret formats.
- Children's data is private (PDPA, minors). Never log names or passport tokens. Never use real children's data locally; use the seed or made-up names.
- No fake Qur'an examples. Every ▶ button points at a real surah:ayah.
- Don't build the Blind Mouse game logic until the rules are confirmed.

## Getting the proposal documents

`references/` holds the proposal and module drafts. They aren't in git because they contain committee names, student IDs and contact details. Ask a maintainer to share them privately.
