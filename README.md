# QALBI — Beyond the Pages

A website for the QALBI tajweed programme for primary school children at Pusat Akar Budi IIUM, Batu 11 (IIUM, Usrah in Action Section 90). On the day the committee projects the public **Learn** and **Listen** pages, facilitators record each child's progress on their phones, and every child takes home a printed **Learning Passport** with a QR code for parents.

> **Being rebuilt (Dec 2026)** for the new programme on Neon + Prisma + Better Auth. Until Steps 1–3 in `tasks/plan.md` land, the live site shows only an "updating" page.

## Read in this order

1. [`SPEC.md`](SPEC.md): who uses QALBI, every feature, and the decisions behind them.
2. [`CLAUDE.md`](CLAUDE.md): the stack and the rules for writing code here (people and AI agents).
3. [`tasks/plan.md`](tasks/plan.md): the task list, the order, and how to claim or take over a task.
4. [`CONTRIBUTING.md`](CONTRIBUTING.md): local setup and the branch → PR → merge flow.

## Run it locally

```bash
corepack enable
pnpm install
cp .env.example .env.local   # fill in (see CONTRIBUTING.md)
pnpm dev                     # http://localhost:3000
```


| Command       | What it does                                         |
| ------------- | ---------------------------------------------------- |
| `pnpm dev`    | Local dev server                                     |
| `pnpm check`  | Format check, lint, typecheck and tests (CI runs it) |
| `pnpm build`  | Production build                                     |
| `pnpm format` | Format every file with Prettier                      |

Stack: Next.js 16 (App Router, Cache Components) · TypeScript 6 · Tailwind CSS 4 · Postgres on Neon + Prisma 7 · Better Auth · Vitest · Vercel Hobby. Everything runs on free tiers.
