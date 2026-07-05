import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

// PUT /api/websites/:id — edit website details.
export const PUT = requireAuth(async (req: NextRequest, ctx: { params: { id: string } }) => {
  const body = await req.json();
  const {
    domain,
    monthlyFee,
    hostingType,
    suspensionMethod,
    serverIdentifier,
    cloudflareZoneId,
    status,
  } = body ?? {};
  try {
    const website = await prisma.website.update({
      where: { id: ctx.params.id },
      data: {
        domain,
        monthlyFee,
        hostingType,
        suspensionMethod,
        serverIdentifier,
        cloudflareZoneId,
        status,
      },
    });
    return NextResponse.json(website);
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
});
