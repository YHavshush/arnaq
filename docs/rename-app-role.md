# Switching a running setup from the kasboek names to arnaq

arnaq used to be called kasboek. Since migration `0016_rename_app_role` the app's database role is `arnaq_app` and its
settings are named `ARNAQ_...`. A new setup gets the new names by itself. A setup that already runs under the old
names keeps working as it is: the app still reads `KASBOEK_DEV_AUTH`, `KASBOEK_AI_USERS` and `KASBOEK_ALLOW_LOCAL_DB`,
and the running app does not care what the role is called. Switch when it suits you.

Nothing here contains a secret. Make a backup first (Settings > Backup, and a Supabase backup if your plan has one).

## 1. Settings (no downtime)

In your host (Vercel: Settings > Environment Variables), for every variable that starts with `KASBOEK_`, add the same
value under the `ARNAQ_` name (`KASBOEK_AI_USERS` becomes `ARNAQ_AI_USERS`), redeploy, check the app, then delete the
old one. The new name wins while both are set.

## 2. The database role (a minute or two of downtime)

Renaming the role keeps its grants, its row level policies and its password (Supabase stores passwords as SCRAM,
which does not depend on the name). Only the user name in `DATABASE_URL` changes, and between the rename and the
redeploy new database connections fail. Do it at a quiet moment, all steps in one go.

1. In Supabase > SQL Editor, as `postgres`, run the migration and record it as applied:

   ```sql
   DO $$
   BEGIN
     IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'kasboek_app')
        AND NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'arnaq_app') THEN
       ALTER ROLE kasboek_app RENAME TO arnaq_app;
     END IF;
   END
   $$;

   insert into drizzle.__drizzle_migrations (hash, created_at)
   values ('bef25a08df2775d577eb69716e9d181214870b99f37ae9929d051428ac55f774', 1795035028665);
   ```

   (The hash is the SHA-256 of `drizzle/0016_rename_app_role.sql` and `created_at` is its `when` in
   `drizzle/meta/_journal.json`. `npm run db:migrate` with the owner connection does the same.)

2. In Vercel, edit `DATABASE_URL`: in the user name, change `kasboek_app.` to `arnaq_app.` (the part before the `:`).
   Change nothing else. Then redeploy.
3. Check: open the app and sign in. If it says the connection is not the restricted role, or cannot connect, the user
   name in `DATABASE_URL` is still the old one.

To undo: `ALTER ROLE arnaq_app RENAME TO kasboek_app;` and put the old user name back.

## 3. Local copies

A local PGlite database (`./data/...`) applies the migration by itself the next time the app opens it.
