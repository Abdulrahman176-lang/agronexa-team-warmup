/*
# Revoke anon access to tasks

1. Plain-English explanation
The app requires sign-in, so anonymous (signed-out) visitors should have no direct
access to the tasks table. This removes all table privileges from the anon role so
only signed-in users can reach tasks, matching the RLS policies.

2. Modified Tables
- `tasks`: privileges revoked from `anon` (no columns or data changed).
3. Security
- REVOKE ALL on tasks FROM anon; authenticated retains its CRUD grants.
4. Important Notes
- RLS remains enabled; this only tightens the outer privilege layer.
*/

REVOKE ALL ON public.tasks FROM anon;
