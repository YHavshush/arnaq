ALTER TABLE "user_settings" ADD COLUMN "setup_done_at" timestamp with time zone;
--> statement-breakpoint
-- Every account that exists now counts as set up, so only accounts made after this are sent to /setup.
INSERT INTO "user_settings" ("user_id", "setup_done_at")
SELECT "user_id", now() FROM "app_users"
ON CONFLICT ("user_id") DO UPDATE SET "setup_done_at" = COALESCE("user_settings"."setup_done_at", now());
