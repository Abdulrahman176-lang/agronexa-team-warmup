/*
# Create tasks table (multi-user, owner-scoped)

1. Plain-English explanation
This creates the tasks table for the AgroNexa Task Manager app. Every registered
user manages their own private to-do items. Each task row belongs to exactly one
user, and the database enforces that a user can only ever see, change, or remove
their own tasks — even if two users had the same app open side by side.

2. New Tables
- `tasks`
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to the signed-in user, links to auth.users)
  - `title` (text, not null — the task name)
  - `description` (text, nullable — extra detail about the task)
  - `due_date` (date, nullable — the day the task is due)
  - `priority` (text, not null, default 'medium' — one of 'low', 'medium', 'high')
  - `status` (text, not null, default 'open' — one of 'open', 'completed')
  - `created_at` (timestamp, default now)
  - `updated_at` (timestamp, default now, refreshed automatically on change)
3. Modified Tables
- None.
4. Security
- Enable Row Level Security (RLS) on `tasks` so the table is locked down by default.
- Four separate policies for select / insert / update / delete, each scoped to
  `authenticated` only, each requiring `auth.uid() = user_id` so users can only
  ever touch their own rows.
- Grant SELECT, INSERT, UPDATE, DELETE on `tasks` to `authenticated` only — the
  app requires sign-in, so anonymous visitors get no access at all.
5. Important Notes
- The `user_id` default of `auth.uid()` means the frontend never needs to send
  the owner id — the database fills it in from the signed-in session.
- A trigger keeps `updated_at` accurate whenever a task is edited.
- A CHECK constraint keeps `priority` and `status` to their allowed values.
- Indexes on `user_id` and `status` keep per-user task listing fast.
*/

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  due_date date,
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'completed')),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user_status ON tasks(user_id, status);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO authenticated;

DROP POLICY IF EXISTS "Users can view own tasks" ON tasks;
CREATE POLICY "Users can view own tasks"
ON tasks FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own tasks" ON tasks;
CREATE POLICY "Users can create own tasks"
ON tasks FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own tasks" ON tasks;
CREATE POLICY "Users can update own tasks"
ON tasks FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own tasks" ON tasks;
CREATE POLICY "Users can delete own tasks"
ON tasks FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tasks_set_updated_at ON tasks;
CREATE TRIGGER tasks_set_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
