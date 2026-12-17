/**
 * Supabase's session pooler (port 5432) gives every open connection its own database connection, and serverless
 * instances keep theirs open while frozen, so a handful of instances fill all 15 and the app fails with "max clients
 * reached". The transaction pooler (port 6543, same host and login) shares them. The app only uses transaction-local
 * settings and no prepared statements, so it works there: use it for the running app.
 */
export function forTransactionPooler(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith(".pooler.supabase.com") && u.port === "5432") {
      u.port = "6543";
      return u.toString();
    }
  } catch {
    // Not a URL we can read: leave it as it is.
  }
  return url;
}

/** Hosted databases must use TLS; only a local server may go without. */
export function sslFor(url: string): "require" | undefined {
  try {
    const u = new URL(url);
    if (u.searchParams.has("sslmode") || u.searchParams.has("ssl")) return undefined;
    return ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname) ? undefined : "require";
  } catch {
    return "require";
  }
}

/**
 * How the app talks to a real Postgres (postgres-js options).
 * - prepare: false, because the transaction pooler (port 6543) cannot keep prepared statements.
 * - max: 3 per serverless instance. The transaction pooler shares database connections, so this caps one instance,
 *   not the whole app.
 * - idle_timeout: 120 s. Opening a connection (TLS and login through the pooler) costs a few round trips; dropping it
 *   after 10 s idle meant about one request in three paid for a fresh one. An idle client connection to the
 *   transaction pooler holds no database connection, so keeping it costs nothing.
 * - fetch_types: false. postgres-js otherwise asks for the array types on every new connection; the schema has no
 *   array columns.
 */
export function postgresClientOptions(url: string) {
  return {
    prepare: false,
    ssl: sslFor(url),
    max: 3,
    idle_timeout: 120,
    connect_timeout: 15,
    fetch_types: false,
  } as const;
}
