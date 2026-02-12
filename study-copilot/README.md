# Study Copilot

> See the [root README](../README.md) for the full project overview.

A focus-session dashboard with Pomodoro timer, tasks, and session notes. Built with Next.js, TypeScript, Tailwind, shadcn/ui, Prisma, and PostgreSQL (Neon).

![Dashboard](./Homepage.png)

## Key Features

- **Pomodoro Timer** — Presets 25/5, 50/10, or custom durations. Start, pause, skip, reset. State persists across refresh.
- **Tasks** — CRUD with status (todo/doing/done) and priority. Quick add via command bar.
- **Session Notes** — Notes tied to the active session; saved with completed sessions in history.
- **Focus Music Links** — Store up to 3 Apple Music playlist URLs in Settings. Open in a new tab during sessions (no in-app playback).
- **Command Bar** — Type or speak commands: `start 25`, `add task finish hw`, `open playlist 1`. Ctrl+K to focus.
- **Voice Input** — Web Speech API when available (Chrome/Edge); falls back to typed commands.

## Tech Stack

- Next.js 14 (App Router) · React · TypeScript
- Tailwind CSS · shadcn/ui
- Prisma · PostgreSQL (Neon)
- Zustand · React Hook Form · Zod

## How It Works

- Completed timer sessions are saved to the database with duration, breaks, timestamps, label, and notes.
- Tasks support full CRUD; filter by status and priority.
- Notes written during a session are stored with the session record and viewable in Session History.
- Apple Music playlist links open in a new browser tab; the app does not play audio.
- Command bar examples: `start 25`, `add task read chapter 3`, `open playlist 1`.

## Local Setup

### 1. Install

```bash
cd study-copilot
npm install
```

### 2. Configure

Copy `.env.example` to `.env` and set `DATABASE_URL` with your PostgreSQL connection string (e.g. Neon Direct connection):

```bash
cp .env.example .env
```

Edit `DATABASE_URL` in `.env`:

```
DATABASE_URL="postgresql://user:pass@host:5432/dbname?schema=public"
```

### 3. Migrate & Run

```bash
npx prisma migrate dev --name init
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Common Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (runs preflight check for DATABASE_URL) |
| `npm run build` | Production build |
| `npx prisma migrate dev --name <name>` | Create and apply migration |
| `npm run db:seed` | Seed database (optional) |

## Deployment (Vercel + Neon)

1. Push to GitHub and import the project in [Vercel](https://vercel.com).
2. Add `DATABASE_URL` in Environment Variables (use Neon Pooled connection for serverless).
3. Deploy. `postinstall` runs `prisma generate`.

Apply migrations to production:

```bash
DATABASE_URL="<production-url>" npx prisma migrate deploy
```

## Roadmap

- Optional notification sound on session complete
- Dark mode toggle
- Export session history
