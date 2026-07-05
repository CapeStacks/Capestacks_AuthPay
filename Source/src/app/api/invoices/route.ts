import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { nextInvoiceNumber } from "@/services/invoices";

// GET /api/invoices — list invoices (optionally filtered by clientId/status).
export const GET = requireAuth(async (req: NextRequest) => {
  const clientId = req.nextUrl.searchParams.get("clientId") ?? undefined;
  const status = req.nextUrl.searchParams.get("status") ?? undefined;
  const invoices = await prisma.invoice.findMany({
    where: {
      ...(clientId ? { clientId } : {}),
      ...(status ? { status: status as any } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { id: true, businessName: true } },
      website: { select: { id: true, domain: true } },
    },
  });
  return NextResponse.json(invoices);
});

// POST /api/invoices — create an invoice (defaults to draft).
export const POST = requireAuth(async (req: NextRequest) => {
  const body = await req.json();
  const { clientId, websiteId, amount, currency, dueDate } = body ?? {};
  if (!clientId || amount == null || !dueDate) {
    return NextResponse.json(
      { error: "clientId, amount and dueDate are required" },
      { status: 400 }
    );
  }
  const invoice = await prisma.invoice.create({
    data: {
      clientId,
      websiteId: websiteId || null,
      invoiceNumber: await nextInvoiceNumber(),
      amount,
      currency: currency ?? "ZAR",
      dueDate: new Date(dueDate),
      status: "draft",
    },
  });
  return NextResponse.json(invoice, { status: 201 });
});
