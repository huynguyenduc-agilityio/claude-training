# AI Usage & Cost Tracker

The practice app used for every exercise. It records token usage of LLM calls per project and
model, prices them from a pricing table, and shows monthly totals, breakdowns and a budget
status. It runs fully offline: no API keys, no external services.

| Part | Stack | URL |
|---|---|---|
| `server/` | Node 22 + TypeScript, Express, SQLite (`node:sqlite`), Vitest | http://localhost:4000/api |
| `web/` | React + Vite | http://localhost:5173 |

## Quick start

Requirements: Node.js 22.13 or newer, pnpm 10. Run from the repo root:

```bash
pnpm install
pnpm dev
```

Open http://localhost:5173.

## Commands

Run from the repo root.

| Command | What it does |
|---|---|
| `pnpm dev` | Run API and web together with reload |
| `pnpm test` | Server unit tests (Vitest) |
| `pnpm typecheck` | Type-check server and web |
| `pnpm build` | Build the web app |

## Configuration

Copy `server/.env.example` to `server/.env` to change the API port, database path, time zone or
monthly budget. All values have defaults.

## Deploy (Railway)

One Railway service runs the API and the built dashboard on one port. The app has no login, so anyone
with the URL can read and add records: **delete the service right after the demo.**

1. Create a Railway project from the GitHub repo. `railway.json` sets the build command
   (`pnpm build`), the start command, the health check on `/api/health` and restart on failure.
2. Add a volume mounted at `/data`.
3. Set the variables:
   - `DB_PATH=/data/usage.db` (required, so the data survives a redeploy)
   - `APP_TIMEZONE` (optional, default `Asia/Ho_Chi_Minh`)
   - No webhook variable is needed. Railway sets `PORT` itself; the API reads it when `API_PORT` is not set.
4. Generate a public domain for the service.

The start command runs `pnpm seed` only when the file at `DB_PATH` does not exist yet, then `pnpm start`.
A redeploy keeps the records entered during the demo.

To try the production path locally, run `pnpm build`, start the API with `API_PORT=4100` and `DB_PATH`
set to a temporary file, and open http://localhost:4100/.

## API

| Endpoint | Description |
|---|---|
| `GET /api/health` | Health check |
| `GET /api/models` | Models with a known price |
| `GET /api/usage?month=YYYY-MM` | Records of a month with their cost and the month total |
| `POST /api/usage` | Add a usage record |
| `GET /api/summary?month=YYYY-MM` | Month total, breakdown by model and project, budget status |

## Layout

```
app/
├── server/
│   ├── data/pricing.json     # price per million tokens per model
│   ├── scripts/              # maintenance scripts
│   └── src/
│       ├── features/<name>/  # logic, routes, colocated *.test.ts
│       └── shared/           # database, time, money, errors
└── web/
    └── src/
        ├── features/<name>/  # React components
        └── shared/           # API client, formatting
```
