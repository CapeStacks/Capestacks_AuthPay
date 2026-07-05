import { NextRequest, NextResponse } from "next/server";
import { isAuthorized } from "@/lib/auth";
import { runReminders } from "@/services/reminders";

/**
 * POST /api/reminders/run — trigger the daily reminder + suspension scheduler.
 *
 * Can be called by:
 *  - the manual admin button (admin cookie/bearer auth), or
 *  - a cron job sending header `x-cron-secret: <REMINDERS_CRON_SECRET>`.
 */
export const POST = async (req: NextRequest) => {
  const cronSecret = process.env.REMINDERS_CRON_SECRET;
  const providedCron = req.headers.get("x-cron-secret");
  const cronOk = !!cronSecret && providedCron === cronSecret;

  if (!cronOk && !isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summary = await runReminders();
  return NextResponse.json(summary);
};
