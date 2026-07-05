import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { createYocoCheckout } from "@/services/yoco";

// POST /api/invoices/:id/send — mark a draft invoice as sent. Also ensures a
// Yoco payment link exists (placeholder) and logs the send.
export const POST = requireAuth(async (_req: NextRequest, ctx: { params: { id: string } }) => {
  const invoice = await prisma.invoice.findUnique({ where: { id: ctx.params.id } });
  if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Create a payment link if one doesn't exist yet (placeholder Yoco call).
  if (!invoice.paymentLink) {
    await createYocoCheckout(invoice);
  }

  const updated = await prisma.invoice.update({
    where: { id: invoice.id },
    data: { status: invoice.status === "draft" ? "sent" : invoice.status },
    include: { client: true },
  });

  // TODO: send the invoice to the client via email/WhatsApp once integrated.
  await prisma.reminderLog.create({
    data: {
      clientId: updated.clientId,
      invoiceId: updated.id,
      channel: "email",
      reminderType: "due_today",
      status: "sent",
      message: `Invoice ${updated.invoiceNumber} sent to ${updated.client.email}.`,
    },
  });

  return NextResponse.json(updated);
});
