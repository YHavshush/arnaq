/** The rules of the swipe cards on the Add page, kept apart from the component so they can be tested. */

/** How far (px) a card has to be dragged before letting go counts as a choice. */
export const SWIPE_THRESHOLD = 90;
/** A card with nothing to accept only gives a little when dragged right, so it feels fixed in place. */
const STUCK_RIGHT = 24;

/** The cards in the order they are shown: the ones left for later go to the back, in the order they were postponed. */
export function orderCards<T extends { id: number }>(items: T[], later: readonly number[]): T[] {
  const postponed = new Set(later);
  const fresh = items.filter((i) => !postponed.has(i.id));
  const back = later
    .map((id) => items.find((i) => i.id === id))
    .filter((i): i is T => i !== undefined);
  return [...fresh, ...back];
}

/** What letting go at this drag distance does. Right needs something to accept (a suggestion). */
export function swipeOutcome(dx: number, canAccept: boolean): "accept" | "later" | "back" {
  if (dx >= SWIPE_THRESHOLD && canAccept) return "accept";
  if (dx <= -SWIPE_THRESHOLD) return "later";
  return "back";
}

/** Where the card follows the finger: free to the left, held back to the right when there is nothing to accept. */
export function dragPosition(dx: number, canAccept: boolean): number {
  return !canAccept && dx > STUCK_RIGHT ? STUCK_RIGHT : dx;
}
