import { describe, expect, it } from "vitest";
import { createDb, schema, TEST_USER_A } from "./index";
import { readOnce, withReadCache } from "./read-cache";
import { withUser } from "./scoped";

describe("readOnce", () => {
  it("runs a read once per request and shares the answer", async () => {
    const db = withReadCache(await createDb(":memory:"));
    let runs = 0;
    const read = () => readOnce(db, "k", async () => ({ n: ++runs }));
    const [a, b] = await Promise.all([read(), read()]);
    expect(a).toBe(b);
    expect(await read()).toBe(a);
    expect(runs).toBe(1);
  });

  it("does not cache on a handle without a request cache", async () => {
    const db = await createDb(":memory:");
    let runs = 0;
    await readOnce(db, "k", async () => ++runs);
    await readOnce(db, "k", async () => ++runs);
    expect(runs).toBe(2);
  });

  it("forgets everything after a write, also one inside a nested transaction", async () => {
    const db = withReadCache(await createDb(":memory:"));
    const count = () =>
      readOnce(db, "accounts", async () => (await db.select().from(schema.accounts)).length);
    expect(await count()).toBe(0);
    await db.insert(schema.accounts).values({ name: "A", bank: "rabobank" });
    expect(await count()).toBe(1);
    await db.transaction(async (tx) => {
      await tx.insert(schema.accounts).values({ name: "B", bank: "rabobank" });
    });
    expect(await count()).toBe(2);
    await db.update(schema.accounts).set({ name: "C" });
    await db.delete(schema.accounts);
    expect(await count()).toBe(0);
  });

  it("freezes a cached answer, so one caller cannot change what another gets", async () => {
    const db = withReadCache(await createDb(":memory:"));
    const list = await readOnce(db, "list", async () => [{ a: 1 }]);
    expect(() => (list as { a: number }[]).push({ a: 2 })).toThrow();
    expect(() => {
      (list[0] as { a: number }).a = 2;
    }).toThrow();
  });

  it("forgets a failed read", async () => {
    const db = withReadCache(await createDb(":memory:"));
    await expect(readOnce(db, "x", async () => Promise.reject(new Error("no")))).rejects.toThrow();
    expect(await readOnce(db, "x", async () => 1)).toBe(1);
  });

  it("every request through withUser has one", async () => {
    const root = await createDb(":memory:", { user: null });
    let runs = 0;
    await withUser(root, TEST_USER_A, async (db) => {
      await readOnce(db, "k", async () => ++runs);
      await readOnce(db, "k", async () => ++runs);
    });
    expect(runs).toBe(1);
  });
});
