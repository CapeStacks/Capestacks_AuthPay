import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { markInvoicePaid } from "@/services/invoices";

// POST /api/invoices/:id/mark-paid — manual admin override to record payment.
// Restores the linked website and updates client status automatically.
export const POST = requireAuth(async (_req: NextRequest, ctx: { params: { id: string } }) => {
  try {
    const updated = await markInvoicePaid(ctx.params.id);
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 404 });
  }
});
