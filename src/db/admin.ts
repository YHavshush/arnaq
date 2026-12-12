import { createDb, type Db } from "./index";
import { forTransactionPooler } from "./pooler";
import { setting } from "@/lib/env-setting";

// The root database handle. It is NOT scoped to a user: queries on it without a user fail closed,
// and with a user set they see only that user's rows, but it is the thing `withUser` wraps. App code
// must not import this file (ESLint enforces it); only src/lib/auth/request.ts, scripts and tests do.

// Cached on globalThis so Next's dev reloads do not open the same PGlite folder twice.
const globalForDb = globalThis as unknown as { __arnaqDb?: Promise<Db> };

/** Where the app's database lives: DATABASE_URL, or PGlite in ./data/pglite for local use. */
function appDatabaseLocation(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (url) return forTransactionPooler(url);
  // A forgotten variable on the server must not quietly start an empty, throwaway database.
  if (process.env.NODE_ENV === "production" && setting(process.env, "ALLOW_LOCAL_DB") !== "1")
    throw new Error("DATABASE_URL is not set. Production needs a postgres:// connection string.");
  return "./data/pglite";
}

/** Shared app database: PGlite in ./data/pglite unless DATABASE_URL is set. */
export function getRootDb(): Promise<Db> {
  if (!globalForDb.__arnaqDb) {
    const opening = createDb(appDatabaseLocation(), { user: null, shared: true });
    // A failed open must not stay cached, or every later request would fail too.
    opening.catch(() => {
      if (globalForDb.__arnaqDb === opening) globalForDb.__arnaqDb = undefined;
    });
    globalForDb.__arnaqDb = opening;
  }
  return globalForDb.__arnaqDb;
}
