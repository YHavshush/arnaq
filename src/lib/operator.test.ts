import { describe, expect, it } from "vitest";
import { messages } from "@/i18n/messages";
import { DEFAULT_SOURCE_URL, operator, resolveLegalDoc, sourceUrl } from "./operator";

const op = {
  name: "Sanne Voorbeeld",
  address: "Dorpsstraat 1, Utrecht",
  email: "hallo@voorbeeld.nl",
};
const env = (e: Record<string, string>) => e as unknown as NodeJS.ProcessEnv;

/** Every text of a resolved document, joined. */
function text(doc: ReturnType<typeof resolveLegalDoc>): string {
  return [
    doc.title,
    doc.intro,
    ...doc.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...s.bullets,
      ...(s.table ? [...s.table.head, ...s.table.rows.flat()] : []),
    ]),
  ].join("\n");
}

describe("operator", () => {
  it("reads the three settings, trimmed", () => {
    expect(
      operator(
        env({
          ARNAQ_OPERATOR_NAME: ` ${op.name} `,
          ARNAQ_OPERATOR_ADDRESS: op.address,
          ARNAQ_OPERATOR_EMAIL: op.email,
        }),
      ),
    ).toEqual(op);
  });

  it("is unset unless all three are filled in", () => {
    expect(operator(env({}))).toBeNull();
    expect(
      operator(env({ ARNAQ_OPERATOR_NAME: op.name, ARNAQ_OPERATOR_EMAIL: op.email })),
    ).toBeNull();
    expect(
      operator(
        env({
          ARNAQ_OPERATOR_NAME: op.name,
          ARNAQ_OPERATOR_ADDRESS: " ",
          ARNAQ_OPERATOR_EMAIL: op.email,
        }),
      ),
    ).toBeNull();
  });
});

describe("sourceUrl", () => {
  it("uses ARNAQ_SOURCE_URL when it is an https address, else the public repository", () => {
    expect(sourceUrl(env({ ARNAQ_SOURCE_URL: "https://git.example/me/arnaq" }))).toBe(
      "https://git.example/me/arnaq",
    );
    for (const bad of ["", "http://git.example/x", "javascript:alert(1)", "not a url"])
      expect(sourceUrl(env({ ARNAQ_SOURCE_URL: bad })), bad).toBe(DEFAULT_SOURCE_URL);
    expect(sourceUrl(env({}))).toBe(DEFAULT_SOURCE_URL);
    expect(DEFAULT_SOURCE_URL).toMatch(/^https:\/\/github\.com\//);
  });
});

describe("the privacy notice and the terms with the operator filled in", () => {
  for (const locale of ["en", "nl"] as const) {
    const { legal } = messages[locale];

    it(`${locale}: names who is responsible and how to reach them`, () => {
      const all =
        text(resolveLegalDoc(legal.privacy, legal, op)) +
        text(resolveLegalDoc(legal.terms, legal, op));
      expect(all).toContain(op.name);
      expect(all).toContain(op.address);
      expect(all).toContain(op.email);
    });

    it(`${locale}: without an operator, says so instead of naming anyone`, () => {
      const privacy = resolveLegalDoc(legal.privacy, legal, null);
      const terms = resolveLegalDoc(legal.terms, legal, null);
      const all = text(privacy) + text(terms);
      expect(all).toContain(legal.operator.controllerUnset);
      expect(all).toContain(legal.operator.contactUnset);
      expect(all).not.toMatch(/@/);
    });

    it(`${locale}: every paragraph becomes text`, () => {
      for (const doc of [legal.privacy, legal.terms])
        for (const o of [op, null])
          for (const s of resolveLegalDoc(doc, legal, o).sections)
            for (const p of s.paragraphs) expect(typeof p).toBe("string");
    });
  }
});
