"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../_components/api";

type Website = {
  id: string;
  domain: string;
  monthlyFee: number;
  hostingType: string;
  suspensionMethod: string;
  status: string;
  serverIdentifier: string;
  cloudflareZoneId: string;
};
type Invoice = {
  id: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  dueDate: string;
  status: string;
  paymentLink: string;
  paidAt: string;
  websiteId: string;
};
type ReminderLog = {
  id: string;
  channel: string;
  reminderType: string;
  status: string;
  message: string;
  createdAt: string;
};
type ClientData = {
  id: string;
  businessName: string;
  contactPerson: string;
  email: string;
  phoneNumber: string;
  whatsappNumber: string;
  status: string;
  websites: Website[];
  invoices: Invoice[];
  reminderLogs: ReminderLog[];
};

function money(n: number, c = "ZAR") {
  return `${c} ${n.toFixed(2)}`;
}

export default function ClientDetail({ client }: { client: ClientData }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    setErr("");
    try {
      await fn();
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(null);
    }
  }

  // --- Client edit ---------------------------------------------------------
  const [form, setForm] = useState({
    businessName: client.businessName,
    contactPerson: client.contactPerson,
    email: client.email,
    phoneNumber: client.phoneNumber,
    whatsappNumber: client.whatsappNumber,
  });

  // --- New website ---------------------------------------------------------
  const [web, setWeb] = useState({
    domain: "",
    monthlyFee: "0",
    hostingType: "other",
    suspensionMethod: "manual",
    serverIdentifier: "",
    cloudflareZoneId: "",
  });

  // --- New invoice ---------------------------------------------------------
  const [inv, setInv] = useState({ amount: "", currency: "ZAR", dueDate: "", websiteId: "" });

  return (
    <div>
      <h1>
        {client.businessName} <span className={`badge ${client.status}`}>{client.status}</span>
      </h1>
      {err && <p style={{ color: "var(--cs-red)" }}>{err}</p>}

      {/* Edit client */}
      <h2>Client details</h2>
      <div className="form-grid">
        <div>
          <label>Business name</label>
          <input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
        </div>
        <div>
          <label>Contact person</label>
          <input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
        </div>
        <div>
          <label>Email</label>
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label>Phone</label>
          <input value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
        </div>
        <div>
          <label>WhatsApp</label>
          <input value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <button
            disabled={busy === "edit"}
            onClick={() => run("edit", () => api(`/api/clients/${client.id}`, "PUT", form))}
          >
            Save changes
          </button>
        </div>
      </div>

      {/* Websites */}
      <h2>Websites</h2>
      <table>
        <thead>
          <tr>
            <th>Domain</th>
            <th>Monthly fee</th>
            <th>Hosting</th>
            <th>Method</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {client.websites.map((w) => (
            <tr key={w.id}>
              <td>{w.domain}</td>
              <td>{money(w.monthlyFee)}</td>
              <td>{w.hostingType}</td>
              <td>{w.suspensionMethod}</td>
              <td><span className={`badge ${w.status}`}>{w.status}</span></td>
              <td className="row-actions">
                {w.status === "active" ? (
                  <button
                    className="danger"
                    disabled={busy === `sus-${w.id}`}
                    onClick={() => run(`sus-${w.id}`, () => api(`/api/websites/${w.id}/suspend`, "POST"))}
                  >
                    Suspend
                  </button>
                ) : (
                  <button
                    disabled={busy === `res-${w.id}`}
                    onClick={() => run(`res-${w.id}`, () => api(`/api/websites/${w.id}/restore`, "POST"))}
                  >
                    Restore
                  </button>
                )}
              </td>
            </tr>
          ))}
          {client.websites.length === 0 && (
            <tr><td colSpan={6} className="muted">No websites yet.</td></tr>
          )}
        </tbody>
      </table>

      <div className="form-grid" style={{ marginTop: 12 }}>
        <div>
          <label>Domain</label>
          <input value={web.domain} onChange={(e) => setWeb({ ...web, domain: e.target.value })} placeholder="example.co.za" />
        </div>
        <div>
          <label>Monthly fee (ZAR)</label>
          <input type="number" value={web.monthlyFee} onChange={(e) => setWeb({ ...web, monthlyFee: e.target.value })} />
        </div>
        <div>
          <label>Hosting type</label>
          <select value={web.hostingType} onChange={(e) => setWeb({ ...web, hostingType: e.target.value })}>
            <option value="vps">vps</option>
            <option value="s3">s3</option>
            <option value="cloudflare">cloudflare</option>
            <option value="other">other</option>
          </select>
        </div>
        <div>
          <label>Suspension method</label>
          <select value={web.suspensionMethod} onChange={(e) => setWeb({ ...web, suspensionMethod: e.target.value })}>
            <option value="manual">manual</option>
            <option value="nginx">nginx</option>
            <option value="cloudflare">cloudflare</option>
            <option value="container">container</option>
          </select>
        </div>
        <div>
          <label>Server identifier</label>
          <input value={web.serverIdentifier} onChange={(e) => setWeb({ ...web, serverIdentifier: e.target.value })} />
        </div>
        <div>
          <label>Cloudflare zone id</label>
          <input value={web.cloudflareZoneId} onChange={(e) => setWeb({ ...web, cloudflareZoneId: e.target.value })} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <button
            disabled={busy === "newweb" || !web.domain}
            onClick={() =>
              run("newweb", async () => {
                await api("/api/websites", "POST", { clientId: client.id, ...web, monthlyFee: Number(web.monthlyFee) });
                setWeb({ domain: "", monthlyFee: "0", hostingType: "other", suspensionMethod: "manual", serverIdentifier: "", cloudflareZoneId: "" });
              })
            }
          >
            + Add website
          </button>
        </div>
      </div>

      {/* Invoices */}
      <h2>Invoices</h2>
      <table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Amount</th>
            <th>Due</th>
            <th>Status</th>
            <th>Payment link</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {client.invoices.map((i) => (
            <tr key={i.id}>
              <td>{i.invoiceNumber}</td>
              <td>{money(i.amount, i.currency)}</td>
              <td>{i.dueDate}</td>
              <td><span className={`badge ${i.status}`}>{i.status}</span></td>
              <td>{i.paymentLink ? <a href={i.paymentLink} target="_blank" rel="noreferrer">link</a> : <span className="muted">—</span>}</td>
              <td className="row-actions">
                {i.status === "draft" && (
                  <button disabled={busy === `send-${i.id}`} onClick={() => run(`send-${i.id}`, () => api(`/api/invoices/${i.id}/send`, "POST"))}>Send</button>
                )}
                {i.status !== "paid" && i.status !== "cancelled" && (
                  <>
                    <button className="secondary" disabled={busy === `link-${i.id}`} onClick={() => run(`link-${i.id}`, () => api(`/api/invoices/${i.id}/create-payment-link`, "POST"))}>Payment link</button>
                    <button disabled={busy === `paid-${i.id}`} onClick={() => run(`paid-${i.id}`, () => api(`/api/invoices/${i.id}/mark-paid`, "POST"))}>Mark paid</button>
                  </>
                )}
              </td>
            </tr>
          ))}
          {client.invoices.length === 0 && (
            <tr><td colSpan={6} className="muted">No invoices yet.</td></tr>
          )}
        </tbody>
      </table>

      <div className="form-grid" style={{ marginTop: 12 }}>
        <div>
          <label>Amount</label>
          <input type="number" value={inv.amount} onChange={(e) => setInv({ ...inv, amount: e.target.value })} />
        </div>
        <div>
          <label>Currency</label>
          <input value={inv.currency} onChange={(e) => setInv({ ...inv, currency: e.target.value })} />
        </div>
        <div>
          <label>Due date</label>
          <input type="date" value={inv.dueDate} onChange={(e) => setInv({ ...inv, dueDate: e.target.value })} />
        </div>
        <div>
          <label>Website (optional)</label>
          <select value={inv.websiteId} onChange={(e) => setInv({ ...inv, websiteId: e.target.value })}>
            <option value="">— none —</option>
            {client.websites.map((w) => (
              <option key={w.id} value={w.id}>{w.domain}</option>
            ))}
          </select>
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <button
            disabled={busy === "newinv" || !inv.amount || !inv.dueDate}
            onClick={() =>
              run("newinv", async () => {
                await api("/api/invoices", "POST", {
                  clientId: client.id,
                  websiteId: inv.websiteId || null,
                  amount: Number(inv.amount),
                  currency: inv.currency,
                  dueDate: inv.dueDate,
                });
                setInv({ amount: "", currency: "ZAR", dueDate: "", websiteId: "" });
              })
            }
          >
            + Create invoice
          </button>
        </div>
      </div>

      {/* Reminder history */}
      <h2>Reminder history</h2>
      <table>
        <thead>
          <tr>
            <th>When</th>
            <th>Channel</th>
            <th>Type</th>
            <th>Status</th>
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
          {client.reminderLogs.map((r) => (
            <tr key={r.id}>
              <td>{r.createdAt}</td>
              <td>{r.channel}</td>
              <td>{r.reminderType}</td>
              <td><span className={`badge ${r.status === "sent" ? "active" : "suspended"}`}>{r.status}</span></td>
              <td className="muted">{r.message}</td>
            </tr>
          ))}
          {client.reminderLogs.length === 0 && (
            <tr><td colSpan={5} className="muted">No reminders logged yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
