import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

// GET /api/websites — list all websites (optionally filtered by clientId).
export const GET = requireAuth(async (req: NextRequest) => {
  const clientId = req.nextUrl.searchParams.get("clientId") ?? undefined;
  const websites = await prisma.website.findMany({
    where: clientId ? { clientId } : undefined,
    orderBy: { createdAt: "desc" },
    include: { client: { select: { id: true, businessName: true } } },
  });
  return NextResponse.json(websites);
});

// POST /api/websites — add a website to a client.
export const POST = requireAuth(async (req: NextRequest) => {
  const body = await req.json();
  const {
    clientId,
    domain,
    monthlyFee,
    hostingType,
    suspensionMethod,
    serverIdentifier,
    cloudflareZoneId,
  } = body ?? {};
  if (!clientId || !domain) {
    return NextResponse.json({ error: "clientId and domain are required" }, { status: 400 });
  }
  const website = await prisma.website.create({
    data: {
      clientId,
      domain,
      monthlyFee: monthlyFee ?? 0,
      hostingType: hostingType ?? "other",
      // Default strategy is `manual` until real automation is connected.
      suspensionMethod: suspensionMethod ?? "manual",
      serverIdentifier,
      cloudflareZoneId,
    },
  });
  return NextResponse.json(website, { status: 201 });
});
