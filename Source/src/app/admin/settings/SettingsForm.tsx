"use client";

import { useState } from "react";
import { api } from "../_components/api";

type Settings = {
  grace_period_days: number;
  warning_day: number;
  auto_suspend_enabled: boolean;
  autoSuspendEnvKillSwitch: boolean;
};

export default function SettingsForm({ initial }: { initial: Settings }) {
  const [s, setS] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setSaved(false);
    try {
      await api("/api/settings", "PUT", {
        grace_period_days: s.grace_period_days,
        warning_day: s.warning_day,
        auto_suspend_enabled: s.auto_suspend_enabled,
      });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-grid">
      <div>
        <label>Grace period (days overdue before suspension)</label>
        <input
          type="number"
          value={s.grace_period_days}
          onChange={(e) => setS({ ...s, grace_period_days: Number(e.target.value) })}
        />
      </div>
      <div>
        <label>Warning day (days overdue to send suspension warning)</label>
        <input
          type="number"
          value={s.warning_day}
          onChange={(e) => setS({ ...s, warning_day: Number(e.target.value) })}
        />
      </div>
      <div style={{ gridColumn: "1 / -1" }}>
        <label>
          <input
            type="checkbox"
            style={{ width: "auto", marginRight: 8 }}
            checked={s.auto_suspend_enabled}
            disabled={s.autoSuspendEnvKillSwitch}
            onChange={(e) => setS({ ...s, auto_suspend_enabled: e.target.checked })}
          />
          Enable automatic suspension
        </label>
        {s.autoSuspendEnvKillSwitch ? (
          <p style={{ color: "var(--cs-red)" }}>
            Auto-suspend is force-disabled by the AUTO_SUSPEND_ENABLED=false environment variable.
            Change the env var to allow enabling it here.
          </p>
        ) : (
          <p className="muted">
            ⚠️ Off by default. Only enable once Nginx/Cloudflare/container automation is connected
            and tested. Manual suspend/restore always remains available.
          </p>
        )}
      </div>
      <div style={{ gridColumn: "1 / -1" }}>
        <button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>
        {saved && <span style={{ color: "var(--cs-green)", marginLeft: 12 }}>Saved.</span>}
      </div>
    </div>
  );
}
