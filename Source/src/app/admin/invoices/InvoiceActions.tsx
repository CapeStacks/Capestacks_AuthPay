"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../_components/api";

export default function InvoiceActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function act(action: string) {
    setBusy(action);
    try {
      await api(`/api/invoices/${id}/${action}`, "POST");
      router.refresh();
    } finally {
      setBusy("");
    }
  }

  if (status === "paid" || status === "cancelled") return <span className="muted">—</span>;

  return (
    <span className="row-actions">
      {status === "draft" && (
        <button disabled={!!busy} onClick={() => act("send")}>Send</button>
      )}
      <button className="secondary" disabled={!!busy} onClick={() => act("create-payment-link")}>Link</button>
      <button disabled={!!busy} onClick={() => act("mark-paid")}>Mark paid</button>
    </span>
  );
}
