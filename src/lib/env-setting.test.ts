import { describe, expect, it } from "vitest";
import { setting } from "./env-setting";

const env = (e: Record<string, string>) => e as unknown as NodeJS.ProcessEnv;

describe("setting", () => {
  it("reads the ARNAQ_ name", () => {
    expect(setting(env({ ARNAQ_AI_USERS: "a,b" }), "AI_USERS")).toBe("a,b");
  });
  it("still reads the old KASBOEK_ name, so a running setup keeps working", () => {
    expect(setting(env({ KASBOEK_AI_USERS: "a" }), "AI_USERS")).toBe("a");
  });
  it("prefers the new name when both are set", () => {
    expect(setting(env({ ARNAQ_DEV_AUTH: "0", KASBOEK_DEV_AUTH: "1" }), "DEV_AUTH")).toBe("0");
  });
  it("is undefined when neither is set", () => {
    expect(setting(env({}), "ALLOW_LOCAL_DB")).toBeUndefined();
  });
});
