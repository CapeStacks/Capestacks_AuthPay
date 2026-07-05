import Link from "next/link";
import { prisma } from "@/lib/prisma";
import WebsiteActions from "./WebsiteActions";

export const dynamic = "force-dynamic";

export default async function WebsitesPage() {
  const websites = await prisma.website.findMany({
    orderBy: { createdAt: "desc" },
    include: { client: { select: { id: true, businessName: true } } },
  });

  return (
    <div>
      <h1>Websites</h1>
      <p className="muted">Add websites from a client&apos;s detail page.</p>
      <table>
        <thead>
          <tr>
            <th>Domain</th>
            <th>Client</th>
            <th>Monthly fee</th>
            <th>Hosting</th>
            <th>Method</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {websites.map((w) => (
            <tr key={w.id}>
              <td>{w.domain}</td>
              <td><Link href={`/admin/clients/${w.client.id}`}>{w.client.businessName}</Link></td>
              <td>ZAR {Number(w.monthlyFee).toFixed(2)}</td>
              <td>{w.hostingType}</td>
              <td>{w.suspensionMethod}</td>
              <td><span className={`badge ${w.status}`}>{w.status}</span></td>
              <td><WebsiteActions id={w.id} status={w.status} /></td>
            </tr>
          ))}
          {websites.length === 0 && (
            <tr><td colSpan={7} className="muted">No websites yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
