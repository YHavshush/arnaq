import { describe, expect, it } from "vitest";
import { lineSplit } from "./chart-line";

const k = (...kinds: ("actual" | "mixed" | "forecast")[]) => kinds.map((kind) => ({ kind }));

describe("lineSplit", () => {
  it("draws the line solid up to the current month, dashed after it", () => {
    // Last month real, this month running, the rest ahead: Nov to Dec is solid.
    expect(lineSplit(k("actual", "mixed", "forecast", "forecast"))).toEqual({
      solidTo: 1,
      dashFrom: 1,
    });
  });

  it("is all solid when every month is real", () => {
    expect(lineSplit(k("actual", "actual"))).toEqual({ solidTo: 1, dashFrom: null });
  });

  it("is all dashed when the first month is already ahead", () => {
    expect(lineSplit(k("forecast", "forecast"))).toEqual({ solidTo: 0, dashFrom: 0 });
  });

  it("starts the dashes at the current month when there is no earlier month", () => {
    expect(lineSplit(k("mixed", "forecast"))).toEqual({ solidTo: 0, dashFrom: 0 });
  });
});
