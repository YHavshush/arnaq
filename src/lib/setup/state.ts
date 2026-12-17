import { sql } from "drizzle-orm";
import { schema, type Db } from "@/db";

/** Whether the person has been through (or skipped) the first-run setup: a new account has not, so Today sends it to /setup. */
export async function isSetupDone(db: Db): Promise<boolean> {
  const [row] = await db.select({ at: schema.userSettings.setupDoneAt }).from(schema.userSettings);
  return row?.at != null;
}

/** Marks the setup done (also when it is skipped). Doing it twice keeps the first time. */
export async function markSetupDone(db: Db): Promise<void> {
  const at = new Date().toISOString();
  await db
    .insert(schema.userSettings)
    .values({ setupDoneAt: at })
    .onConflictDoUpdate({
      target: schema.userSettings.userId,
      set: { setupDoneAt: sql`coalesce(${schema.userSettings.setupDoneAt}, ${at}::timestamptz)` },
    });
}
