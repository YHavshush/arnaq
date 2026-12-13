import { beforeAll, describe, expect, it } from "vitest";

let route: typeof import("./savings/balance/route");
beforeAll(async () => {
  process.env.DATABASE_URL = ":memory:";
  route = await import("./savings/balance/route");
});

const put = (body: unknown) =>
  new Request("http://localhost/api/savings/balance", {
    method: "PUT",
    body: JSON.stringify(body),
  });

describe("savings balance over HTTP", () => {
  it("sets today's balance, then says how far a new one is from what was expected", async () => {
    const first = await route.PUT(put({ amount: 250000 }));
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({ settings: { anchor: 250000 }, check: null });
    const again = await (await route.PUT(put({ amount: 250000 }))).json();
    expect(again.check).toMatchObject({ difference: 0, status: "match" });
  });

  it("answers 422 to nonsense and 400 to a body that is not an object", async () => {
    for (const body of [{}, { amount: -1 }, { amount: 1.5 }, { amount: "100" }])
      expect((await route.PUT(put(body))).status, JSON.stringify(body)).toBe(422);
    for (const body of [null, [1], "x"])
      expect((await route.PUT(put(body))).status, String(body)).toBe(400);
  });
});
