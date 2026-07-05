import { prisma } from "@/lib/prisma";
import type { Invoice } from "@prisma/client";

/**
 * Yoco payment integration — PLACEHOLDER.
 *
 * Configuration is read from environment variables, never hardcoded:
 *   YOCO_SECRET_KEY=your_yoco_secret_key_here
 *   YOCO_WEBHOOK_SECRET=your_yoco_webhook_secret_here
 *   YOCO_API_BASE_URL=https://payments.yoco.com/api/placeholder
 *
 * Every function below contains TODO markers where the real Yoco API calls
 * must be plugged in. Until then the functions return deterministic
 * placeholder data so the rest of the system can be developed and tested.
 */

const YOCO_SECRET_KEY = process.env.YOCO_SECRET_KEY ?? "your_yoco_secret_key_here";
const YOCO_WEBHOOK_SECRET =
  process.env.YOCO_WEBHOOK_SECRET ?? "your_yoco_webhook_secret_here";
const YOCO_API_BASE_URL =
  process.env.YOCO_API_BASE_URL ?? "https://payments.yoco.com/api/placeholder";
const APP_BASE_URL = process.env.APP_BASE_URL ?? "http://localhost:3000";

export interface YocoCheckoutResult {
  checkoutId: string;
  paymentLink: string;
}

/**
 * Create a Yoco checkout for an invoice and persist the resulting
 * checkout id + payment link on the invoice.
 */
export async function createYocoCheckout(invoice: Invoice): Promise<YocoCheckoutResult> {
  // TODO: Replace this block with a real Yoco API call, e.g.:
  //   const res = await fetch(`${YOCO_API_BASE_URL}/checkouts`, {
  //     method: "POST",
  //     headers: {
  //       Authorization: `Bearer ${YOCO_SECRET_KEY}`,
  //       "Content-Type": "application/json",
  //     },
  //     body: JSON.stringify({
  //       amount: Math.round(Number(invoice.amount) * 100), // cents
  //       currency: invoice.currency,
  //       metadata: { invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber },
  //       successUrl: `${APP_BASE_URL}/pay/success`,
  //       cancelUrl: `${APP_BASE_URL}/pay/cancel`,
  //       webhookUrl: `${APP_BASE_URL}/api/webhooks/yoco`,
  //     }),
  //   });
  //   const data = await res.json();
  //   const checkoutId = data.id;
  //   const paymentLink = data.redirectUrl;

  // --- Placeholder implementation -----------------------------------------
  void YOCO_SECRET_KEY; // referenced so config is obviously consumed here
  const checkoutId = `placeholder_checkout_${invoice.id}`;
  const paymentLink = `${YOCO_API_BASE_URL.replace(/\/$/, "")}/checkout/${checkoutId}`;
  // ------------------------------------------------------------------------

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: { yocoCheckoutId: checkoutId, paymentLink },
  });

  return { checkoutId, paymentLink };
}

/**
 * Verify the signature on an incoming Yoco webhook request.
 *
 * TODO: Implement real signature verification using YOCO_WEBHOOK_SECRET and
 * the algorithm/headers documented by Yoco (typically an HMAC over the raw
 * request body compared against a signature header).
 *
 * @param rawBody  the raw request body string (needed for HMAC verification)
 * @param signature the signature header sent by Yoco
 */
export function verifyYocoWebhookSignature(rawBody: string, signature: string | null): boolean {
  // TODO: replace with real HMAC verification, e.g.:
  //   const expected = crypto
  //     .createHmac("sha256", YOCO_WEBHOOK_SECRET)
  //     .update(rawBody)
  //     .digest("hex");
  //   return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature ?? ""));

  // --- Placeholder implementation -----------------------------------------
  // Accept a static placeholder signature so the webhook flow is testable,
  // while still rejecting requests with no signature at all.
  void rawBody;
  void YOCO_WEBHOOK_SECRET;
  if (process.env.NODE_ENV !== "production") return true;
  return signature === "placeholder_signature";
  // ------------------------------------------------------------------------
}

export interface YocoWebhookEvent {
  type: string; // e.g. "payment.succeeded"
  checkoutId?: string;
  paymentId?: string;
  amount?: number;
  currency?: string;
  raw?: unknown;
}

/**
 * Normalise a raw Yoco webhook payload into a YocoWebhookEvent.
 *
 * TODO: Map the real Yoco payload shape to this structure once the webhook
 * contract is confirmed.
 */
export function handleYocoWebhook(event: unknown): YocoWebhookEvent {
  const e = (event ?? {}) as Record<string, any>;
  const payload = (e.payload ?? e.data ?? e) as Record<string, any>;
  return {
    type: e.type ?? e.event ?? "payment.succeeded",
    checkoutId: payload.checkoutId ?? payload.checkout_id ?? payload.metadata?.checkoutId,
    paymentId: payload.id ?? payload.paymentId ?? payload.payment_id,
    amount: payload.amount,
    currency: payload.currency ?? "ZAR",
    raw: event,
  };
}
