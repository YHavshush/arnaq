import { beforeAll, describe, expect, it } from "vitest";

let route: typeof import("./setup/route");
let savings: typeof import("./savings/settings/route");
beforeAll(async () => {
  process.env.DATABASE_URL = ":memory:";
  route = await import("./setup/route");
  savings = await import("./savings/settings/route");
});

describe("first-run setup over HTTP", () => {
  it("a new account has not done the setup; finishing it is remembered and repeating it is harmless", async () => {
    expect(await (await route.GET()).json()).toEqual({ done: false });
    const first = await route.POST();
    expect(first.status).toBe(200);
    expect(await first.json()).toEqual({ done: true });
    expect(await (await route.GET()).json()).toEqual({ done: true });
    expect((await route.POST()).status).toBe(200);
    expect(await (await route.GET()).json()).toEqual({ done: true });
  });

  it("keeps the other settings when it is marked done", async () => {
    const put = new Request("http://localhost/api/savings/settings", {
      method: "PUT",
      body: JSON.stringify({ goal: 300000 }),
    });
    expect((await savings.PUT(put)).status).toBe(200);
    await route.POST();
    expect(await (await savings.GET()).json()).toMatchObject({ goal: 300000 });
  });
});
