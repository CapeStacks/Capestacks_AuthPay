import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ClientDetail from "./ClientDetail";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({ params }: { params: { id: string } }) {
  const client = await prisma.client.findUnique({
    where: { id: params.id },
    include: {
      websites: { orderBy: { createdAt: "desc" } },
      invoices: { orderBy: { createdAt: "desc" } },
      reminderLogs: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });
  if (!client) notFound();

  // Convert Decimal/Date to plain JSON-safe values for the client component.
  const data = {
    id: client.id,
    businessName: client.businessName,
    contactPerson: client.contactPerson,
    email: client.email,
    phoneNumber: client.phoneNumber ?? "",
    whatsappNumber: client.whatsappNumber ?? "",
    status: client.status,
    websites: client.websites.map((w) => ({
      id: w.id,
      domain: w.domain,
      monthlyFee: Number(w.monthlyFee),
      hostingType: w.hostingType,
      suspensionMethod: w.suspensionMethod,
      status: w.status,
      serverIdentifier: w.serverIdentifier ?? "",
      cloudflareZoneId: w.cloudflareZoneId ?? "",
    })),
    invoices: client.invoices.map((i) => ({
      id: i.id,
      invoiceNumber: i.invoiceNumber,
      amount: Number(i.amount),
      currency: i.currency,
      dueDate: i.dueDate.toISOString().slice(0, 10),
      status: i.status,
      paymentLink: i.paymentLink ?? "",
      paidAt: i.paidAt ? i.paidAt.toISOString().slice(0, 10) : "",
      websiteId: i.websiteId ?? "",
    })),
    reminderLogs: client.reminderLogs.map((r) => ({
      id: r.id,
      channel: r.channel,
      reminderType: r.reminderType,
      status: r.status,
      message: r.message,
      createdAt: r.createdAt.toISOString().slice(0, 16).replace("T", " "),
    })),
  };

  return (
    <div>
      <p className="muted">
        <Link href="/admin/clients">← Clients</Link>
      </p>
      <ClientDetail client={data} />
    </div>
  );
}
