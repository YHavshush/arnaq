-- arnaq was called kasboek: the app's restricted role gets the new name. Renaming keeps the role's grants, row level
-- policies and (SCRAM) password; only the user name in the connection string changes (see docs/rename-app-role.md).
-- A database that already has arnaq_app, or never had kasboek_app, is left alone.
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'kasboek_app')
     AND NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'arnaq_app') THEN
    ALTER ROLE kasboek_app RENAME TO arnaq_app;
  END IF;
END
$$;
