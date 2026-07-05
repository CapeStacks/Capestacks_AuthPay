import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { suspendWebsite } from "@/services/suspension";

// POST /api/websites/:id/suspend — manual admin override to suspend a website.
export const POST = requireAuth(async (_req: NextRequest, ctx: { params: { id: string } }) => {
  const website = await prisma.website.findUnique({ where: { id: ctx.params.id } });
  if (!website) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await suspendWebsite(website);

  await prisma.reminderLog.create({
    data: {
      clientId: website.clientId,
      channel: "email",
      reminderType: "suspension_warning",
      status: "sent",
      message: `Website ${website.domain} manually suspended by admin (method: ${website.suspensionMethod}).`,
    },
  });

  return NextResponse.json(updated);
});
