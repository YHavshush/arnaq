import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messages } from "@/i18n/messages";
import type { IncomeTaxYearSummary } from "@/lib/income-tax/summary";
import { IncomeTaxCard } from "./income-tax-card";

// Invented numbers.
const estimate: IncomeTaxYearSummary = {
  year: 2027,
  rate: 650,
  mode: "estimate",
  base: { received: 400000, expected: 900000 },
  soFar: 26000,
  expected: 84500,
  known: null,
  paid: 0,
  payments: [],
  owed: 26000,
  pocket: 10000,
  toSetAside: 16000,
};
const known: IncomeTaxYearSummary = {
  ...estimate,
  year: 2026,
  rate: 490,
  mode: "known",
  soFar: 33500,
  expected: 33500,
  known: 33500,
  paid: 10000,
  owed: 23500,
  pocket: 23500,
  toSetAside: 0,
};
const html = (
  year: IncomeTaxYearSummary,
  locale: "en" | "nl" = "en",
  pot = 0,
  today = "2026-12-12",
) =>
  renderToStaticMarkup(
    createElement(IncomeTaxCard, { year, pot, today, t: messages[locale], locale }),
  );

describe("IncomeTaxCard", () => {
  it("estimate mode, year still running: what is left to set aside, and until when more money still counts", () => {
    const out = html(estimate);
    expect(out).toContain("Still to set aside");
    expect(out).toContain("€160");
    expect(out).toContain("€100 of €260 set aside");
    expect(out).toContain("Counts what arrived until 31 Dec. More income can raise it.");
    expect(out).toContain("Expected for all of 2027");
    expect(out).toContain("€845");
    expect(out).toContain("6.5% of client income so far, without BTW");
    expect(out).toContain("In the income tax pocket");
  });

  it("leaves out the expected year when it is the same as what has arrived so far", () => {
    expect(html({ ...estimate, expected: estimate.soFar })).not.toContain("Expected for all of");
  });

  it("says nothing about an income tax pocket when there is none", () => {
    expect(html({ ...estimate, pocket: 0, toSetAside: 26000 })).not.toContain(
      "In the income tax pocket",
    );
  });

  it("estimate mode, year over: no note about money still arriving", () => {
    const out = html(estimate, "en", 0, "2028-01-05");
    expect(out).toContain("Still to set aside");
    expect(out).not.toContain("Counts what arrived");
  });

  it("known mode: the tax bill, what was paid and what is still to pay", () => {
    const out = html(known);
    expect(out).toContain("Covered");
    expect(out).toContain("Tax bill for 2026");
    expect(out).toContain("€335");
    expect(out).toContain("Paid to the tax office");
    expect(out).toContain("Still to pay");
    expect(out).not.toContain("Expected for all of");
  });

  it("counts the part of the savings that is the income tax pot as set aside", () => {
    const out = html(estimate, "en", 16000);
    expect(out).toContain("Of which in your savings");
    expect(out).toContain("€260 of €260 set aside");
    expect(out).toContain("Covered");
    // The pot never fills more than the gap.
    expect(html(estimate, "en", 99999)).toBe(out);
  });

  it("speaks Dutch with a comma in the rate", () => {
    const out = html(estimate, "nl");
    expect(out).toContain("Telt wat er tot en met 31 dec binnenkomt");
    expect(out).toContain("Verwacht over heel 2027");
    expect(out).toContain("6,5%");
    expect(html(known, "nl")).toContain("Aanslag over 2026");
  });
});
