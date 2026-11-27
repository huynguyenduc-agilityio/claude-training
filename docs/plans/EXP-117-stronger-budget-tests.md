# EXP-117: Make the project budget tests able to catch the bugs they name

## Goal

Strengthen six project budget tests found weak in the Day 15 cross-review
(`docs/tickets/EXP-117.md`, scenarios 1 to 6). Tests, the test helper `fakeApi.ts` and the test
matrix change; product code does not.

## Steps

Questions: none. This ticket is unusual: the tests already pass, so "red first" means proving each
strengthened test fails against a deliberately broken copy of the code, then passes against the real
code. The broken copies are temporary and never committed.

1. **Branch.** `git pull`, then branch `test/exp-117-stronger-budget-tests` from `main`.
2. **Baseline.** `pnpm test`: server 304, web 94 pass.
3. **Scenario 1 (F-01):** in `ProjectBudgetsSection.test.tsx`, give the F-01 test projects in the
   order `support-bot`, `B`, `a` and expect exactly that order. Prove: temporarily sort rows by name in
   `ProjectBudgetsSection.tsx`; the test fails; revert.
4. **Scenario 2 (B-14):** in `ProjectBudgetBanners.test.tsx`, use `ratio: 0.8199, percent: 79` and
   expect `(79%)`. Prove: temporarily print `Math.floor(ratio * 100)`; the test fails; revert. Update
   test-matrix row B-14 (81 becomes 79).
5. **Scenario 3 (shared repository):** in `usage.routes.test.ts`, build a fresh repository and app in
   `beforeEach`, and remove the "Kept last" comment. Prove: move the EXP-115 tests above the EXP-106
   test; the file still passes (before the change, that move made EXP-106 fail).
6. **Scenario 4 (spies):** in `project-budget.routes.test.ts`, add `afterEach(() => vi.restoreAllMocks())`
   and drop the trailing `mockRestore()` calls. Prove: make the A-20 assertion fail on purpose and
   check that a later test's `console.error` output is visible; revert.
7. **Scenario 5 (fake API):** in `fakeApi.ts`, a `PUT` or `DELETE` on `/api/project-budgets/<x>` with
   no `mutation` handler throws `Unexpected mutation: <method> <url>`. The PUT replies in
   `ProjectBudgetsSection.test.tsx` and `App.test.tsx` return the budget that was sent. Prove: one
   test without `mutation` that sends a PUT now fails with that message (checked, not committed).
8. **Scenario 6 (C4):** in A-25, also `DELETE` each encoded name; expect 204 and budget `null`.
   Prove: temporarily break `delete('/:project')` decoding; the test fails; revert.
9. **Docs:** test-matrix rows F-01 and B-14; ticket Repro section lists each "prove" result.
10. **Checks:** `pnpm test` (counts equal or higher), `pnpm typecheck`, `git diff --stat` shows no
    product file.
11. **Ship:** the user runs `/ship-ticket EXP-117`; I open the MR and merge when GitLab says it is
    mergeable.

## Files to change

- `app/web/src/features/budget/ProjectBudgetsSection.test.tsx`
- `app/web/src/features/budget/ProjectBudgetBanners.test.tsx`
- `app/web/src/App.test.tsx` (PUT replies only)
- `app/web/src/test/fakeApi.ts`
- `app/server/src/features/usage/usage.routes.test.ts`
- `app/server/src/features/budget/project-budget.routes.test.ts`
- `docs/capstone/project-budgets/test-matrix.md` (F-01, B-14)
- `docs/tickets/EXP-117.md` (Repro), `docs/tickets/README.md` (status Done)

## How to verify

- Each of the six "prove" steps is shown: fails against the broken copy, passes against the real code.
- `pnpm test` passes with server at least 304 and web at least 94; `pnpm typecheck` passes.
- `git diff main --stat` lists only the files above; no file under `app/*/src` outside tests and
  `test/` changes.
