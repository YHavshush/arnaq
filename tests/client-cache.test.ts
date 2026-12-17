import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";

// Pages are kept in the browser for a short while (staleTimes.dynamic), so switching tabs back is instant. That is only
// safe while every change the person makes is followed by router.refresh(), which empties that whole cache (the
// router bumps one version for all entries), so no other page can show the old numbers afterwards.

const root = path.resolve(import.meta.dirname, "..");

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return files(p);
    return /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [p] : [];
  });
}

describe("browser page cache", () => {
  it("keeps a visited page for a short while only", () => {
    const dynamic = nextConfig.experimental?.staleTimes?.dynamic;
    expect(dynamic).toBeGreaterThan(0);
    expect(dynamic).toBeLessThanOrEqual(60);
  });

  it("every component that changes data refreshes afterwards", () => {
    const changes = /\bapi\(\s*"(POST|PUT|PATCH|DELETE)"|method:\s*"(POST|PUT|PATCH|DELETE)"/;
    const refreshes =
      /router\.refresh\(\)|useAction\(|location\.(assign|replace|reload)|location\.href\s*=/;
    const missing = [
      ...files(path.join(root, "src/components")),
      ...files(path.join(root, "src/app")),
    ]
      .filter((f) => !f.includes(`${path.sep}api${path.sep}`)) // route handlers answer requests, they make none
      .filter((f) => {
        const src = readFileSync(f, "utf8");
        return changes.test(src) && !refreshes.test(src);
      })
      .map((f) => path.relative(root, f));
    expect(missing).toEqual([]);
  });
});
