import Link from "next/link";
import { prisma } from "@/lib/prisma";
import InvoiceActions from "./InvoiceActions";
import RunReminders from "./RunReminders";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  const invoices = await prisma.invoice.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { id: true, businessName: true } },
      website: { select: { domain: true } },
    },
  });

  return (
    <div>
      <h1>Invoices</h1>
      <RunReminders />
      <table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Client</th>
            <th>Website</th>
            <th>Amount</th>
            <th>Due</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((i) => (
            <tr key={i.id}>
              <td>{i.invoiceNumber}</td>
              <td><Link href={`/admin/clients/${i.client.id}`}>{i.client.businessName}</Link></td>
              <td>{i.website?.domain ?? <span className="muted">—</span>}</td>
              <td>{i.currency} {Number(i.amount).toFixed(2)}</td>
              <td>{i.dueDate.toISOString().slice(0, 10)}</td>
              <td><span className={`badge ${i.status}`}>{i.status}</span></td>
              <td><InvoiceActions id={i.id} status={i.status} /></td>
            </tr>
          ))}
          {invoices.length === 0 && (
            <tr><td colSpan={7} className="muted">No invoices yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
