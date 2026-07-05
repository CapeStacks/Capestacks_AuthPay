import { prisma } from "@/lib/prisma";
import { restoreWebsite } from "@/services/suspension";

/**
 * Generate a human-friendly sequential invoice number, e.g. CS-2026-0001.
 */
export async function nextInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.invoice.count({
    where: { invoiceNumber: { startsWith: `CS-${year}-` } },
  });
  return `CS-${year}-${String(count + 1).padStart(4, "0")}`;
}

/**
 * Mark an invoice as paid and run the downstream side effects:
 *  - set status=paid + paidAt
 *  - restore the linked website if it was suspended
 *  - set the client back to `active` if they have no remaining overdue/unpaid
 *    invoices.
 *
 * Used by both the manual "mark paid" endpoint and the Yoco webhook so the
 * behaviour is identical. Everything here is reversible and never deletes data.
 */
export async function markInvoicePaid(
  invoiceId: string,
  opts: { paidAt?: Date; yocoPaymentId?: string } = {}
) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { website: true },
  });
  if (!invoice) throw new Error(`Invoice ${invoiceId} not found`);

  const paidAt = opts.paidAt ?? new Date();

  const updated = await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: "paid",
      paidAt,
      ...(opts.yocoPaymentId ? { yocoPaymentId: opts.yocoPaymentId } : {}),
    },
    include: { website: true },
  });

  // Restore the website if it was suspended due to non-payment.
  if (updated.website && updated.website.status === "suspended") {
    await restoreWebsite(updated.website);
  }

  // Recompute client status: active if no remaining unpaid/overdue invoices.
  const outstanding = await prisma.invoice.count({
    where: {
      clientId: updated.clientId,
      status: { in: ["sent", "overdue"] },
    },
  });
  if (outstanding === 0) {
    await prisma.client.update({
      where: { id: updated.clientId },
      data: { status: "active" },
    });
  }

  return updated;
}
