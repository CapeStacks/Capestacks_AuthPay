import type { Client, Invoice } from "@prisma/client";

/**
 * WhatsApp reminder placeholder.
 *
 * TODO: Integrate a real WhatsApp provider (e.g. Meta WhatsApp Cloud API,
 * Twilio). For now this only formats and logs the message and always
 * "succeeds".
 *
 * @returns the formatted message so the caller can store it in ReminderLog.
 */
export async function sendWhatsAppReminder(
  client: Client,
  invoice: Invoice,
  message: string
): Promise<{ ok: boolean; message: string }> {
  const to = client.whatsappNumber ?? client.phoneNumber ?? "(no number)";
  // TODO: replace console output with a real provider API call.
  console.log(`[whatsapp] -> ${to}\n${message}`);
  return { ok: true, message };
}
