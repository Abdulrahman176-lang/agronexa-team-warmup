/*
# Activity history, realtime sync, and search-path hardening

1. Plain-English explanation
This migration adds three backward-compatible improvements to the AgroNexa Task
Manager. Nothing existing changes; the demo account and all tasks are untouched.

- Activity history: a new `task_activity` table records what happened to each
  task (created, updated, completed, reopened, deleted). Each record belongs to
  exactly one user, and the database guarantees a user can only ever see their
  own activity log — the same owner-only rule already used for tasks.
- Live updates: the `tasks` and `task_activity` tables are added to the
  realtime publication so the app can refresh instantly when data changes
  (previously new tasks only appeared after a page refresh).
- Security hardening: the small helper function that keeps a task's "last
  updated" timestamp accurate now has a fixed, non-mutable search path,
  closing a database linter warning.

2. New Tables
- `task_activity`
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to the signed-in user, links to auth.users; deleted when the user is deleted)
  - `task_id` (uuid, nullable, links to tasks; set to null if that task is ever deleted)
  - `task_title` (text, not null — the task title at the time of the activity, kept so history survives task deletion)
  - `action` (text, not null — one of 'created', 'updated', 'completed', 'reopened', 'deleted')
  - `created_at` (timestamp, default now)

3. Modified Tables
- None. Existing tables keep all columns, rows, and policies.
- `tasks` and `task_activity` are added to the `supabase_realtime` publication (idempotent).

4. Security
- Row Level Security is ENABLED on `task_activity`.
- Four separate owner-scoped policies (select / insert / update / delete) for
  `authenticated` only, each requiring `auth.uid() = user_id`.
- Grants follow least privilege: SELECT, INSERT, UPDATE, DELETE on
  `task_activity` to `authenticated` only. All privileges on `task_activity`
  are revoked from `anon`. No `anon` policy exists, so anonymous visitors have
  no path to the data even if grants changed later.
- `set_updated_at` is recreated with a fixed `search_path` (public, pg_temp).

5. Important Notes
- RLS is enabled on `task_activity` BEFORE any policy is created, so the table
  is never exposed unprotected.
- The realtime publication change uses a DO block so re-running (or a rebuild
  on a fresh database where the publication already lists the table) is safe.
- No data is read from, written to, or removed from any existing table.
*/

CREATE TABLE IF NOT EXISTS task_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id uuid REFERENCES tasks(id) ON DELETE SET NULL,
  task_title text NOT NULL,
  action text NOT NULL CHECK (action IN ('created', 'updated', 'completed', 'reopened', 'deleted')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_task_activity_user_created ON task_activity(user_id, created_at DESC);

ALTER TABLE task_activity ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON task_activity TO authenticated;

REVOKE ALL ON public.task_activity FROM anon;

DROP POLICY IF EXISTS "Users can view own activity" ON task_activity;
CREATE POLICY "Users can view own activity"
ON task_activity FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own activity" ON task_activity;
CREATE POLICY "Users can create own activity"
ON task_activity FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own activity" ON task_activity;
CREATE POLICY "Users can update own activity"
ON task_activity FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own activity" ON task_activity;
CREATE POLICY "Users can delete own activity"
ON task_activity FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'tasks'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'task_activity'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE task_activity;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
