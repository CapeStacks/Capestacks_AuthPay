import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyYocoWebhookSignature, handleYocoWebhook } from "@/services/yoco";
import { markInvoicePaid } from "@/services/invoices";

/**
 * POST /api/webhooks/yoco
 *
 * 1. Verify the webhook signature (placeholder).
 * 2. Parse the payment event.
 * 3. Find the invoice by yoco_checkout_id or yoco_payment_id.
 * 4. Mark it paid + set paid_at.
 * 5. Restore the website if suspended; set client active if no overdue
 *    invoices remain. (Both handled inside markInvoicePaid.)
 *
 * NOTE: this endpoint is intentionally NOT behind admin auth — Yoco calls it
 * directly. Security comes from signature verification instead.
 */
export const POST = async (req: NextRequest) => {
  const rawBody = await req.text();

  // Yoco typically sends the signature in a header; adjust name when known.
  const signature = req.headers.get("yoco-signature") ?? req.headers.get("x-yoco-signature");
  if (!verifyYocoWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = handleYocoWebhook(parsed);

  // Only act on successful payments.
  if (!event.type.includes("succeed") && !event.type.includes("paid")) {
    return NextResponse.json({ received: true, ignored: event.type });
  }

  // Locate the invoice by checkout id or payment id.
  const invoice = await prisma.invoice.findFirst({
    where: {
      OR: [
        event.checkoutId ? { yocoCheckoutId: event.checkoutId } : {},
        event.paymentId ? { yocoPaymentId: event.paymentId } : {},
      ].filter((c) => Object.keys(c).length > 0),
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found for event" }, { status: 404 });
  }

  // Record the payment.
  await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      amount: event.amount != null ? event.amount / 100 : invoice.amount,
      currency: event.currency ?? invoice.currency,
      status: "succeeded",
      yocoPaymentId: event.paymentId,
      rawPayload: event.raw as any,
    },
  });

  // Mark paid + restore website + recompute client status.
  await markInvoicePaid(invoice.id, {
    paidAt: new Date(),
    yocoPaymentId: event.paymentId,
  });

  return NextResponse.json({ received: true, invoice: invoice.invoiceNumber, status: "paid" });
};
