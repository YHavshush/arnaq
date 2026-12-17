import { handle } from "@/lib/api";
import { userDb } from "@/lib/auth/request";
import { isSetupDone, markSetupDone } from "@/lib/setup/state";

/** GET: { done: boolean }: whether the first-run setup has been finished or skipped. */
export async function GET() {
  return await handle(async () => Response.json({ done: await userDb((db) => isSetupDone(db)) }));
}

/** POST: the setup is finished (or skipped). Answers { done: true }. Safe to repeat. */
export async function POST() {
  return await handle(async () => {
    await userDb((db) => markSetupDone(db));
    return Response.json({ done: true });
  });
}
