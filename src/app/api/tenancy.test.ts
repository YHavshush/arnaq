// Proof that one user cannot see or change another user's data through any route or loader, and that
// a signed-out visitor gets nothing. Every route file must be listed here: a new route fails the guard
// test until someone decides how it is covered.
import { readFileSync } from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { TEST_USER_A, TEST_USER_B, schema } from "@/db";
import { localizeMessage } from "@/i18n/server-messages";
import { todayIso } from "@/lib/api";
import { buildExport } from "@/lib/export";
import { addMonths, monthOf } from "@/lib/recurring/dates";
import type { Plan } from "@/lib/view/plan";
import { loadOverzicht, loadPrognose, loadUpload, loadVasteLasten } from "@/lib/view/load";
import { asTestUser, setTestUser } from "../../../tests/helpers/test-user";

type Handler = (req: Request, ctx?: { params: Promise<{ id: string }> }) => Promise<Response>;
type Route = Partial<Record<"GET" | "POST" | "PUT" | "PATCH" | "DELETE", Handler>>;

// Every route file under src/app/api, loaded by Vite.
const files = import.meta.glob<Route>("./**/route.ts");
const load = async (key: string) => await files[`./${key}/route.ts`]();

/** Route (relative to src/app/api) -> the methods it has. The guard below keeps this in sync. */
const ROUTES: Record<string, string[]> = {
  accounts: ["GET", "POST"],
  budgets: ["GET", "PUT"],
  "budgets/copy": ["POST"],
  "budgets/total": ["PUT"],
  categories: ["GET"],
  export: ["GET"],
  "export/csv": ["GET"],
  forecast: ["GET"],
  import: ["POST"],
  overview: ["GET"],
  recurring: ["GET", "POST"],
  "merchant-labels/[id]": ["DELETE"],
  "recurring/[id]": ["GET", "PATCH", "DELETE"],
  "recurring/sync": ["POST"],
  "recurring/amount-change": ["POST"],
  "smart/settings": ["GET", "PUT"],
  "savings/settings": ["GET", "PUT"],
  "savings/balance": ["PUT"],
  // First-run setup flag: lives in user_settings (row level security); behaviour in src/app/api/setup-flow.test.ts.
  setup: ["GET", "POST"],
  "btw/settings": ["GET", "PUT"],
  "btw/clients": ["GET", "POST"],
  "btw/clients/[id]": ["PATCH", "DELETE"],
  "income-tax/settings": ["GET", "PUT"],
  "income-tax/years": ["GET", "POST"],
  "income-tax/years/[id]": ["PATCH", "DELETE"],
  "income-tax/payments/[id]": ["PUT"],
  "forecast/own": ["GET", "PUT"],
  plan: ["GET", "PUT"],
  sample: ["GET", "POST", "DELETE"],
  "categorise/smart": ["POST"],
  "categorise/auto": ["POST"],
  "account/delete": ["POST"],
  // Bank links: covered per person in src/app/api/banking-flow.test.ts and src/lib/banking/flow.test.ts.
  "banking/aspsps": ["GET"],
  "banking/connect": ["POST"],
  "banking/callback": ["GET"],
  "banking/connections/[id]": ["DELETE"],
  "banking/sync": ["POST"],
  "account/restore": ["POST"],
  "recurring/missed": ["GET"],
  "recurring/occurrences": ["GET"],
  "recurring/suggestions": ["GET"],
  "recurring/suggestions/accept": ["POST"],
  "recurring/suggestions/reject": ["POST"],
  review: ["GET"],
  rules: ["GET", "POST"],
  "rules/[id]": ["DELETE"],
  "transactions/[id]/category": ["PUT"],
  "transactions/[id]/undo": ["POST"],
  "transactions/confirm": ["POST"],
};

