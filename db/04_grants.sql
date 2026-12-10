-- Privileges for the API role.
--
-- WHY THIS EXISTS
-- Supabase's PostgREST connects as one of the project roles; the API tier
-- authenticates as service_role. Tables created by a role other than the one
-- Supabase's default privileges cover do NOT automatically grant access to
-- service_role, and the failure is silent until something actually queries
-- them. The symptom is:
--
--   code 42501, "permission denied for table Vehicle"
--
-- even though the table plainly exists and has rows. That is what this fixes.
--
-- Only service_role is granted. anon and authenticated get nothing, because
-- the browser never talks to Supabase directly - it goes through the API.
-- Combined with 03_rls.sql this means the public anon key can read nothing.
--
-- Safe to re-run.

grant usage on schema public to service_role;

grant all privileges on all tables    in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

-- Cover tables added later, so a new table does not reintroduce the 42501.
alter default privileges in schema public grant all on tables    to service_role;
alter default privileges in schema public grant all on sequences to service_role;
