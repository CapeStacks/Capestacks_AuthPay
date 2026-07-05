"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../_components/api";

export default function WebsiteActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      await api(`/api/websites/${id}/${status === "active" ? "suspend" : "restore"}`, "POST");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className={status === "active" ? "danger" : ""} disabled={busy} onClick={toggle}>
      {status === "active" ? "Suspend" : "Restore"}
    </button>
  );
}
