# Day 15: review, merge, demo (final checkpoint)

Course: [Day 15](https://dojo.agilityio.dev/schedule/day-15.html), the last capstone day, for every
role. Morning: cross-review across roles, then merge, tag a release, deploy, and steer a session from
a phone with Remote Control (or Dispatch). Afternoon: a 10-minute demo of the flow, a retro captured
as repo issues owned by named people, and a one-page personal "how I work with Claude" playbook shared
as an artifact. Final checkpoint: the capstone shipped end to end, and every person's track checklists
(Days 3, 6 and 11) green.

The point of the day: shipping is a team result. Each role checks another role's work, the release is
tagged and running somewhere real, and what the team learned becomes rules in the repo, not memories.

## Roles

| Role | Does | Produces |
|---|---|---|
| Developer | Reviews QA's test code: can each test fail when the behavior it names breaks? | Findings with file:line |
| QA | Reviews a developer MR against the ticket and the tests | Findings, criterion-to-test map |
| BA | Checks merged behavior against the acceptance criteria on the running app | Pass/fail per scenario; gaps become same-day tickets |
| Lead / release owner | Concludes on every finding, merges, tags, deploys, runs the retro | Release, retro issues |
| Everyone | Demos the flow, writes a personal playbook | Demo, playbook artifact |

## Cross-review

- Give each role its own read-only reviewer (a subagent works) with a narrow brief: what to read, what
  not to touch, what to report. Running the reviews in parallel saves time; their reports are data.
- A developer reviewing tests asks one question per test: would it still pass if the code were broken
  in the obvious way? Patterns found on this repo: a fixture already in the expected order, a value
  that another formula also produces, tests sharing state, spies restored after assertions, a fake API
  that answers differently from the real one.
- QA reviewing a developer MR maps every acceptance criterion to the test that proves it, then lists
  what no test covers.
- The BA works on the running app, not on the code, and writes down what could not be checked (for
  example exact amounts the API cannot set).
- The lead sorts every finding into real defect, by design (an approved plan decided it), allowed by
  the ticket, or test gap. Only real defects and test gaps become tickets. Post the conclusions where
  the work was reviewed (here: notes on the merged MRs).

## Proving a test can fail

- "Red first" does not apply when the tests already pass. Prove each strengthened test instead:
  break the product code on purpose, see the test fail, revert. Never commit the broken copy.
- For tests that depend on their order, run the file in random order:
  `vitest run <file> --sequence.shuffle --sequence.seed=<n>` with a few seeds. The old file should fail,
  the new one pass every time.
- Changing an existing expected value is allowed only when the ticket says so and the owner approved
  it; say so in the MR.

## Tag, release, deploy

- Merge first, then tag the merge commit with an annotated tag (`git tag -a v1.0.0 -m …`), push it to
  every remote, and write release notes on the release page with the MRs it contains.
- Fix wrong docs before tagging: the tag freezes them.
- Deploy target here: one Railway service that serves the API and the built dashboard on one port,
  `PORT` read from the platform, SQLite on a volume. The app has no login, so the service is temporary.
- Platforms change: Railway no longer reads Config as Code (`railway.json`) for new services, so
  build command, start command and health check are set in the dashboard. Check that a config file is
  really read before documenting it.
- After a deploy, check the real thing: health endpoint, the page with no console errors, real data,
  and that data survives a redeploy (add a record, redeploy, read it back). A deterministic seed cannot
  prove persistence, because it gives the same rows every time.

## Remote Control

- `/rc` in the desktop session (typed by the user), then open the session from the Claude app on the
  phone, signed in to the same account. Remote Control only sees sessions of that account.
- The course asks to *approve and steer*: sending a task from the phone is steering; approving needs a
  task that triggers a permission prompt on the phone.
- In Auto mode, or for a command already on the allow list (`Bash(pnpm test *)` here), no prompt
  appears. Switch to Manual and ask for a command that is not allowed yet; pick "Allow", not "Always
  allow".
- Dispatch (phone-started Code sessions, push alerts) is listed for Pro/Max plans; Remote Control alone
  covers the demo.

## Retro and playbook

- A retro item is useful only when it names a concrete change (a CLAUDE.md rule, a skill, a hook, a
  checklist line), the evidence that led to it, and when it counts as done. Put each in an issue with
  an owner.
- The playbook is one page: context, favorite workflows, prompts you reuse, guardrails, how you check
  Claude's work, lessons. Specific beats general: quote real prompts and real incidents.

## Gotchas

- A GitLab personal access token expires; `glab` then answers `401 Token is expired`. Company tokens
  may not start with `glpat-`. Pasting into the interactive prompt failed several times because the
  clipboard was overwritten; a hidden `Read-Host -AsSecureString` piped to
  `glab auth login --stdin --insecure-storage` worked.
- `glab mr create --description "<markdown>"` failed on Windows with "Try --help"; creating the MR with
  `glab api --method POST …/merge_requests --input <json>` worked.
- Parallel tickets that both add a backlog row conflict; let one branch add all rows, and rebase the
  other before `/ship-ticket`.
- Claude in Chrome must be signed in to the same Claude account; when it is not, the built-in browser
  pane works, with the user signing in to the site there.
- A subagent's "proof" can be wrong (a reorder that duplicated a test). The main session reruns the
  checks and reads the diff.

## Self-check

1. A test checks "rows keep the API order" and passes. What do you look at to know whether it can fail?
2. Why can you not write a failing test first for a test-only ticket, and what do you do instead?
3. Why fix the deploy docs before the tag, not after?
4. How do you prove a volume keeps data across a redeploy, and why does the seed not prove it?
5. What makes a retro item worth an issue?
