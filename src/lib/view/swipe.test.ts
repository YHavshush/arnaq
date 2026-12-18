import { describe, expect, it } from "vitest";
import { SWIPE_THRESHOLD, dragPosition, orderCards, swipeOutcome } from "./swipe";

const cards = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];

describe("orderCards", () => {
  it("keeps the order when nothing was postponed", () => {
    expect(orderCards(cards, []).map((c) => c.id)).toEqual([1, 2, 3, 4]);
  });
  it("moves postponed cards to the back, oldest postponement first", () => {
    expect(orderCards(cards, [2, 1]).map((c) => c.id)).toEqual([3, 4, 2, 1]);
  });
  it("ignores postponed ids that are no longer in the list (already sorted)", () => {
    expect(orderCards(cards, [9, 3]).map((c) => c.id)).toEqual([1, 2, 4, 3]);
  });
});

describe("swipeOutcome", () => {
  it("accepts on a long right drag only when there is a suggestion", () => {
    expect(swipeOutcome(SWIPE_THRESHOLD, true)).toBe("accept");
    expect(swipeOutcome(SWIPE_THRESHOLD + 80, false)).toBe("back");
  });
  it("postpones on a long left drag, with or without a suggestion", () => {
    expect(swipeOutcome(-SWIPE_THRESHOLD, true)).toBe("later");
    expect(swipeOutcome(-SWIPE_THRESHOLD, false)).toBe("later");
  });
  it("springs back on a short drag", () => {
    expect(swipeOutcome(SWIPE_THRESHOLD - 1, true)).toBe("back");
    expect(swipeOutcome(-(SWIPE_THRESHOLD - 1), true)).toBe("back");
  });
});

describe("dragPosition", () => {
  it("follows the finger when the card can be accepted", () => {
    expect(dragPosition(150, true)).toBe(150);
  });
  it("holds the card back when dragged right without a suggestion", () => {
    expect(dragPosition(150, false)).toBe(24);
    expect(dragPosition(10, false)).toBe(10);
  });
  it("always follows to the left", () => {
    expect(dragPosition(-200, false)).toBe(-200);
  });
});
