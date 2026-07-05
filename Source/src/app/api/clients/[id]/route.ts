import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

// GET /api/clients/:id — a single client with related records.
export const GET = requireAuth(async (_req: NextRequest, ctx: { params: { id: string } }) => {
  const client = await prisma.client.findUnique({
    where: { id: ctx.params.id },
    include: {
      websites: true,
      invoices: { orderBy: { createdAt: "desc" } },
      reminderLogs: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });
  if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(client);
});

// PUT /api/clients/:id — edit client details.
export const PUT = requireAuth(async (req: NextRequest, ctx: { params: { id: string } }) => {
  const body = await req.json();
  const { businessName, contactPerson, email, phoneNumber, whatsappNumber, status } = body ?? {};
  try {
    const client = await prisma.client.update({
      where: { id: ctx.params.id },
      data: { businessName, contactPerson, email, phoneNumber, whatsappNumber, status },
    });
    return NextResponse.json(client);
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
});
