import { afterAll, afterEach, beforeEach, vi } from "vitest";
import type { openMemoryDbs } from "@/db";

// Every throwaway database holds a few hundred MB until closed; without this one test file could reach 8 GB and
// the CI runner was killed. A database opened during a test (or its beforeEach) is closed when the test ends; one
// opened in beforeAll lives until the file ends.
let openBefore: ReturnType<typeof openMemoryDbs> = new Set();
beforeEach(async () => {
  const { openMemoryDbs } = await import("@/db");
  openBefore = openMemoryDbs();
});
afterEach(async () => {
  const { closeMemoryDbs } = await import("@/db");
  await closeMemoryDbs((c) => !openBefore.has(c));
});
afterAll(async () => {
  const { closeMemoryDbs } = await import("@/db");
  await closeMemoryDbs();
});

// connection() only works inside a Next.js request. Route handlers are called directly in tests.
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));

// There is no sign-in in tests: the session answers with the user a test picks (default: user A).
// null means signed out. Nothing like this exists in the application code.
vi.mock("@/lib/auth/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...real,
    currentUserId: async () => {
      const g = globalThis as { __testUser?: string | null };
      const id = g.__testUser === undefined ? "00000000-0000-0000-0000-00000000000a" : g.__testUser;
      if (!id) throw new real.UnauthenticatedError();
      return id;
    },
  };
});

// The Supabase auth client is a stub: tests choose what the session claims say (null: signed out).
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: {
      getClaims: async () => {
        const g = globalThis as { __claims?: Record<string, unknown> | null };
        const claims =
          g.__claims === undefined
            ? {
                sub: "00000000-0000-0000-0000-00000000000a",
                role: "authenticated",
                email: "a@example.com",
              }
            : g.__claims;
        return { data: claims ? { claims } : null, error: null };
      },
    },
  }),
}));
