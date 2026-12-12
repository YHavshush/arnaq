/**
 * An arnaq setting from the environment: `ARNAQ_<name>`, or the old `KASBOEK_<name>` (from before the rename) so a
 * running setup keeps working until its variables are renamed. The new name wins when both are set.
 */
export type SettingName = "DEV_AUTH" | "AI_USERS" | "ALLOW_LOCAL_DB";

export function setting(env: NodeJS.ProcessEnv, name: SettingName): string | undefined {
  return env[`ARNAQ_${name}`] ?? env[`KASBOEK_${name}`];
}
