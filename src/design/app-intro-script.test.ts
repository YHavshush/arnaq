import { describe, expect, it } from "vitest";
import { INTRO_KEY, introScript } from "./app-intro-script";

/** Runs the inline script against a fake document, storage and media query. */
function run({ seen = false, reduced = false, storageThrows = false }) {
  const attrs: Record<string, string> = {};
  const sessionStorage = {
    getItem: (k: string) => {
      if (storageThrows) throw new Error("no storage");
      return k === INTRO_KEY && seen ? "1" : null;
    },
  };
  const document = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
  const matchMedia = (q: string) => ({ matches: reduced && q.includes("reduce") });
  new Function("sessionStorage", "document", "matchMedia", introScript)(
    sessionStorage,
    document,
    matchMedia,
  );
  return attrs;
}

describe("introScript", () => {
  it("turns the intro on in a new session", () => {
    expect(run({})).toEqual({ "data-intro": "1" });
  });
  it("stays off after the intro was seen in this session", () => {
    expect(run({ seen: true })).toEqual({});
  });
  it("stays off when the device asks for reduced motion", () => {
    expect(run({ reduced: true })).toEqual({});
  });
  it("stays off, without throwing, when storage is not available", () => {
    expect(run({ storageThrows: true })).toEqual({});
  });
});
