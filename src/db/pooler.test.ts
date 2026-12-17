import { describe, expect, it } from "vitest";
import { forTransactionPooler, postgresClientOptions } from "./pooler";

describe("forTransactionPooler", () => {
  it("moves a Supabase session pooler URL to the transaction pooler, keeping the rest", () => {
    expect(
      forTransactionPooler(
        "postgresql://app.ref:p%40ss@aws-0-eu-central-1.pooler.supabase.com:5432/postgres",
      ),
    ).toBe("postgresql://app.ref:p%40ss@aws-0-eu-central-1.pooler.supabase.com:6543/postgres");
  });
  it("leaves other URLs alone", () => {
    for (const url of [
      "postgresql://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres",
      "postgresql://u:p@db.ref.supabase.co:5432/postgres",
      "postgresql://u:p@localhost:5432/app",
      "not a url",
    ])
      expect(forTransactionPooler(url)).toBe(url);
  });
});

describe("postgresClientOptions", () => {
  it("keeps connections warm between requests and skips the type lookup on connect", () => {
    const o = postgresClientOptions(
      "postgresql://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres",
    );
    expect(o.prepare).toBe(false); // the transaction pooler has no prepared statements
    expect(o.fetch_types).toBe(false); // no array columns: the extra round trip on every new connection buys nothing
    expect(o.idle_timeout).toBeGreaterThanOrEqual(60);
    expect(o.max).toBe(3);
    expect(o.ssl).toBe("require");
  });
  it("needs no TLS for a local server", () => {
    expect(postgresClientOptions("postgresql://u:p@localhost:5432/app").ssl).toBeUndefined();
  });
});
