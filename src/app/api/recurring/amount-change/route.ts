import { userDb } from "@/lib/auth/request";
import { handle, isInt, todayIso } from "@/lib/api";
import { applyAmountChange, dismissAmountChange } from "@/lib/recurring/amount-change";
import { isObject } from "@/lib/recurring/input";

/**
 * POST JSON: { itemId, transactionId, action: "update" | "once" }.
 * "update": the fixed item expects the paid amount from now on. "once": leave the item as it is and do not ask about
 * this payment again. 422 when the payment is not a changed amount for that item (for example it was answered already).
 */
export async function POST(request: Request) {
  return await handle(async () => {
    const body: unknown = await request.json();
    if (
      !isObject(body) ||
      !isInt(body.itemId) ||
      !isInt(body.transactionId) ||
      (body.action !== "update" && body.action !== "once")
    )
      return Response.json(
        { error: "itemId and transactionId (numbers) and action (update or once) are required." },
        { status: 400 },
      );
    const opts = {
      itemId: body.itemId as number,
      transactionId: body.transactionId as number,
      today: todayIso(),
    };
    await userDb((db) =>
      body.action === "update" ? applyAmountChange(db, opts) : dismissAmountChange(db, opts),
    );
    return Response.json({ ok: true });
  });
}
