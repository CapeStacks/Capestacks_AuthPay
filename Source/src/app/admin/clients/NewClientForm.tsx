"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../_components/api";

export default function NewClientForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    businessName: "",
    contactPerson: "",
    email: "",
    phoneNumber: "",
    whatsappNumber: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api("/api/clients", "POST", form);
      setForm({ businessName: "", contactPerson: "", email: "", phoneNumber: "", whatsappNumber: "" });
      setOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} style={{ marginBottom: 16 }}>
        + Add client
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="form-grid">
      <div>
        <label>Business name *</label>
        <input value={form.businessName} onChange={(e) => set("businessName", e.target.value)} required />
      </div>
      <div>
        <label>Contact person *</label>
        <input value={form.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} required />
      </div>
      <div>
        <label>Email *</label>
        <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
      </div>
      <div>
        <label>Phone number</label>
        <input value={form.phoneNumber} onChange={(e) => set("phoneNumber", e.target.value)} />
      </div>
      <div>
        <label>WhatsApp number</label>
        <input value={form.whatsappNumber} onChange={(e) => set("whatsappNumber", e.target.value)} />
      </div>
      <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8, marginTop: 8 }}>
        <button type="submit" disabled={saving}>{saving ? "Saving…" : "Create client"}</button>
        <button type="button" className="secondary" onClick={() => setOpen(false)}>Cancel</button>
        {error && <span style={{ color: "var(--cs-red)" }}>{error}</span>}
      </div>
    </form>
  );
}
