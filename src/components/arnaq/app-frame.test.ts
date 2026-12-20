import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppFrame } from "./app-frame";

describe("AppFrame", () => {
  const html = renderToStaticMarkup(createElement(AppFrame));

  it("is marked as the frame and as busy", () => {
    expect(html).toContain("data-app-frame");
    expect(html).toContain('aria-busy="true"');
  });

  it("has nothing to click", () => {
    expect(html).not.toContain("<a ");
    expect(html).not.toContain("<button");
    expect(html).not.toMatch(/tabindex|role="link"|role="button"/);
  });

  it("shows no text at all (no language is known yet)", () => {
    const text = html
      .replace(/<style[\s\S]*?<\/style>/g, "")
      .replace(/<[^>]*>/g, "")
      .trim();
    expect(text).toBe("");
  });
});
