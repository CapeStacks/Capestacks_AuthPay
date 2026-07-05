import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { DEFAULT_SETTINGS, getAllSettings, setSetting, SettingKey } from "@/lib/settings";

// GET /api/settings — resolved settings (defaults merged with DB overrides).
export const GET = requireAuth(async () => {
  const settings = await getAllSettings();
  return NextResponse.json({
    ...settings,
    // Surface the env kill switch so the UI can show when it's forced off.
    autoSuspendEnvKillSwitch: process.env.AUTO_SUSPEND_ENABLED === "false",
  });
});

// PUT /api/settings — update one or more safety settings.
export const PUT = requireAuth(async (req: NextRequest) => {
  const body = (await req.json()) ?? {};
  const updates: Partial<Record<SettingKey, number | boolean>> = {};

  for (const key of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) {
    if (key in body) {
      const def = DEFAULT_SETTINGS[key];
      updates[key] = typeof def === "boolean" ? Boolean(body[key]) : Number(body[key]);
    }
  }

  for (const [key, value] of Object.entries(updates)) {
    await setSetting(key as SettingKey, value as number | boolean);
  }

  return NextResponse.json(await getAllSettings());
});
