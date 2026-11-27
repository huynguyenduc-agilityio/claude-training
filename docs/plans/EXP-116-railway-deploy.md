# EXP-116: Deploy the tracker as one Railway service for the Day 15 demo

## Goal

Run the API and the built dashboard as one process on one port, so that Railway can host release
v1.0.0 for the Day 15 demo (`docs/tickets/EXP-116.md`, scenarios 1 to 6). The service is deleted after
the demo because the app has no login.

## Steps

Questions: none. Assumptions, shown here so the user can correct them:

- The dashboard has no client-side routes (one page), so no "any path gives index.html" fallback is
  needed. Only real files under `app/web/dist` are served, which keeps scenario 4 simple.
- Railway's builder (Railpack) keeps devDependencies at run time, so `tsx` is there for `pnpm start`.
  This is checked on the first deploy. If it is wrong, the fix is to move `tsx` from devDependencies to
  dependencies in `app/server/package.json` (no new package), and I ask before doing it.

1. **Branch.** `git pull`, then branch `feat/exp-116-railway-deploy` from `main`. No new dependency.
2. **Red first.** Add the tests below and show them failing.
3. **Config** (`config.ts`): `port` reads `API_PORT`, then `PORT`, then 4000. An invalid value still
   throws with the name of the variable it came from.
4. **Static files** (`app.ts`): new optional dep `webDistDir?: string`. When it is set, mount
   `express.static(webDistDir)` after the `/api` routers and before `handleErrors`. Unknown `/api`
   paths keep Express's 404.
5. **Entry** (`index.ts`): resolve `../../web/dist` from `import.meta.url`; pass it as `webDistDir`
   only when the folder exists. The log line also prints whether the dashboard is served.
6. **Scripts and Railway config:** root `package.json` gets `"start": "pnpm --filter server start"`.
   New `railway.json`: build command `pnpm build`, start command
   `sh -c '[ -f "$DB_PATH" ] || pnpm seed; pnpm start'`, health check `/api/health`, restart on failure.
7. **Docs:** a "Deploy (Railway)" section in `app/README.md`: the variables (`DB_PATH=/data/usage.db`,
   optional `APP_TIMEZONE`, no webhook), the volume at `/data`, the public domain, and "delete the
   service after the demo". Fill in the ticket's Repro section.
8. **Checks:** `pnpm test`, `pnpm typecheck`, then a local run of the production path (below).
9. **Ship:** the user runs `/ship-ticket EXP-116`; then I open the MR, merge when GitLab says it is
   mergeable, and push `main` to the GitHub mirror (Railway reads the mirror).
10. **Deploy (after merge, together with the user):** the user creates the Railway project from the
    GitHub repo `huynguyenduc-agilityio/claude-training`, adds a volume at `/data`, sets
    `DB_PATH=/data/usage.db` and generates a domain. I check `/api/health`, `/api/summary` and the
    dashboard on the public URL.

Tests:

| Scenario | Test |
|---|---|
| 1, 2 | `app.test.ts` (new, server): temp folder with `index.html` and `assets/app.js`; `GET /` gives the HTML, `GET /assets/app.js` gives 200 |
| 3, 4 | same file: `/api/health` gives `{"status":"ok"}`; `/api/does-not-exist` gives 404 and not the HTML |
| 5 | same file: no `webDistDir`; `/api/health` 200, `/` 404 |
| 6 | `config.test.ts` (new or existing): the three rows, plus `PORT=abc` throws naming `PORT` |

## Files to change

- `app/server/src/config.ts`, `app/server/src/app.ts`, `app/server/src/index.ts`
- `app/server/src/app.test.ts` (new), `app/server/src/config.test.ts` (new or extended)
- `package.json` (root `start` script), `railway.json` (new)
- `app/README.md`, `docs/tickets/EXP-116.md` (Repro), `docs/tickets/README.md` (status Done)

## How to verify

- `pnpm test` and `pnpm typecheck` pass; the new tests failed before the change.
- Local production run: `pnpm build`, then start with `API_PORT=4100` and `DB_PATH` set to a temp file.
  `GET http://localhost:4100/` returns the dashboard; `/api/health` returns ok; the browser shows the
  dashboard with no console errors.
- `pnpm dev` still serves the dashboard on 5173 with the proxy.
- After deploy: the public URL shows the dashboard; `/api/health` is ok; a record added through the
  form survives a redeploy (the volume works).
