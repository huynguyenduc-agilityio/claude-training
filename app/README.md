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

Railway no longer reads config files (Config as Code) for new services, so every setting is entered in
the service's dashboard:

1. Create a Railway project from the GitHub repo. If Railway proposes one service per app folder
   (`web`, `server`), keep one service and delete the other.
2. In the service's **Settings**:

   | Setting | Value |
   |---|---|
   | Root Directory | empty (repo root) |
   | Build Command | `pnpm build` |
   | Start Command | `sh -c '[ -f "$DB_PATH" ] \|\| pnpm seed; pnpm start'` |
   | Healthcheck Path | `/api/health` |
   | Watch Paths | none |

3. In **Variables**, set `DB_PATH=/data/usage.db`. `APP_TIMEZONE` is optional (default
   `Asia/Ho_Chi_Minh`). No webhook variable is needed. Railway sets `PORT` itself; the API reads it
   when `API_PORT` is not set.
4. Attach a volume mounted at `/data`, so the data survives a redeploy.
5. Deploy, then **Settings > Networking > Generate Domain** with target port `8080`.

The start command runs `pnpm seed` only when the file at `DB_PATH` does not exist yet, then
`pnpm start`. The seed ends on 2026-10-19, so later months start empty.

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
