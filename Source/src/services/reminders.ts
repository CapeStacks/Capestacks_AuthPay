import { prisma } from "@/lib/prisma";
import { getAllSettings, isAutoSuspendEnabled } from "@/lib/settings";
import { sendEmailReminder } from "@/services/email";
import { sendWhatsAppReminder } from "@/services/whatsapp";
import { suspendWebsite } from "@/services/suspension";
import type { Client, Invoice, ReminderType } from "@prisma/client";

type InvoiceWithClient = Invoice & { client: Client };

/** Start-of-day in server local time, offset by `days`. */
function dayStart(days = 0): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

/** Inclusive [start, end) window for the calendar day `days` from today. */
function dayWindow(days: number): { gte: Date; lt: Date } {
  return { gte: dayStart(days), lt: dayStart(days + 1) };
}

/** Invoices that are still awaiting payment (sent or already overdue). */
const UNPAID_STATES = ["sent", "overdue"] as const;

function formatAmount(invoice: Invoice): string {
  return `${invoice.currency} ${Number(invoice.amount).toFixed(2)}`;
}

function buildMessage(client: Client, invoice: Invoice, type: ReminderType) {
  const amount = formatAmount(invoice);
  const due = invoice.dueDate.toISOString().slice(0, 10);
  const head = `Hi ${client.contactPerson},`;
  const ref = `invoice ${invoice.invoiceNumber} (${amount})`;
  switch (type) {
    case "seven_days_before":
      return { subject: `Upcoming invoice ${invoice.invoiceNumber}`, body: `${head}\nYour ${ref} is due on ${due} (in 7 days).` };
    case "three_days_before":
      return { subject: `Invoice ${invoice.invoiceNumber} due soon`, body: `${head}\nYour ${ref} is due on ${due} (in 3 days).` };
    case "due_today":
      return { subject: `Invoice ${invoice.invoiceNumber} due today`, body: `${head}\nYour ${ref} is due today (${due}).` };
    case "overdue":
      return { subject: `Invoice ${invoice.invoiceNumber} overdue`, body: `${head}\nYour ${ref} was due on ${due} and is now overdue. Please settle it to avoid service interruption.` };
    case "suspension_warning":
      return { subject: `Action required: invoice ${invoice.invoiceNumber}`, body: `${head}\nYour ${ref} (due ${due}) remains unpaid. Your website will be suspended if it is not settled soon.` };
    default:
      return { subject: `Invoice ${invoice.invoiceNumber}`, body: `${head}\nRegarding ${ref}.` };
  }
}

/** Send both channels for an invoice and write a ReminderLog row per channel. */
async function sendReminder(invoice: InvoiceWithClient, type: ReminderType) {
  const client = invoice.client;
  const msg = buildMessage(client, invoice, type);

  // Email channel
  try {
    const res = await sendEmailReminder(client, invoice, msg);
    await prisma.reminderLog.create({
      data: {
        clientId: client.id,
        invoiceId: invoice.id,
        channel: "email",
        reminderType: type,
        status: res.ok ? "sent" : "failed",
        message: res.message,
      },
    });
  } catch (err) {
    await prisma.reminderLog.create({
      data: {
        clientId: client.id, invoiceId: invoice.id, channel: "email",
        reminderType: type, status: "failed", message: String(err),
      },
    });
  }

  // WhatsApp channel
  try {
    const res = await sendWhatsAppReminder(client, invoice, `${msg.subject}\n${msg.body}`);
    await prisma.reminderLog.create({
      data: {
        clientId: client.id,
        invoiceId: invoice.id,
        channel: "whatsapp",
        reminderType: type,
        status: res.ok ? "sent" : "failed",
        message: res.message,
      },
    });
  } catch (err) {
    await prisma.reminderLog.create({
      data: {
        clientId: client.id, invoiceId: invoice.id, channel: "whatsapp",
        reminderType: type, status: "failed", message: String(err),
      },
    });
  }
}

async function findDue(days: number): Promise<InvoiceWithClient[]> {
  return prisma.invoice.findMany({
    where: { status: { in: UNPAID_STATES as any }, dueDate: dayWindow(days) },
    include: { client: true },
  });
}

