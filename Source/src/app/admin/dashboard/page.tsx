import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function money(n: number, currency = "ZAR") {
  return `${currency} ${n.toFixed(2)}`;
}

export default async function DashboardPage() {
  const now = new Date();
  const in14 = new Date(now);
  in14.setDate(now.getDate() + 14);

  const [
    totalClients,
    activeClients,
    overdueInvoices,
    suspendedWebsites,
    mrrAgg,
    upcoming,
  ] = await Promise.all([
    prisma.client.count(),
    prisma.client.count({ where: { status: "active" } }),
    prisma.invoice.count({ where: { status: "overdue" } }),
    prisma.website.count({ where: { status: "suspended" } }),
    // MRR = sum of monthly hosting fees for websites of non-suspended clients.
    prisma.website.aggregate({
      _sum: { monthlyFee: true },
      where: { client: { status: { not: "suspended" } } },
    }),
    prisma.invoice.findMany({
      where: { status: { in: ["sent", "overdue"] }, dueDate: { lte: in14 } },
      orderBy: { dueDate: "asc" },
      take: 10,
      include: { client: { select: { businessName: true } } },
    }),
  ]);

  const mrr = Number(mrrAgg._sum.monthlyFee ?? 0);

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="cards">
        <div className="card">
          <div className="label">Total clients</div>
          <div className="value">{totalClients}</div>
        </div>
        <div className="card">
          <div className="label">Active clients</div>
          <div className="value">{activeClients}</div>
        </div>
        <div className="card">
          <div className="label">Overdue invoices</div>
          <div className="value">{overdueInvoices}</div>
        </div>
        <div className="card">
          <div className="label">Suspended websites</div>
          <div className="value">{suspendedWebsites}</div>
        </div>
        <div className="card">
          <div className="label">Monthly recurring revenue</div>
          <div className="value">{money(mrr)}</div>
        </div>
      </div>

      <h2>Upcoming due invoices (next 14 days)</h2>
      {upcoming.length === 0 ? (
        <p className="muted">No invoices due in the next two weeks.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Client</th>
              <th>Amount</th>
              <th>Due</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {upcoming.map((inv) => (
              <tr key={inv.id}>
                <td>
                  <Link href="/admin/invoices">{inv.invoiceNumber}</Link>
                </td>
                <td>{inv.client.businessName}</td>
                <td>{money(Number(inv.amount), inv.currency)}</td>
                <td>{inv.dueDate.toISOString().slice(0, 10)}</td>
                <td>
                  <span className={`badge ${inv.status}`}>{inv.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