const TEST_USER_C = "00000000-0000-0000-0000-00000000000c"; // never given any data, for the sample test
const MARK = "TENANT-A-MARKER";
const MARK_IBAN = "NL00MARK0000000001";
const FIXTURE_NAME = "Koffie Voorbeeld"; // a counterparty in tests/fixtures/rabobank-sample.csv
const url = (p: string) => `http://localhost${p}`;
const json = (method: string, p: string, body: unknown) =>
  new Request(url(p), {
    method,
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
const ctx = (id: number) => ({ params: Promise.resolve({ id: String(id) }) });
const call = async (key: string, method: string, req: Request, id?: number) => {
  const handler = (await load(key))[method as keyof Route]!;
  return await handler(req, id === undefined ? undefined : ctx(id));
};

interface A {
  categoryId: number;
  itemId: number;
  ruleId: number;
  accountId: number;
  transactionId: number;
  btwClientId: number;
  incomeTaxYearId: number;
}
let a: A;
let exportOfA: string;

beforeAll(async () => {
  process.env.DATABASE_URL = ":memory:";
  setTestUser(TEST_USER_A);
  const ok = async (res: Response, status = 200) => {
    expect(res.status).toBe(status);
    return (await res.json()) as Record<string, unknown>;
  };

  const categories = (await (
    await call("categories", "GET", new Request(url("/api/categories")))
  ).json()) as { id: number; name: string }[];
  const categoryId = categories.find((c) => c.name === "Boodschappen")!.id;
  const account = await ok(
    await call(
      "accounts",
      "POST",
      json("POST", "/api/accounts", { name: `${MARK} account`, bank: "rabobank", iban: MARK_IBAN }),
    ),
    201,
  );
  const rule = (
    await ok(
      await call(
        "rules",
        "POST",
        json("POST", "/api/rules", { pattern: "tenant-a-marker", categoryId }),
      ),
      201,
    )
  ).rule as { id: number };
  await ok(
    await call(
      "budgets",
      "PUT",
      json("PUT", "/api/budgets", { month: "2026-09", categoryId, amount: 12345 }),
    ),
  );
  await ok(
    await call(
      "budgets/total",
      "PUT",
      json("PUT", "/api/budgets/total", { month: "2026-09", amount: 99999 }),
    ),
  );
  const item = await ok(
    await call(
      "recurring",
      "POST",
      json("POST", "/api/recurring", {
        name: `${MARK} item`,
        type: "expense",
        expectedAmount: 4242,
        dayOfMonth: 5,
        startDate: "2026-09-01",
        matchCounterparty: "tenant-a-marker",
      }),
    ),
    201,
  );
  await ok(
    await call(
      "recurring/suggestions/reject",
      "POST",
      json("POST", "/api/recurring/suggestions/reject", {
        key: "tenant-a-marker-rejected",
        type: "expense",
      }),
    ),
  );
  const btwClient = await ok(
    await call(
      "btw/clients",
      "POST",
      json("POST", "/api/btw/clients", { name: `${MARK} client`, paymentLag: 1, vatPercent: 0 }),
    ),
    201,
  );
  const incomeTaxYear = await ok(
    await call(
      "income-tax/years",
      "POST",
      json("POST", "/api/income-tax/years", { year: 2026, rate: 490, knownAmount: 424242 }),
    ),
    201,
  );
  await ok(
    await call(
      "income-tax/settings",
      "PUT",
      json("PUT", "/api/income-tax/settings", { pocket: MARK, potInSavings: true }),
    ),
  );
  const form = new FormData();
  form.set(
    "file",
    new File(
      [readFileSync(path.join(process.cwd(), "tests/fixtures/rabobank-sample.csv"), "utf8")],
      "r.csv",
      { type: "text/csv" },
    ),
  );
  await ok(
    await call("import", "POST", new Request(url("/api/import"), { method: "POST", body: form })),
  );
  const review = (await (await call("review", "GET", new Request(url("/api/review")))).json()) as {
    id: number;
  }[];
  a = {
    categoryId,
    itemId: item.id as number,
    ruleId: rule.id,
    accountId: account.id as number,
    transactionId: review[0].id,
    btwClientId: btwClient.id as number,
    incomeTaxYearId: incomeTaxYear.id as number,
  };
  exportOfA = JSON.stringify((await asTestUser((db) => buildExport(db, new Date(0)))).tables);
});

describe("every route is accounted for", () => {
  it("lists exactly the route files that exist", () => {
    const found = Object.keys(files)
      .map((f) => f.replace(/^\.\//, "").replace(/\/route\.ts$/, ""))
      .sort();
    expect(Object.keys(ROUTES).sort()).toEqual(found);
  });

  it("lists exactly the methods each route exports", async () => {
    for (const [key, methods] of Object.entries(ROUTES)) {
      const mod = await load(key);
      const exported = (["GET", "POST", "PUT", "PATCH", "DELETE"] as const).filter(
        (m) => typeof mod[m] === "function",
      );
      expect(exported, key).toEqual(methods);
    }
  });
});

describe("user B sees nothing of user A", () => {
  beforeAll(() => setTestUser(TEST_USER_B));

  const gets = Object.entries(ROUTES)
    .filter(([, m]) => m.includes("GET"))
    .map(([k]) => k);

  it.each(gets)("GET %s contains none of A's data", async (key) => {
    const p =
      `/api/${key}`.replace("[id]", String(a.itemId)) +
      (key === "overview" ? "?month=2026-09" : "");
    const res = await call(
      key,
      "GET",
      new Request(url(p)),
      key.includes("[id]") ? a.itemId : undefined,
    );
    const text = await res.text();
    for (const secret of [MARK, MARK_IBAN, FIXTURE_NAME])
      expect(text, `${key} leaked ${secret}`).not.toContain(secret);
    if (key === "recurring/[id]") expect(res.status).toBe(404);
  });

  it("B has their own defaults and none of A's rows", async () => {
    const categories = (await (
      await call("categories", "GET", new Request(url("/api/categories")))
    ).json()) as unknown[];
    expect(categories.length).toBeGreaterThan(10);
    expect(await (await call("accounts", "GET", new Request(url("/api/accounts")))).json()).toEqual(
      [],
    );
    expect(await (await call("review", "GET", new Request(url("/api/review")))).json()).toEqual([]);
    expect(
      await (await call("recurring", "GET", new Request(url("/api/recurring")))).json(),
    ).toEqual([]);
  });

  it("the page loaders show nothing of A", async () => {
    const out = await asTestUser(async (db) =>
      JSON.stringify({
        o: await loadOverzicht(db, "2026-09", "2026-09-20", "en"),
        p: await loadPrognose(db, "2026-09-20", 6, "en"),
        v: await loadVasteLasten(db, "2026-09", "2026-09-20", "en"),
        u: await loadUpload(db),
      }),
    );
    for (const secret of [MARK, MARK_IBAN, FIXTURE_NAME]) expect(out).not.toContain(secret);
  });

  it("B's export has none of A's data", async () => {
    const text = JSON.stringify((await asTestUser((db) => buildExport(db, new Date(0)))).tables);
    for (const secret of [MARK, MARK_IBAN, FIXTURE_NAME]) expect(text).not.toContain(secret);
    const csv = await (await call("export/csv", "GET", new Request(url("/api/export/csv")))).text();
    expect(csv).not.toContain(FIXTURE_NAME);
  });
});

describe("user B cannot change A's data, even knowing its ids", () => {
  beforeAll(() => setTestUser(TEST_USER_B));

  it("recurring items: not found", async () => {
    expect((await call("recurring/[id]", "GET", new Request(url("/x")), a.itemId)).status).toBe(
      404,
    );
    expect(
      (await call("recurring/[id]", "PATCH", json("PATCH", "/x", { name: "hacked" }), a.itemId))
        .status,
    ).toBe(404);
    expect(
      (
        await call(
          "recurring/[id]",
          "DELETE",
          new Request(url("/x"), { method: "DELETE" }),
          a.itemId,
        )
      ).status,
    ).toBe(404);
  });

  it("amount change answers: refused for A's item, whatever the action", async () => {
    for (const action of ["update", "once"])
      expect(
        (
          await call(
            "recurring/amount-change",
            "POST",
            json("POST", "/x", { itemId: a.itemId, transactionId: 1, action }),
          )
        ).status,
      ).toBe(422);
  });

  it("BTW clients: not found, and B's list is B's own", async () => {
    const id = a.btwClientId;
    for (const body of [{ name: "hacked" }, { paymentLag: 0 }, {}])
      expect((await call("btw/clients/[id]", "PATCH", json("PATCH", "/x", body), id)).status).toBe(
        404,
      );
    expect(
      (await call("btw/clients/[id]", "DELETE", new Request(url("/x"), { method: "DELETE" }), id))
        .status,
    ).toBe(404);
    // B is a new account: it starts with no clients (A's client is not in B's list).
    const list = (await (
      await call("btw/clients", "GET", new Request(url("/api/btw/clients")))
    ).json()) as { name: string; paymentLag: number; vatPercent: number }[];
    expect(list).toEqual([]);
  });

  it("income tax: A's tax year is not found, A's payment cannot be picked, B's list and settings are B's own", async () => {
    const id = a.incomeTaxYearId;
    for (const body of [{ rate: 0 }, { knownAmount: null }, {}])
      expect(
        (await call("income-tax/years/[id]", "PATCH", json("PATCH", "/x", body), id)).status,
      ).toBe(404);
    expect(
      (
        await call(
          "income-tax/years/[id]",
          "DELETE",
          new Request(url("/x"), { method: "DELETE" }),
          id,
        )
      ).status,
    ).toBe(404);
    const pick = await call(
      "income-tax/payments/[id]",
      "PUT",
      json("PUT", "/x", { year: 2026 }),
      a.transactionId,
    );
    expect(pick.status).toBe(404);
    expect(
      await (
        await call("income-tax/years", "GET", new Request(url("/api/income-tax/years")))
      ).json(),
    ).toEqual([]);
    expect(
      await (
        await call("income-tax/settings", "GET", new Request(url("/api/income-tax/settings")))
      ).json(),
    ).toEqual({ on: true, pocket: "Inkomstenbelasting", potInSavings: false });
    // A's year is untouched.
    setTestUser(TEST_USER_A);
    expect(
      await (
        await call("income-tax/years", "GET", new Request(url("/api/income-tax/years")))
      ).json(),
    ).toEqual([{ id, year: 2026, rate: 490, knownAmount: 424242 }]);
    setTestUser(TEST_USER_B);
  });

  it("A's transaction cannot be categorised, A's category cannot be used", async () => {
    const own = (
      (await (await call("categories", "GET", new Request(url("/api/categories")))).json()) as {
        id: number;
      }[]
    )[0].id;
    expect(
      (
        await call(
          "transactions/[id]/category",
          "PUT",
          json("PUT", "/x", { categoryId: own }),
          a.transactionId,
        )
      ).status,
    ).toBe(422);
    expect(
      (
        await call(
          "rules",
          "POST",
          json("POST", "/api/rules", { pattern: "zzz", categoryId: a.categoryId }),
        )
      ).status,
    ).toBe(422);
    expect(
      (
        await call(
          "budgets",
          "PUT",
          json("PUT", "/api/budgets", { month: "2026-09", categoryId: a.categoryId, amount: 1 }),
        )
      ).status,
    ).toBe(422);
    expect(
      (
        await call(
          "recurring",
          "POST",
          json("POST", "/api/recurring", {
            name: "x",
            type: "expense",
            expectedAmount: 1,
            dayOfMonth: 1,
            startDate: "2026-09-01",
            matchCounterparty: "x",
            categoryId: a.categoryId,
          }),
        )
      ).status,
    ).toBe(422);
  });

  it("another user cannot undo or confirm A's automatic categories", async () => {
    // Make one of A's transactions automatic, as A; then back to the other user.
    setTestUser(TEST_USER_A);
    await asTestUser((db) =>
      db
        .update(schema.transactions)
        .set({ categoryId: a.categoryId, categorySource: "catalog" })
        .where(eq(schema.transactions.id, a.transactionId)),
    );
    setTestUser(TEST_USER_B);
    const undo = await call(
      "transactions/[id]/undo",
      "POST",
      json("POST", "/x", {}),
      a.transactionId,
    );
    expect((await undo.json()) as { changed: boolean }).toEqual({ changed: false });
    const confirm = await call(
      "transactions/confirm",
      "POST",
      json("POST", "/api/transactions/confirm", { ids: [a.transactionId] }),
    );
    expect((await confirm.json()) as { confirmed: number }).toEqual({ confirmed: 0 });
    setTestUser(TEST_USER_A);
    const still = await asTestUser((db) =>
      db.select().from(schema.transactions).where(eq(schema.transactions.id, a.transactionId)),
    );
    // Put A's row back as it was, for the checks that A's data is unchanged.
    await asTestUser((db) =>
      db
        .update(schema.transactions)
        .set({ categoryId: null, categorySource: null })
        .where(eq(schema.transactions.id, a.transactionId)),
    );
    setTestUser(TEST_USER_B);
    expect(still[0]).toMatchObject({ categoryId: a.categoryId, categorySource: "catalog" });
  });

  it("A's account cannot receive an upload; deleting A's rule changes nothing", async () => {
    const form = new FormData();
    form.set(
      "file",
      new File(
        [readFileSync(path.join(process.cwd(), "tests/fixtures/rabobank-sample.csv"), "utf8")],
        "r.csv",
      ),
    );
    form.set("accountId", String(a.accountId));
    expect(
      (
        await call(
          "import",
          "POST",
          new Request(url("/api/import"), { method: "POST", body: form }),
        )
      ).status,
    ).toBe(422);
    await call("rules/[id]", "DELETE", new Request(url("/x"), { method: "DELETE" }), a.ruleId);
  });

  it("B can use the same names, IBAN and files as A: nothing collides", async () => {
    expect(
      (
        await call(
          "accounts",
          "POST",
          json("POST", "/api/accounts", { name: "B", bank: "rabobank", iban: MARK_IBAN }),
        )
      ).status,
    ).toBe(201);
    const form = new FormData();
    form.set(
      "file",
      new File(
        [readFileSync(path.join(process.cwd(), "tests/fixtures/rabobank-sample.csv"), "utf8")],
        "r.csv",
      ),
    );
    const res = await call(
      "import",
      "POST",
      new Request(url("/api/import"), { method: "POST", body: form }),
    );
    expect(res.status).toBe(200);
    expect(((await res.json()) as { rowsDuplicate: number }).rowsDuplicate).toBe(0); // not "already known": B's own rows
  });

  it("afterwards A's data is exactly as it was", async () => {
    setTestUser(TEST_USER_A);
    const now = JSON.stringify((await asTestUser((db) => buildExport(db, new Date(0)))).tables);
    expect(now).toBe(exportOfA);
    const rules = JSON.stringify(
      await (await call("rules", "GET", new Request(url("/api/rules")))).json(),
    );
    expect(rules).toContain("tenant-a-marker");
  });
});

describe("a signed-out visitor gets nothing", () => {
  beforeAll(() => setTestUser(null));

  const cases = Object.entries(ROUTES).flatMap(([key, methods]) =>
    methods.map((m) => [key, m] as const),
  );
  it.each(cases)("%s %s answers 401", async (key, method) => {
    const body = method === "GET" || method === "DELETE" ? undefined : JSON.stringify({});
    const req = new Request(url(`/api/${key}`), { method, body });
    const res = await call(key, method, req, key.includes("[id]") ? 1 : undefined);
    expect(res.status).toBe(401);
    expect(await res.text()).not.toContain(FIXTURE_NAME);
  });
});

describe("savings settings are per person", () => {
  it("B does not see A's goal, and A's stays", async () => {
    const get = async () =>
      await (
        await call("savings/settings", "GET", new Request(url("/api/savings/settings")))
      ).json();
    setTestUser(TEST_USER_A);
    expect(
      (
        await call(
          "savings/settings",
          "PUT",
          json("PUT", "/api/savings/settings", { goal: 123456, start: 7000 }),
        )
      ).status,
    ).toBe(200);
    expect(await get()).toMatchObject({ goal: 123456, start: 7000 });
    setTestUser(TEST_USER_B);
    expect(await get()).toMatchObject({ goal: null, start: 0 });
    setTestUser(TEST_USER_A);
    expect(await get()).toMatchObject({ goal: 123456, start: 7000 });
  });

  it("B does not see the savings balance A typed", async () => {
    const get = async () =>
      await (
        await call("savings/settings", "GET", new Request(url("/api/savings/settings")))
      ).json();
    setTestUser(TEST_USER_A);
    const put = json("PUT", "/api/savings/balance", { amount: 250000 });
    expect((await call("savings/balance", "PUT", put)).status).toBe(200);
    expect(await get()).toMatchObject({ anchor: 250000 });
    setTestUser(TEST_USER_B);
    expect(await get()).toMatchObject({ anchor: null });
  });
});

describe("BTW settings are per person", () => {
  it("B keeps the defaults while A's pocket word stays", async () => {
    const get = async () =>
      await (await call("btw/settings", "GET", new Request(url("/api/btw/settings")))).json();
    setTestUser(TEST_USER_A);
    expect(
      (await call("btw/settings", "PUT", json("PUT", "/api/btw/settings", { pocket: "Tax pot" })))
        .status,
    ).toBe(200);
    expect(await get()).toEqual({ pocket: "Tax pot", potInSavings: false });
    setTestUser(TEST_USER_B);
    expect(await get()).toEqual({ pocket: "BTW", potInSavings: false });
    expect(
      (await call("btw/settings", "PUT", json("PUT", "/api/btw/settings", { pocket: 5 }))).status,
    ).toBe(422);
    setTestUser(TEST_USER_A);
    expect(await get()).toEqual({ pocket: "Tax pot", potInSavings: false });
  });

  it("ignores the old single-client fields: the clients are a list of their own now", async () => {
    setTestUser(TEST_USER_A);
    const clients = async () =>
      await (await call("btw/clients", "GET", new Request(url("/api/btw/clients")))).json();
    const before = await clients();
    const res = await call(
      "btw/settings",
      "PUT",
      json("PUT", "/api/btw/settings", { client: "Acme", paymentLag: 3 }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ pocket: "Tax pot", potInSavings: false });
    expect(await clients()).toEqual(before);
  });

  it("saves whether the BTW pot is part of the savings, per person, and refuses anything but true or false", async () => {
    const get = async () =>
      await (await call("btw/settings", "GET", new Request(url("/api/btw/settings")))).json();
    const put = async (body: unknown) =>
      await call("btw/settings", "PUT", json("PUT", "/api/btw/settings", body));
    setTestUser(TEST_USER_A);
    expect((await put({ potInSavings: true })).status).toBe(200);
    expect((await get()).potInSavings).toBe(true);
    setTestUser(TEST_USER_B);
    expect((await get()).potInSavings).toBe(false);
    for (const bad of ["true", 1, null, {}]) {
      const res = await put({ potInSavings: bad });
      expect(res.status).toBe(422);
      expect((await res.json()).error).toBe("The BTW pot setting must be on or off.");
    }
    expect((await get()).potInSavings).toBe(false);
    setTestUser(TEST_USER_A);
    expect((await get()).potInSavings).toBe(true);
    expect((await put({ potInSavings: false })).status).toBe(200);
    expect((await get()).potInSavings).toBe(false);
  });
});

describe("the BTW client list", () => {
  type Client = { id: number; name: string; paymentLag: number; vatPercent: number };
  const list = async () =>
    (await (
      await call("btw/clients", "GET", new Request(url("/api/btw/clients")))
    ).json()) as Client[];
  const add = async (body: unknown) =>
    await call("btw/clients", "POST", json("POST", "/api/btw/clients", body));
  const edit = async (id: number, body: unknown) =>
    await call("btw/clients/[id]", "PATCH", json("PATCH", "/x", body), id);
  const remove = async (id: number) =>
    await call("btw/clients/[id]", "DELETE", new Request(url("/x"), { method: "DELETE" }), id);

  it("adds, edits and removes a client, per person", async () => {
    setTestUser(TEST_USER_B);
    const res = await add({ name: " Globex  GmbH ", paymentLag: 2, vatPercent: 0 });
    expect(res.status).toBe(201);
    const globex = (await res.json()) as Client;
    expect(globex).toMatchObject({ name: "Globex GmbH", paymentLag: 2, vatPercent: 0 });
    // Defaults for what is left out.
    const acme = (await (await add({ name: "Acme" })).json()) as Client;
    expect(acme).toMatchObject({ paymentLag: 0, vatPercent: 21 });

    const edited = await edit(globex.id, { paymentLag: 1 });
    expect(edited.status).toBe(200);
    expect(await edited.json()).toEqual({ ...globex, paymentLag: 1 });
    expect((await list()).map((c) => c.name)).toEqual(["Globex GmbH", "Acme"]);

    // A does not see them, and A's client is not in B's list.
    setTestUser(TEST_USER_A);
    const ofA = await list();
    expect(ofA.map((c) => c.name)).not.toContain("Globex GmbH");
    expect(ofA.map((c) => c.id)).toContain(a.btwClientId);
    expect((await edit(globex.id, { name: "mine now" })).status).toBe(404);
    expect((await remove(globex.id)).status).toBe(404);

    setTestUser(TEST_USER_B);
    expect((await remove(acme.id)).status).toBe(204);
    expect((await remove(acme.id)).status).toBe(404);
    expect((await remove(globex.id)).status).toBe(204);
    expect(await list()).toEqual([]);
  });

  it("refuses bad input with a 422 and a message, translated for a Dutch reader", async () => {
    setTestUser(TEST_USER_B);
    expect((await add({ name: "Featurn" })).status).toBe(201); // so the duplicate case below has something to clash with
    const cases: [unknown, string][] = [
      [{}, "Give the client a name."],
      [{ name: "" }, "Give the client a name."],
      [{ name: 42 }, "Give the client a name."],
      [{ name: "x".repeat(61) }, "The name is too long (max 60)."],
      [{ name: "..." }, "Use letters or numbers in the name."],
      [{ name: "FEATURN" }, "You already have a client with this name."],
      [{ name: "Acme", paymentLag: 3 }, "The payment lag must be 0, 1 or 2 months."],
      [{ name: "Acme", paymentLag: "1" }, "The payment lag must be 0, 1 or 2 months."],
      [{ name: "Acme", vatPercent: 9 }, "The BTW rate must be 21% or 0%."],
      [{ name: "Acme", vatPercent: "21" }, "The BTW rate must be 21% or 0%."],
    ];
    for (const [body, error] of cases) {
      const res = await add(body);
      expect(res.status, JSON.stringify(body)).toBe(422);
      expect((await res.json()).error).toBe(error);
    }
    expect((await add([])).status).toBe(400);
    expect((await add("Acme")).status).toBe(400);
    const [featurn] = await list();
    expect((await edit(featurn.id, { vatPercent: 6 })).status).toBe(422);
    expect((await edit(featurn.id, [])).status).toBe(400);
    expect(
      (await call("btw/clients/[id]", "PATCH", json("PATCH", "/x", {}), "abc" as never)).status,
    ).toBe(400);

    const nl = localizeMessage("You already have a client with this name.", "nl");
    expect(nl).toBe("Je hebt al een klant met deze naam.");
    expect((await list()).map((c) => c.name)).toEqual(["Featurn"]);
    expect((await remove(featurn.id)).status).toBe(204);
  });

  it("holds at most 20 clients per person", async () => {
    setTestUser(TEST_USER_B);
    const made: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const res = await add({ name: `Client ${i}` });
      expect(res.status).toBe(201);
      made.push(((await res.json()) as Client).id);
    }
    const res = await add({ name: "Client 21" });
    expect(res.status).toBe(422);
    expect((await res.json()).error).toBe("You can have up to 20 clients.");
    for (const id of made) expect((await remove(id)).status).toBe(204);
  });
});

describe("expected spending is per person", () => {
  it("B does not see A's amount, and A's stays", async () => {
    const get = async () =>
      await (await call("forecast/own", "GET", new Request(url("/api/forecast/own")))).json();
    setTestUser(TEST_USER_A);
    expect(
      (await call("forecast/own", "PUT", json("PUT", "/api/forecast/own", { amount: 150000 })))
        .status,
    ).toBe(200);
    expect(await get()).toEqual({ amount: 150000 });
    setTestUser(TEST_USER_B);
    expect(await get()).toEqual({ amount: null });
    expect(
      (await call("forecast/own", "PUT", json("PUT", "/api/forecast/own", { amount: -5 }))).status,
    ).toBe(422);
    setTestUser(TEST_USER_A);
    expect(await get()).toEqual({ amount: 150000 });
  });
});

describe("the plan is per person", () => {
  it("B can neither read nor write A's typed cells, and A's stay", async () => {
    const month = addMonths(monthOf(todayIso()), 1);
    const put = async (body: unknown) =>
      (await call("plan", "PUT", json("PUT", "/api/plan", body))).status;
    const plan = async () =>
      (await (await call("plan", "GET", new Request(url("/api/plan?months=2")))).json()) as Plan;
    const typedCells = (p: Plan) =>
      [...p.sections.income, ...p.sections.fixed, ...p.allCategories].flatMap((r) =>
        r.cells.filter((c) => c.typed !== null).map((c) => [r.key, c.month, c.typed]),
      );

    setTestUser(TEST_USER_A);
    expect(await put({ kind: "item", id: a.itemId, month, amount: 5151, scope: "month" })).toBe(
      200,
    );
    expect(
      await put({ kind: "category", id: a.categoryId, month, amount: 6262, scope: "after" }),
    ).toBe(200);
    const mine = typedCells(await plan());
    expect(mine).toContainEqual([`item-${a.itemId}`, month, 5151]);
    expect(mine).toContainEqual([`category-${a.categoryId}`, month, 6262]);

    setTestUser(TEST_USER_B);
    const theirs = await plan();
    expect(typedCells(theirs)).toEqual([]);
    expect(JSON.stringify(theirs)).not.toContain(`item-${a.itemId}"`);
    // Writing to A's category or item, or clearing them, is refused as unknown.
    for (const body of [
      { kind: "item", id: a.itemId, month, amount: 1, scope: "month" },
      { kind: "item", id: a.itemId, month, amount: null, scope: "after" },
      { kind: "category", id: a.categoryId, month, amount: 1, scope: "after" },
      { kind: "category", id: a.categoryId, month, amount: null, scope: "after" },
    ])
      expect(await put(body)).toBe(422);
    expect(await asTestUser((db) => db.select().from(schema.planOverrides))).toEqual([]);

    setTestUser(TEST_USER_A);
    expect(typedCells(await plan())).toEqual(mine);
    // Leave A's data as the other tests expect it.
    expect(await put({ kind: "item", id: a.itemId, month, amount: null, scope: "month" })).toBe(
      200,
    );
    expect(
      await put({ kind: "category", id: a.categoryId, month, amount: null, scope: "after" }),
    ).toBe(200);
  });
});

describe("sample data is per person", () => {
  it("C (empty) can load it, A never sees it, and clearing C's leaves A's data alone", async () => {
    const loadedFor = async () =>
      (
        (await (await call("sample", "GET", new Request(url("/api/sample")))).json()) as {
          loaded: boolean;
        }
      ).loaded;
    setTestUser(TEST_USER_C);
    expect(
      (await call("sample", "POST", new Request(url("/api/sample"), { method: "POST" }))).status,
    ).toBe(201);
    expect(await loadedFor()).toBe(true);
    setTestUser(TEST_USER_A);
    expect(await loadedFor()).toBe(false);
    // A has real data, so A cannot add the sample either.
    expect(
      (await call("sample", "POST", new Request(url("/api/sample"), { method: "POST" }))).status,
    ).toBe(422);
    setTestUser(TEST_USER_C);
    expect(
      (await call("sample", "DELETE", new Request(url("/api/sample"), { method: "DELETE" })))
        .status,
    ).toBe(200);
    expect(await loadedFor()).toBe(false);
    setTestUser(TEST_USER_A);
    const exportNow = await (await call("export", "GET", new Request(url("/api/export")))).text();
    expect(exportNow).toContain(MARK);
  });
});

describe("the income tax years and settings", () => {
  type Year = { id: number; year: number; rate: number; knownAmount: number | null };
  const list = async () =>
    (await (
      await call("income-tax/years", "GET", new Request(url("/api/income-tax/years")))
    ).json()) as Year[];
  const add = async (body: unknown) =>
    await call("income-tax/years", "POST", json("POST", "/api/income-tax/years", body));
  const edit = async (id: number, body: unknown) =>
    await call("income-tax/years/[id]", "PATCH", json("PATCH", "/x", body), id);
  const remove = async (id: number) =>
    await call("income-tax/years/[id]", "DELETE", new Request(url("/x"), { method: "DELETE" }), id);
  const settings = async (body: unknown) =>
    await call("income-tax/settings", "PUT", json("PUT", "/api/income-tax/settings", body));

  it("adds, edits and removes a tax year, per person", async () => {
    setTestUser(TEST_USER_C);
    const res = await add({ year: 2027, rate: 650 });
    expect(res.status).toBe(201);
    const y = (await res.json()) as Year;
    expect(y).toMatchObject({ year: 2027, rate: 650, knownAmount: null });
    const edited = await edit(y.id, { knownAmount: 84000 });
    expect(edited.status).toBe(200);
    expect(await edited.json()).toEqual({ ...y, knownAmount: 84000 });
    expect(await (await edit(y.id, { knownAmount: null })).json()).toEqual(y);
    setTestUser(TEST_USER_A);
    expect((await list()).map((r) => r.id)).not.toContain(y.id);
    expect((await remove(y.id)).status).toBe(404);
    setTestUser(TEST_USER_C);
    expect((await remove(y.id)).status).toBe(204);
    expect((await remove(y.id)).status).toBe(404);
    expect(await list()).toEqual([]);
  });

  it("refuses bad input with a 422 and a message, translated for a Dutch reader", async () => {
    setTestUser(TEST_USER_C);
    expect((await add({ year: 2026, rate: 490 })).status).toBe(201);
    const cases: [unknown, string][] = [
      [{ rate: 490 }, "The tax year must be a year from 2000 to 2100."],
      [{ year: 1999, rate: 490 }, "The tax year must be a year from 2000 to 2100."],
      [{ year: "2027", rate: 490 }, "The tax year must be a year from 2000 to 2100."],
      [{ year: 2027 }, "The rate must be from 0% to 60%."],
      [{ year: 2027, rate: 6001 }, "The rate must be from 0% to 60%."],
      [{ year: 2027, rate: 4.9 }, "The rate must be from 0% to 60%."],
      [{ year: 2027, rate: "490" }, "The rate must be from 0% to 60%."],
      [
        { year: 2027, rate: 490, knownAmount: -1 },
        "The amount of the tax bill must be zero or more.",
      ],
      [
        { year: 2027, rate: 490, knownAmount: 8.4 },
        "The amount of the tax bill must be zero or more.",
      ],
      [{ year: 2026, rate: 650 }, "You already have this tax year."],
    ];
    for (const [body, error] of cases) {
      const res = await add(body);
      expect(res.status, JSON.stringify(body)).toBe(422);
      expect((await res.json()).error).toBe(error);
    }
    expect((await add([])).status).toBe(400);
    const [y] = await list();
    expect((await edit(y.id, { rate: -5 })).status).toBe(422);
    expect((await edit(y.id, [])).status).toBe(400);
    expect(
      (await call("income-tax/years/[id]", "PATCH", json("PATCH", "/x", {}), "abc" as never))
        .status,
    ).toBe(400);

    const bad: [unknown, string][] = [
      [{ on: "yes" }, "The income tax setting must be on or off."],
      [{ potInSavings: 1 }, "The income tax pot setting must be on or off."],
      [{ pocket: 5 }, "Use letters or numbers in the name."],
      [{ pocket: "x".repeat(61) }, "The name is too long (max 60)."],
      [{ pocket: "BTW" }, "Use a different word than the BTW pocket's."],
    ];
    for (const [body, error] of bad) {
      const res = await settings(body);
      expect(res.status, JSON.stringify(body)).toBe(422);
      expect((await res.json()).error).toBe(error);
    }

    expect(localizeMessage("The rate must be from 0% to 60%.", "nl")).toBe(
      "Het percentage moet tussen 0% en 60% liggen.",
    );
    expect(localizeMessage("You already have this tax year.", "nl")).toBe(
      "Dit belastingjaar heb je al.",
    );
    expect(localizeMessage("The tax year must be a year from 2000 to 2100.", "nl")).toBe(
      "Het belastingjaar moet een jaar van 2000 tot en met 2100 zijn.",
    );
    expect(localizeMessage("Only a payment to the tax office can be income tax.", "nl")).toBe(
      "Alleen een betaling aan de Belastingdienst kan inkomstenbelasting zijn.",
    );
    expect((await remove(y.id)).status).toBe(204);
  });

  it("picks only a payment to the tax office as income tax", async () => {
    setTestUser(TEST_USER_A);
    const pick = async (id: number, body: unknown) =>
      await call("income-tax/payments/[id]", "PUT", json("PUT", "/x", body), id);
    // A's payments come from the fixture: none is to the tax office.
    const res = await pick(a.transactionId, { year: 2026 });
    expect(res.status).toBe(422);
    expect((await res.json()).error).toBe("Only a payment to the tax office can be income tax.");
    expect((await pick(a.transactionId, {})).status).toBe(400);
    expect((await pick(999999, { year: null })).status).toBe(404);
  });
});
