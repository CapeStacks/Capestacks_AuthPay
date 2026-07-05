"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../_components/api";

// Manual admin trigger for the daily reminder + suspension scheduler.
export default function RunReminders() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string>("");

  async function run() {
    setBusy(true);
    setResult("");
    try {
      const summary = await api("/api/reminders/run", "POST");
      const total = Object.values(summary.counts ?? {}).reduce((a: number, b: any) => a + Number(b), 0);
      setResult(
        `Ran at ${summary.ranAt}. ${total} invoice(s) processed. ` +
          `Auto-suspend: ${summary.autoSuspendEnabled ? "ON" : "OFF"}. ` +
          `Suspended: ${summary.suspended?.length ?? 0}.`
      );
      router.refresh();
    } catch (e: any) {
      setResult(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ marginBottom: 16 }}>
      <button onClick={run} disabled={busy}>
        {busy ? "Running…" : "Run reminders now"}
      </button>
      {result && <p className="muted" style={{ marginTop: 8 }}>{result}</p>}
    </div>
  );
}
