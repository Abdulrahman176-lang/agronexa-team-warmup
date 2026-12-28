/*
# Prevent duplicate task titles per user

1. Plain-English explanation
Adds a simple database rule so the same signed-in user cannot save two tasks
with exactly the same title (ignoring letter case and extra spaces). Different
users are unaffected — each user's titles are checked separately. Existing
tasks are untouched.

2. New Tables
- None.
3. Modified Tables
- `tasks`: adds a unique index on (user_id, lower(trim(title))).
4. Security
- None. RLS and all policies remain exactly as they were.
5. Important Notes
- This is the database-level enforcement behind the app's "duplicate task"
  validation. Safe to re-run (uses IF NOT EXISTS).
*/

CREATE UNIQUE INDEX IF NOT EXISTS idx_tasks_user_title_unique
ON tasks (user_id, lower(trim(title)));