export interface ReminderRunSummary {
  ranAt: string;
  settings: Awaited<ReturnType<typeof getAllSettings>>;
  autoSuspendEnabled: boolean;
  counts: Record<string, number>;
  suspended: { websiteId: string; domain: string }[];
}

/**
 * The daily scheduler.
 *
 * Can be triggered by cron, the POST /api/reminders/run endpoint, or the
 * manual admin button. Idempotent enough to run once per day:
 *  - 7 days before due  -> reminder
 *  - 3 days before due  -> reminder
 *  - due today          -> reminder
 *  - 3 days overdue     -> overdue reminder + suspension warning
 *  - 7 days overdue     -> overdue reminder, and (if auto-suspend enabled)
 *                          suspend the website + mark client suspended
 *
 * Everything is logged. Auto-suspension is OFF unless explicitly enabled.
 */
export async function runReminders(): Promise<ReminderRunSummary> {
  const settings = await getAllSettings();
  const autoSuspend = await isAutoSuspendEnabled();
  const warningDay = settings.warning_day; // e.g. 3 days overdue
  const gracePeriod = settings.grace_period_days; // e.g. 7 days overdue

  const counts: Record<string, number> = {};
  const suspended: { websiteId: string; domain: string }[] = [];

  // First, flip any past-due unpaid invoices to `overdue`.
  await prisma.invoice.updateMany({
    where: { status: "sent", dueDate: { lt: dayStart(0) } },
    data: { status: "overdue" },
  });

  // --- Pre-due reminders ---------------------------------------------------
  for (const [days, type] of [
    [7, "seven_days_before"],
    [3, "three_days_before"],
    [0, "due_today"],
  ] as const) {
    const invoices = await findDue(days);
    for (const inv of invoices) await sendReminder(inv, type);
    counts[type] = invoices.length;
  }

  // --- Overdue by `warningDay` -> overdue reminder + suspension warning ----
  {
    const invoices = await findDue(-warningDay);
    for (const inv of invoices) {
      await sendReminder(inv, "overdue");
      await sendReminder(inv, "suspension_warning");
    }
    counts["overdue_warning_day"] = invoices.length;
  }

  // --- Overdue by `gracePeriod` -> overdue reminder + maybe suspend --------
  {
    const invoices = await prisma.invoice.findMany({
      where: { status: { in: UNPAID_STATES as any }, dueDate: { lt: dayStart(-gracePeriod + 1) } },
      include: { client: true, website: true },
    });
    counts["overdue_grace_period"] = invoices.length;

    for (const inv of invoices) {
      await sendReminder(inv, "overdue");

      if (!autoSuspend) continue; // safety: never auto-suspend unless enabled
      if (!inv.website || inv.website.status === "suspended") continue;

      const updated = await suspendWebsite(inv.website);
      await prisma.client.update({
        where: { id: inv.clientId },
        data: { status: "suspended" },
      });
      await prisma.reminderLog.create({
        data: {
          clientId: inv.clientId,
          invoiceId: inv.id,
          channel: "email",
          reminderType: "suspension_warning",
          status: "sent",
          message: `Auto-suspended website ${updated.domain} after ${gracePeriod} days overdue on invoice ${inv.invoiceNumber}.`,
        },
      });
      suspended.push({ websiteId: updated.id, domain: updated.domain });
    }
  }

  // Mark clients with any overdue invoice as `overdue` (unless suspended).
  const overdueClientIds = (
    await prisma.invoice.findMany({
      where: { status: "overdue" },
      select: { clientId: true },
      distinct: ["clientId"],
    })
  ).map((r) => r.clientId);
  if (overdueClientIds.length) {
    await prisma.client.updateMany({
      where: { id: { in: overdueClientIds }, status: "active" },
      data: { status: "overdue" },
    });
  }

  return {
    ranAt: new Date().toISOString(),
    settings,
    autoSuspendEnabled: autoSuspend,
    counts,
    suspended,
  };
}
