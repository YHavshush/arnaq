import type { LegalDoc, legal as legalEn } from "@/i18n/messages/en/legal";

/**
 * Whoever runs this copy of arnaq: named on the privacy and terms pages as the controller and the contact. Set with
 * `ARNAQ_OPERATOR_NAME`, `ARNAQ_OPERATOR_ADDRESS` and `ARNAQ_OPERATOR_EMAIL`; until all three are set the pages say
 * the details have not been filled in, so a self-hosted copy never shows someone else's name.
 */
export interface Operator {
  name: string;
  address: string;
  email: string;
}

export function operator(env: NodeJS.ProcessEnv = process.env): Operator | null {
  const name = env.ARNAQ_OPERATOR_NAME?.trim() ?? "";
  const address = env.ARNAQ_OPERATOR_ADDRESS?.trim() ?? "";
  const email = env.ARNAQ_OPERATOR_EMAIL?.trim() ?? "";
  return name && address && email ? { name, address, email } : null;
}

/** The public repository; a copy that runs changed code should set `ARNAQ_SOURCE_URL` to its own (AGPL section 13). */
export const DEFAULT_SOURCE_URL = "https://github.com/YHavshush/arnaq";

/** Where the "Source code" links point: `ARNAQ_SOURCE_URL` when it is an https address, else the public repository. */
export function sourceUrl(env: NodeJS.ProcessEnv = process.env): string {
  const raw = env.ARNAQ_SOURCE_URL?.trim();
  if (!raw) return DEFAULT_SOURCE_URL;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.href : DEFAULT_SOURCE_URL;
  } catch {
    return DEFAULT_SOURCE_URL;
  }
}

/** A legal document with its operator paragraphs written out as whole sentences for this copy's operator. */
export function resolveLegalDoc(
  doc: LegalDoc,
  legal: Pick<typeof legalEn, "operator">,
  op: Operator | null,
): LegalDoc<string> {
  const t = legal.operator;
  const sentence = (slot: "controller" | "rights" | "contact"): string => {
    if (slot === "controller")
      return op ? t.controller(op.name, op.address, op.email) : t.controllerUnset;
    if (slot === "rights") return op ? t.rights(op.email) : t.rightsUnset;
    return op ? t.contact(op.name, op.address, op.email) : t.contactUnset;
  };
  return {
    ...doc,
    sections: doc.sections.map((s) => ({
      ...s,
      paragraphs: s.paragraphs.map((p) => (typeof p === "string" ? p : sentence(p.operator))),
    })),
  };
}
