import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

/**
 * Migration 0018 adds user_settings.setup_done_at and counts every account that exists then as set up,
 * so only accounts made later are sent to /setup. Run the real files: everything before 0018, add people, then 0018.
 */
const SOURCE = path.join(process.cwd(), "drizzle");
const TAG = "0018_setup_done";
type Journal = { entries: { idx: number; tag: string }[] };

const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

function folder(upTo?: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), "arnaq-migrations-"));
  dirs.push(dir);
  mkdirSync(path.join(dir, "meta"));
  const journal = JSON.parse(
    readFileSync(path.join(SOURCE, "meta/_journal.json"), "utf8"),
  ) as Journal;
  const stop = upTo ? journal.entries.findIndex((e) => e.tag === upTo) : journal.entries.length;
  expect(stop).toBeGreaterThan(0);
  const entries = journal.entries.slice(0, stop);
  for (const e of entries)
    copyFileSync(path.join(SOURCE, `${e.tag}.sql`), path.join(dir, `${e.tag}.sql`));
  writeFileSync(path.join(dir, "meta/_journal.json"), JSON.stringify({ ...journal, entries }));
  return dir;
}

const U = (n: number) => `00000000-0000-0000-0000-00000000020${n}`;

describe("migration 0018: existing accounts count as set up", () => {
  it("marks people with and without a settings row, and leaves other settings alone", async () => {
    const client = new PGlite();
    const db = drizzle(client);
    await migrate(db, { migrationsFolder: folder(TAG) });

    for (let n = 1; n <= 2; n++)
      await client.query("insert into app_users (user_id) values ($1)", [U(n)]);
    // 1 has a settings row already, 2 has none.
    await client.query("insert into user_settings (user_id, smart_provider) values ($1, 'off')", [
      U(1),
    ]);

    await migrate(db, { migrationsFolder: folder() });

    const rows = (
      await client.query<{ user_id: string; done: boolean; smart_provider: string | null }>(
        "select user_id, setup_done_at is not null as done, smart_provider from user_settings where user_id in ($1, $2) order by user_id",
        [U(1), U(2)],
      )
    ).rows;
    expect(rows).toEqual([
      { user_id: U(1), done: true, smart_provider: "off" },
      { user_id: U(2), done: true, smart_provider: expect.anything() },
    ]);
  });
});
