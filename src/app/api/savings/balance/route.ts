import { errorResponse, handle, todayIso } from "@/lib/api";
import { userDb } from "@/lib/auth/request";
import { setSavingsBalance } from "@/lib/savings/balance";
import { SavingsError } from "@/lib/savings/settings";

/**
 * PUT JSON: { amount: cents }. What the savings hold today, as the bank app shows it. The total counts on from it.
 * Answers { settings, check }: check says how far it was from what arnaq expected (null the first time).
 */
export async function PUT(request: Request) {
  return await handle(async () => {
    const body = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body))
      return errorResponse("Invalid JSON body.", 400);
    const { amount } = body as { amount?: unknown };
    if (typeof amount !== "number")
      throw new SavingsError("The savings balance must be a positive amount.");
    const today = todayIso();
    return Response.json(await userDb((db) => setSavingsBalance(db, { amount, today })));
  });
}
