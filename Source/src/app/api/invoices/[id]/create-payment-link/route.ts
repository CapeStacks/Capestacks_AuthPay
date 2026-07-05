import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { createYocoCheckout } from "@/services/yoco";

// POST /api/invoices/:id/create-payment-link — create (or recreate) a Yoco
// checkout/payment link for the invoice. Placeholder until real Yoco wired up.
export const POST = requireAuth(async (_req: NextRequest, ctx: { params: { id: string } }) => {
  const invoice = await prisma.invoice.findUnique({ where: { id: ctx.params.id } });
  if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { checkoutId, paymentLink } = await createYocoCheckout(invoice);
  return NextResponse.json({ checkoutId, paymentLink });
});
