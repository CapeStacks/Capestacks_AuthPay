import Link from "next/link";
import { prisma } from "@/lib/prisma";
import NewClientForm from "./NewClientForm";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { websites: true, invoices: true } } },
  });

  return (
    <div>
      <h1>Clients</h1>
      <NewClientForm />
      <table>
        <thead>
          <tr>
            <th>Business</th>
            <th>Contact</th>
            <th>Email</th>
            <th>Status</th>
            <th>Websites</th>
            <th>Invoices</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((c) => (
            <tr key={c.id}>
              <td>
                <Link href={`/admin/clients/${c.id}`}>{c.businessName}</Link>
              </td>
              <td>{c.contactPerson}</td>
              <td>{c.email}</td>
              <td>
                <span className={`badge ${c.status}`}>{c.status}</span>
              </td>
              <td>{c._count.websites}</td>
              <td>{c._count.invoices}</td>
            </tr>
          ))}
          {clients.length === 0 && (
            <tr>
              <td colSpan={6} className="muted">No clients yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
