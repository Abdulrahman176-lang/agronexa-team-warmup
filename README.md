# agronexa-team-warmup

ATF AI Challenge Team Warmup – To-Do List Web App with User Authentication

**AgroNexa Task Manager** — a modern task management platform where users create accounts, log in securely, and manage personal tasks with a clean, responsive dashboard. Built with React, TypeScript, Vite, Tailwind CSS, and Supabase (Postgres) for authentication and persistent storage.

## Features

- **User authentication** — registration with name/email/password, strong password validation, secure login/logout, persistent sessions. Every user can only access their own tasks (enforced by database row-level security).
- **Dashboard** — welcome message, total/open/completed task counts, progress percentage bar, recent tasks.
- **Task management** — create, edit, and delete tasks (delete requires confirmation); set due dates and priority (Low/Medium/High); mark complete and reopen; view by status (All/Open/Completed); search and filter tasks.
- **Real database** — Supabase Postgres with a `tasks` table scoped to the authenticated user via row-level security policies.
- **UI** — modern SaaS dashboard, mobile-first responsive, green/white/dark-green palette, loading/empty/error states, accessible forms and buttons.

## Tech Stack

- React 18 + TypeScript + Vite
- Tailwind CSS + lucide-react icons
- Supabase (auth + Postgres database)

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project (database + auth)

### Setup

1. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

   These values come from your Supabase project settings (API section). Only the public anon key is used in the frontend — no secrets are stored in code.

3. Apply the database migrations from `supabase/migrations/` to your Supabase project (they create the `tasks` table with row-level security policies and grants).

4. Run the app:

   ```bash
   npm run dev
   ```

### Build

```bash
npm run build
```

## Demo Account

A working demo/evaluator account is provisioned and pre-populated with both open and completed tasks. For security, the sign-in credentials are **not** published in this repository — they will be provided privately to ATF. The account remains fully active and can be used to evaluate every feature, including open and completed task views.

## Project Structure

```
src/
  components/   # Reusable UI (task card, forms, dialogs)
  context/      # Auth context and session handling
  lib/          # Supabase client, task data layer, validation, types
  pages/        # Landing, auth, and dashboard pages
supabase/
  migrations/   # SQL schema + row-level security policies
```

## Security

- Row-level security (RLS) is enabled on the `tasks` table; every policy is scoped to `auth.uid() = user_id`, so users can never read, modify, or delete another user's tasks.
- Anonymous access to the tasks table is fully revoked; all operations require an authenticated session.
- No API keys or secrets are exposed in the frontend code.
