<!-- Title: the task number and what it does, e.g. "3.2 My group: attendance and status chips". -->

## Handover

Done:
Next:
Blocked:

## What changed

-

## Checklist

- [ ] One task from `tasks/plan.md` (ticked there), ideally under about 400 changed lines
- [ ] `pnpm check` and `pnpm build` pass
- [ ] Tested locally with `pnpm dev` (staff pages on a phone at 360px, Learn/Listen on a big screen). Merging deploys straight to the live site
- [ ] New text is in `src/lib/strings.ts` in both `ms` and `en`
- [ ] New pure logic in `src/lib/` has a unit test; a new Server Action is covered by the access tests
- [ ] Schema change? The migration is in this PR
- [ ] New dependency, version bump or env variable? Named here, and the other maintainer has OK'd it
- [ ] No children's names, passport tokens or secrets in code, logs, screenshots or test data

<!-- Ask the other maintainer to review anything touching auth, passports or the schema. -->
