# SpotlightLocal

**Your Local Creator Marketplace** — a fullstack SaaS platform that connects small local businesses with nearby micro-creators (1,000–10,000 followers) for affordable, high-trust hyper-local marketing.

This is a working MVP, not a static landing page. Authentication, role-based dashboards, creator discovery, campaign applications, deals, mock escrow, AI content review, wallets, withdrawals, subscriptions and admin moderation are all connected to PostgreSQL.

> **Important:** Payments, escrow, withdrawals and subscriptions are **simulated** for development. AI feedback runs in **clearly labelled DEMO mode** unless `OPENAI_API_KEY` is configured. Never treat demo balances as real money.

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Demo accounts](#demo-accounts)
4. [Local development](#local-development)
5. [Environment variables](#environment-variables)
6. [Deploy with Neon + Vercel](#deploy-with-neon--vercel)
7. [Useful commands](#useful-commands)
8. [Project structure](#project-structure)
9. [API routes](#api-routes)
10. [Production checklist](#production-checklist)
11. [Troubleshooting](#troubleshooting)

---

## Features

### Public website
- Landing page, features, pricing and about pages
- Registration and login with role selection
- One-click client, creator and admin demo accounts

### Client (small business)
- Business profile with category, address, GPS coordinates and marketing goals
- Interactive creator map and list view
- 2–10 km discovery radius (5 km default) using the Haversine formula
- Smart creator ranking: distance, engagement, niche, rating, budget and availability
- Campaign creation with fixed, commission or hybrid payment models
- Application review, shortlisting, invitations and deal creation
- Mock escrow funding, content review, revisions and release
- Deal messaging, transaction history and subscription settings

### Creator (micro-influencer)
- Creator profile, social handles, niches, location, pricing and availability
- Campaign discovery, proposals and invitation responses
- Deliverable submission and AI content checker
- Wallet, earnings and Easypaisa / JazzCash / bank withdrawal requests

### Admin
- Platform overview and analytics
- User management and suspension
- Creator verification
- Campaign and deal monitoring
- Escrow/ledger monitoring
- Dispute resolution with mock refunds or releases
- Withdrawal approval queue
- AI moderation and configurable platform settings

---

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4** for styling
- **Drizzle ORM** + **PostgreSQL** (Neon serverless Postgres in production)
- **Server Actions and API Routes** for server-side database operations
- **Leaflet / React Leaflet** for maps
- **Recharts** for dashboard analytics
- **Lucide React** icons
- **bcryptjs** password hashing and database-backed session cookies
- **Zod** for validation

There is **no separate Express/Nest backend** and no MongoDB/Firebase dependency.

---

## Demo accounts

On a new database, click any demo button on `/login` or call `POST /api/v1/seed`. The seeder creates:

| Role | Email | Password |
|---|---|---|
| Client | `client@spotlightlocal.app` | `password123` |
| Creator | `creator@spotlightlocal.app` | `password123` |
| Admin | `admin@spotlightlocal.app` | `password123` |

The seed includes a business profile, 8 creators around Lahore, campaigns, applications, deals, a sample AI review and a platform subscription plan.

For a real production launch, set `ENABLE_DEMO_MODE=false` after testing and remove/replace these demo accounts.

---

## Local development

### Prerequisites

- **Node.js 20+** (Node 22 LTS recommended)
- **npm**
- A PostgreSQL database, either:
  - a free **Neon** database (recommended), or
  - local PostgreSQL 15+ with a database named `app_db`

### 1. Install dependencies

```bash
npm install
```

### 2. Create your environment file

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL=your_connection_string
DIRECT_URL=your_direct_connection_string
```

For local PostgreSQL, use:

```env
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
```

For Neon, use the **pooled** string for `DATABASE_URL` and the **direct** string for `DIRECT_URL`. See the deployment guide below.

### 3. Create the database tables

```bash
npx drizzle-kit push
```

This reads `src/db/schema.ts` and creates all tables, indexes, constraints and relationships. `drizzle.config.ts` uses `DIRECT_URL` when available, otherwise `DATABASE_URL`.

### 4. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Add demo data

Open [http://localhost:3000/login](http://localhost:3000/login) and click **Client demo**, or run:

```bash
curl -X POST http://localhost:3000/api/v1/seed
```

---

## Environment variables

| Variable | Required | Where | Purpose |
|---|---:|---|---|
| `DATABASE_URL` | Yes | Local + Vercel | PostgreSQL/Neon connection string used by the app. Prefer Neon's **pooled** URL on Vercel. |
| `DIRECT_URL` | Recommended | Local/migrations | Neon **direct** connection used by Drizzle Kit. Not required at runtime on Vercel. |
| `ENABLE_DEMO_MODE` | No | Local + Vercel | Defaults to enabled. Set to `false` to hide demo login buttons and disable `/api/v1/seed`. |
| `OPENAI_API_KEY` | No | Local + Vercel | Enables live AI content analysis. Without it, AI review is labelled demo/heuristic. |
| `OPENAI_MODEL` | No | Local + Vercel | Defaults to `gpt-4o-mini`. |

Never expose database credentials or secret API keys through `NEXT_PUBLIC_*` variables.

---

## Deploy with Neon + Vercel

For the complete step-by-step guide, read **[DEPLOYMENT.md](./DEPLOYMENT.md)**.

This is the easiest production setup: **Neon hosts PostgreSQL**, **Vercel hosts the Next.js app**. You do not need to run a separate server.

### Part A — Create a free Neon database

1. Go to [https://neon.tech](https://neon.tech) and sign up/sign in.
2. Click **New Project**.
3. Enter a project name, for example `spotlightlocal`.
4. Choose the region closest to your users (and ideally close to your Vercel region).
5. Keep the default PostgreSQL version and database name, then click **Create Project**.
6. On the project dashboard, click **Connect** (or **Connection Details**).
7. You will see a connection string similar to:

   ```text
   postgresql://neondb_owner:PASSWORD@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

8. Copy **two versions** of the connection string:
   - **Pooled connection** — the host contains `-pooler`, for example:

     ```text
     postgresql://neondb_owner:PASSWORD@ep-cool-name-123456-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
     ```

     Use this as `DATABASE_URL` on Vercel. Pooling is important for serverless functions.

   - **Direct connection** — the host does **not** contain `-pooler`:

     ```text
     postgresql://neondb_owner:PASSWORD@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
     ```

     Use this as `DIRECT_URL` when pushing the schema.

9. Keep the password private. If it is ever exposed, rotate it from the Neon dashboard.

> **Tip:** If the copied URL contains extra parameters such as `channel_binding=require`, keep the URL exactly as Neon provides it first. If your local `pg` client has trouble connecting, use the same URL with only `?sslmode=require` at the end.

### Part B — Push the project to GitHub

Vercel deploys from a Git repository.

1. Create a new empty repository on [GitHub](https://github.com/new). Do not add a README or `.gitignore` there because this project already has them.
2. In your project folder, run:

   ```bash
   git init
   git add .
   git commit -m "Initial SpotlightLocal MVP"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```

3. Confirm that `.env` is **not** visible in the GitHub repository. It is ignored by `.gitignore`.

### Part C — Create the tables in Neon

You can do this from your computer before or after the Vercel deployment.

1. In your local project, copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

2. Set both values:

   ```env
   DATABASE_URL=postgresql://...-pooler.../neondb?sslmode=require
   DIRECT_URL=postgresql://...direct.../neondb?sslmode=require
   ```

3. Install dependencies and push the Drizzle schema:

   ```bash
   npm install
   npx drizzle-kit push
   ```

4. You should see `Changes applied`. In the Neon dashboard, open **Tables** and confirm tables such as `users`, `creator_profiles`, `campaigns`, `deals`, `wallets`, `ai_reviews` and `withdrawal_requests` exist.

> You do **not** need to run Drizzle commands on every Vercel deployment. Run them only when the schema changes.

### Part D — Create the Vercel project

1. Go to [https://vercel.com](https://vercel.com) and sign up/sign in with GitHub.
2. Click **Add New… → Project**.
3. Find your GitHub repository and click **Import**.
4. Vercel should detect **Next.js** automatically. Keep:
   - **Framework Preset:** Next.js
   - **Root Directory:** `./`
   - **Build Command:** `next build` (default)
   - **Output Directory:** default
   - **Install Command:** default
5. Expand **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | Your Neon **pooled** connection string |
   | `ENABLE_DEMO_MODE` | `true` for evaluation, `false` for real production |
   | `OPENAI_API_KEY` | Optional — leave unset to use labelled demo AI |

   You do **not** need `DIRECT_URL` on Vercel for normal runtime.

6. Click **Deploy**.
7. Wait for the build to finish. Vercel will give you a URL such as:

   ```text
   https://spotlightlocal.vercel.app
   ```

### Part E — Seed and verify the deployed app

1. Visit:

   ```text
   https://YOUR-APP.vercel.app/api/health
   ```

   You should see:

   ```json
   {"ok":true}
   ```

   If you see `{"ok":false}`, check `DATABASE_URL` in Vercel and redeploy.

2. Open:

   ```text
   https://YOUR-APP.vercel.app/login
   ```

3. Click **Client demo** to create demo records automatically, then explore the dashboard.

   Alternatively, seed with:

   ```bash
   curl -X POST https://YOUR-APP.vercel.app/api/v1/seed
   ```

4. Test the main vertical slice:
   - Sign in as the client and open **Discover creators**.
   - Confirm creators appear within the 5 km radius on the map/list.
   - Create a campaign.
   - Sign in as the creator in another browser/incognito window and apply.
   - Accept the application as the client and create a deal.
   - Fund mock escrow, submit content, run the AI checker and approve.
   - Confirm the creator wallet shows simulated earnings.
   - Request a withdrawal and process it from the admin account.

### Part F — Optional custom domain

1. In Vercel, open your project → **Settings → Domains**.
2. Add your domain, for example `spotlightlocal.com`.
3. Follow Vercel's DNS instructions at your domain registrar.
4. Vercel provisions HTTPS automatically.

### Part G — Deploying future changes

```bash
git add .
git commit -m "Describe your change"
git push
```

Vercel automatically builds and deploys the new commit. If you changed `src/db/schema.ts`, run `npx drizzle-kit push` against Neon before or immediately after deploying the code.

---

## Useful commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start local development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production build locally |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run lint` | Run ESLint |
| `npx drizzle-kit push` | Apply the current schema directly to the database |
| `npx drizzle-kit generate` | Generate versioned SQL migration files in `drizzle/` |
| `npx drizzle-kit migrate` | Apply generated migrations |
| `npx drizzle-kit studio` | Open Drizzle Studio to inspect data |

For a long-lived production project, prefer `drizzle-kit generate` + reviewed migrations over frequent `push` commands.

---

## Project structure

```text
src/
  app/
    page.tsx                  Public landing page
    login/ register/          Authentication pages
    client/                   Client dashboard, discovery, campaigns, deals
    creator/                  Creator dashboard, applications, wallet, AI checker
    admin/                    Admin monitoring and moderation
    api/
      health/                 Health check (database connectivity)
      auth/me/                Current session user
      ai/                     AI review endpoint
      v1/[resource]/          REST-style resources and demo seed
  components/
    ui.tsx                    Buttons, cards, inputs, badges, stats, empty states
    shell.tsx                 Navbar, footer, dashboard sidebar and notifications
    map-loader.tsx            Client-only Leaflet map loader
    map-inner.tsx             Leaflet map implementation
    ai-checker.tsx            AI review form and results dashboard
    deal-components.tsx       Timeline, messaging, submissions and approvals
    ...                       Forms, cards, charts and tables
  context/AuthContext.tsx     React Context for shared auth state
  db/
    index.ts                  Server-only PostgreSQL pool + Drizzle client
    schema.ts                 Tables, relationships, indexes and types
  lib/
    auth.ts                   Sessions, password/session helpers, role guards
    auth-actions.ts           Registration, login, profile and subscription actions
    campaign-actions.ts       Campaigns, applications and invitations
    deal-actions.ts           Atomic mock escrow and deal workflow
    wallet-actions.ts         Demo top-ups and withdrawal processing
    admin-actions.ts          Verification, disputes and platform settings
    ai.ts                     Live AI integration + labelled heuristic demo
    seed.ts                   Development/demo data seeder
    utils.ts                  Haversine distance, ranking and formatting
```

---

## API routes

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/health` | Returns `{ ok: true }` when the database responds |
| `GET` | `/api/auth/me` | Returns the current session user |
| `POST` | `/api/ai` | Runs an AI/demo content review and stores the result |
| `GET` | `/api/ai` | Returns the current user's recent AI reviews |
| `GET` | `/api/v1/creators?lat=&lng=&radius=` | Nearby creators with distance and match score |
| `GET` | `/api/v1/campaigns` | Role-aware campaign listing |
| `GET` | `/api/v1/applications` | Role-aware applications |
| `GET` | `/api/v1/deals` | Role-aware deals |
| `GET` | `/api/v1/wallet` | Current mock wallet |
| `GET` | `/api/v1/notifications` | Current user notifications |
| `POST` | `/api/v1/seed` | Seed demo data (disabled when `ENABLE_DEMO_MODE=false`) |

Most mutations use Next.js **Server Actions** rather than public API endpoints.

---

## Production checklist

Before using SpotlightLocal with real users:

- [ ] Set `ENABLE_DEMO_MODE=false` in Vercel and redeploy.
- [ ] Remove or replace seeded demo users and their known password.
- [ ] Rotate the Neon database password if it was ever shared.
- [ ] Replace mock escrow/wallet logic with a real, compliant payment provider.
- [ ] Add email verification, password reset and rate limiting.
- [ ] Configure private media storage instead of local-only file selection.
- [ ] Review admin authorization on every mutation.
- [ ] Add backup/restore and monitoring in Neon and Vercel.
- [ ] Replace `drizzle-kit push` with reviewed migration files.
- [ ] Add a privacy policy, terms and creator/business agreements.

---

## Troubleshooting

### `DATABASE_URL is required`

Vercel does not have the variable, or it was added after the build. Add it under **Project → Settings → Environment Variables**, then redeploy. Ensure it is enabled for the **Production** environment.

### `/api/health` returns `{"ok":false}`

- Check the Vercel **Functions/Runtime logs**.
- Confirm the Neon project is active and not suspended.
- Use the **pooled** Neon URL for `DATABASE_URL`.
- Ensure the URL ends with `?sslmode=require`.
- If using a free Neon project, the first request may wake the compute; retry after a few seconds.

### `relation "users" does not exist`

The schema was not pushed to the same database your app is using. Put the Neon **direct** URL in `DIRECT_URL` and run:

```bash
npx drizzle-kit push
```

Then verify the tables in Neon's **Tables** view.

### `password authentication failed`

Copy the connection string again from Neon. Avoid manually editing the username/password. If the password contains special characters, use Neon's copy button so they are URL-encoded correctly.

### `too many connections` or connection timeouts on Vercel

- Use the `-pooler` hostname in `DATABASE_URL`.
- Do not switch the app to the Edge runtime; this project uses the Node.js runtime and `pg`.
- Keep the pool size small (the included configuration uses `max: 5`).
- Use `DIRECT_URL` only for migrations, not for the deployed app.

### Demo buttons are missing or seeding returns 403

`ENABLE_DEMO_MODE` is set to `false`. Set it to `true` and redeploy if you intentionally want demo access.

### The map is blank

Leaflet loads map tiles from OpenStreetMap and needs browser internet access. Check the browser console for network errors. No API key is required for the default tiles.

### A new registration does not appear in creator discovery

The creator must complete `/creator/profile`, including latitude, longitude, niches and pricing. Distance is calculated from the business profile's GPS coordinates, so complete `/client/profile` too.

---

## License

This project is provided as an MVP starter. Add your own license before distributing it.