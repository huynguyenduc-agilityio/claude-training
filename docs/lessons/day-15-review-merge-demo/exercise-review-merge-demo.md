# Exercise: review, merge and ship the project budgets capstone

Day 15 run on this repo, 2026-11-20 to 2026-11-27, by one person playing every role. The input was
the capstone on `main` at `a50af9f`: EXP-112 (!27), EXP-113 (!26), EXP-114 (!28), EXP-115 (!31).

**Differences from the course:**

- **Review after merge.** The capstone was already merged on Days 13 and 14, so the cross-review
  conclusions were posted as notes on the merged MRs instead of blocking open ones.
- **Reviewers were subagents.** One person, so the dev, QA and BA reviews ran as read-only subagents
  with role briefs; the owner concluded on every finding.
- **Demo skipped for now.** The owner chose to postpone the 10-minute demo; the Railway service stays
  up until it happens.
- **Remote Control, not Dispatch.** Both parts were done from the phone: steering on 2026-11-27 and
  approving a permission prompt on 2026-11-30.
- The course does not mention tickets, plans, `/ship-ticket` or lessons; those follow the repo's
  conventions.

## Decisions before the work

| Question | Answer |
|---|---|
| Where cross-review conclusions go | Notes on the merged MRs !26, !27, !28, !31 |
| Deploy target | Railway trial, one service, through ticket EXP-116; delete it after the demo |
| Gaps from the review | One test-only ticket, EXP-117, for six test findings |
| Release | Annotated tag `v1.0.0` on GitLab and GitHub, plus a GitLab Release |
| Retro | GitLab issues assigned to the owner |
| Pre-approved | Commit, push, MR, merge on GitLab after the owner's `/ship-ticket`; push `main` and the tag to GitHub; post the review notes; create retro issues |

## Cross-review

`pnpm test` on `main`: server 304, web 94.

| Review | Result | Owner's conclusion |
|---|---|---|
| BA on the running app | Every EXP-112 and EXP-115 API scenario passes; EXP-113 and EXP-114 checked in the dashboard, pass | Three unclear points, not defects: exact spend cannot be set through the API, names differing only in case are separate projects, an empty project name gives Express's HTML 404 |
| QA on MR !27 | C1 in-memory default store, C2 `%E0%A4%A` gives 500, C3 old `.`/`..` records listed, C4 no DELETE test for encoded names | C1 by design, C2 allowed by the ticket, C3 accepted in EXP-115, C4 a test gap |
| Dev on QA's tests | 6 findings: F-01 order test cannot fail, B-14 does not prove the API percent, shared repository in `usage.routes.test.ts`, spies restored after assertions, `fakeApi.ts` mutation fallthrough, real clock at month boundaries | First five plus C4 go to EXP-117; the clock finding stays a note (low risk) |

The BA's run left test records in the local database; `pnpm seed` reset it.

## EXP-116: deploy

[EXP-116](../../tickets/EXP-116.md): the API serves `app/web/dist` after the `/api` routes, the port
comes from `API_PORT`, then `PORT`, then 4000, and the root has `pnpm start`. Five new tests failed
first; then server 315 and web 94 passed. MR
[!34](https://gitlab.asoft-python.com/huy.nguyenduc/claude-training/-/merge_requests/34).

On Railway, `railway.json` was ignored (Config as Code is closed to new services), so the settings
were entered in the dashboard: empty root directory, build `pnpm build`, start
`sh -c '[ -f "$DB_PATH" ] || pnpm seed; pnpm start'`, health check `/api/health`,
`DB_PATH=/data/usage.db`, a volume at `/data`, domain on port 8080. The docs were corrected and
`railway.json` removed in MR
[!36](https://gitlab.asoft-python.com/huy.nguyenduc/claude-training/-/merge_requests/36).

Checks on the public URL: `/api/health` ok, dashboard with no console errors, October has 223 records
($14.63). From the phone, a record (id 891) was added, the service redeployed, and the record read
back: the volume keeps data.

## Remote Control

With `/rc` on, the phone steered the session on 2026-11-27 (add a record, redeploy, read it back). On
2026-11-30 the approval part was done: the session was switched to Manual mode, and the phone asked for
a command that is not on the allow list (`pnpm --filter server exec vitest run
src/features/usage/cost.test.ts`, 8 tests pass). The first try with `pnpm test` showed no prompt,
because `.claude/settings.local.json` already allows `Bash(pnpm test *)`. On the phone, "Always allow"
was picked by mistake instead of "Allow"; no settings file holds the rule, so it appears to last only
for that session.

## EXP-117: stronger tests

[EXP-117](../../tickets/EXP-117.md), MR
[!35](https://gitlab.asoft-python.com/huy.nguyenduc/claude-training/-/merge_requests/35). Tests,
`fakeApi.ts` and two test-matrix rows only. Each change was proved against a temporary broken copy:

| Scenario | Broken copy | Result |
|---|---|---|
| F-01 order | Rows sorted by name | Failed: `[ 'a', 'B', 'support-bot' ]` vs `[ 'support-bot', 'B', 'a' ]` |
| B-14 percent | Banner prints `Math.floor(ratio * 100)` | Failed: no `(79%)` |
| Shared repository | Old file, random order, seeds 1 to 5 | Old failed every time (2 to 7 of 17); new passed 17/17 |
| Spies | A-20 forced to fail | Old left `console.error` mocked; new restored it |
| Fake API | PUT without a `mutation` handler | Now throws `Unexpected mutation` |
| C4 DELETE | Route keeps the encoded name | Failed: budget not null |

The first proof of the shared-repository fix, written by a subagent, duplicated a test and proved
nothing; the random-order run replaced it.

The two tickets ran in parallel worktrees with Sonnet subagents. The EXP-116 branch added both backlog
rows; EXP-117 was rebased on `main` after !34 to mark its row Done.

## Release

Tag `v1.0.0` on `8d94068`, pushed to GitLab and GitHub;
[GitLab Release](https://gitlab.asoft-python.com/huy.nguyenduc/claude-training/-/releases/v1.0.0) with
what is new, what to know, what changed since the Day 14 notes, how it was checked, and seven MRs.

## Retro

GitLab issues #1 to #6, all owned by the owner: test-strength checks in the review-checklist skill,
"red first" for test-only tickets, backlog rows in parallel branches, opening MRs with `glab api` on
Windows, blocking the glab token file in the hook, and a post-deploy check.

## Playbook

"How I work with Claude", a Claude Doc: context, favorite workflows, prompts I reuse, guardrails, how
I check Claude's work, lessons.

## Left

- The 10-minute demo, then delete the Railway service.
- Share the playbook, tick the Days 3, 6 and 11 checklists, mark Day 15 complete.

## Answers to the self-check

1. The fixture: if it is already in the order the code would produce anyway, the test cannot tell
   "keeps the API order" from "sorts by name". Feed an order the code would never choose.
2. The tests already pass, so there is no red run. Break the product code on purpose (or shuffle the
   test order) and show the test failing, then revert.
3. The tag marks what was released; docs fixed after it are not in the release.
4. Add a record, redeploy, read it back. The seed writes the same rows every time, so seeing them does
   not tell kept data from reseeded data.
5. A concrete change, the evidence that led to it, a "done when", and a named owner.
