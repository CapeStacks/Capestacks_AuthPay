import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

// GET /api/clients — list all clients with counts.
export const GET = requireAuth(async () => {
  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { websites: true, invoices: true } } },
  });
  return NextResponse.json(clients);
});

// POST /api/clients — create a client.
export const POST = requireAuth(async (req: NextRequest) => {
  const body = await req.json();
  const { businessName, contactPerson, email, phoneNumber, whatsappNumber } = body ?? {};
  if (!businessName || !contactPerson || !email) {
    return NextResponse.json(
      { error: "businessName, contactPerson and email are required" },
      { status: 400 }
    );
  }
  const client = await prisma.client.create({
    data: { businessName, contactPerson, email, phoneNumber, whatsappNumber },
  });
  return NextResponse.json(client, { status: 201 });
});
