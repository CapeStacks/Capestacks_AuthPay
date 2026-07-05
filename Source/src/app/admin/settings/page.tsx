import { getAllSettings } from "@/lib/settings";
import SettingsForm from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await getAllSettings();
  const initial = {
    ...settings,
    autoSuspendEnvKillSwitch: process.env.AUTO_SUSPEND_ENABLED === "false",
  };

  return (
    <div>
      <h1>Settings</h1>
      <p className="muted">Admin safety controls for the automatic suspension system.</p>
      <SettingsForm initial={initial} />
    </div>
  );
}
