import { prisma } from "@/lib/prisma";

/**
 * Admin safety controls.
 *
 * These constants are the defaults. Values stored in the SystemSetting table
 * override them at runtime so an admin can tune behaviour from the UI without
 * a redeploy.
 *
 * IMPORTANT: auto suspension is OFF by default. It must be enabled manually.
 */
export const DEFAULT_SETTINGS = {
  grace_period_days: 7, // suspend only after this many days overdue
  warning_day: 3, // send the suspension warning at this many days overdue
  auto_suspend_enabled: false, // master switch — off until infra automation is ready
} as const;

export type SettingKey = keyof typeof DEFAULT_SETTINGS;

function parseSettingValue(key: SettingKey, raw: string): number | boolean {
  const def = DEFAULT_SETTINGS[key];
  if (typeof def === "boolean") return raw === "true";
  const n = Number(raw);
  return Number.isFinite(n) ? n : (def as number);
}

/** Read a single setting, falling back to the constant default. */
export async function getSetting<K extends SettingKey>(
  key: K
): Promise<(typeof DEFAULT_SETTINGS)[K]> {
  const row = await prisma.systemSetting.findUnique({ where: { key } });
  if (!row) return DEFAULT_SETTINGS[key];
  return parseSettingValue(key, row.value) as (typeof DEFAULT_SETTINGS)[K];
}

/** Read every setting as a resolved object (defaults merged with DB values). */
export async function getAllSettings(): Promise<typeof DEFAULT_SETTINGS> {
  const rows = await prisma.systemSetting.findMany();
  const resolved: Record<string, number | boolean> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (row.key in DEFAULT_SETTINGS) {
      resolved[row.key] = parseSettingValue(row.key as SettingKey, row.value);
    }
  }
  return resolved as typeof DEFAULT_SETTINGS;
}

/** Persist a setting value (stored as a string). */
export async function setSetting(key: SettingKey, value: number | boolean): Promise<void> {
  await prisma.systemSetting.upsert({
    where: { key },
    update: { value: String(value) },
    create: { key, value: String(value) },
  });
}

/**
 * Whether auto-suspension is enabled. Resolves the DB setting first, but the
 * AUTO_SUSPEND_ENABLED env var acts as a hard kill switch: if it is explicitly
 * "false", auto-suspension stays off regardless of the DB value.
 */
export async function isAutoSuspendEnabled(): Promise<boolean> {
  if (process.env.AUTO_SUSPEND_ENABLED === "false") return false;
  return getSetting("auto_suspend_enabled");
}
