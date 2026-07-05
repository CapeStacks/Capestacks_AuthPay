import type { Client, Invoice } from "@prisma/client";

export interface ReminderMessage {
  subject: string;
  body: string;
}

/**
 * Email reminder placeholder.
 *
 * TODO: Integrate a real email provider (e.g. Resend, SendGrid, AWS SES).
 * For now this only formats and logs the message and always "succeeds".
 *
 * @returns the formatted message so the caller can store it in ReminderLog.
 */
export async function sendEmailReminder(
  client: Client,
  invoice: Invoice,
  message: ReminderMessage
): Promise<{ ok: boolean; message: string }> {
  // TODO: replace console output with a real provider API call.
  console.log(
    `[email] -> ${client.email} | ${message.subject}\n${message.body}`
  );
  return { ok: true, message: `${message.subject}\n\n${message.body}` };
}
