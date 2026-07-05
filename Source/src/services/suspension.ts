import { prisma } from "@/lib/prisma";
import type { Website } from "@prisma/client";

/**
 * Website suspension service — PLACEHOLDER strategies.
 *
 * Guarantees:
 *  - Suspension NEVER deletes client websites or files.
 *  - Every suspension is reversible via restoreWebsite().
 *  - The default strategy is `manual` (DB-only) until real infrastructure
 *    automation is connected.
 *
 * Each strategy has clear TODOs where real automation must be plugged in.
 */

const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN ?? "placeholder";
const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID ?? "placeholder";
const APP_BASE_URL = process.env.APP_BASE_URL ?? "http://localhost:3000";

const SUSPENDED_PAGE_URL = `${APP_BASE_URL.replace(/\/$/, "")}/suspended`;

// --- Strategy implementations (placeholders) -------------------------------

async function applyNginx(website: Website, suspend: boolean): Promise<void> {
  if (suspend) {
    // TODO: Update nginx config to point `website.domain` to the suspended page.
    // TODO: Reload nginx (e.g. `nginx -s reload`).
    console.log(`[suspension:nginx] would point ${website.domain} -> ${SUSPENDED_PAGE_URL}`);
  } else {
    // TODO: Restore original nginx config for `website.domain`.
    // TODO: Reload nginx.
    console.log(`[suspension:nginx] would restore original config for ${website.domain}`);
  }
}

async function applyCloudflare(website: Website, suspend: boolean): Promise<void> {
  void CLOUDFLARE_API_TOKEN;
  void CLOUDFLARE_ACCOUNT_ID;
  if (suspend) {
    // TODO: Use the Cloudflare API (zone = website.cloudflareZoneId) to create a
    //       redirect / page rule sending traffic to the suspended page.
    console.log(`[suspension:cloudflare] would add redirect rule for zone ${website.cloudflareZoneId}`);
  } else {
    // TODO: Remove the redirect / page rule on restore.
    console.log(`[suspension:cloudflare] would remove redirect rule for zone ${website.cloudflareZoneId}`);
  }
}

async function applyContainer(website: Website, suspend: boolean): Promise<void> {
  if (suspend) {
    // TODO: Stop the client's container (e.g. `docker stop <serverIdentifier>`).
    console.log(`[suspension:container] would stop container ${website.serverIdentifier}`);
  } else {
    // TODO: Start the client's container on restore (e.g. `docker start ...`).
    console.log(`[suspension:container] would start container ${website.serverIdentifier}`);
  }
}

async function applyManual(website: Website, suspend: boolean): Promise<void> {
  // Manual strategy: database state only, no infrastructure side effects.
  console.log(
    `[suspension:manual] ${suspend ? "suspend" : "restore"} recorded for ${website.domain} (DB only)`
  );
}

async function applyStrategy(website: Website, suspend: boolean): Promise<void> {
  switch (website.suspensionMethod) {
    case "nginx":
      return applyNginx(website, suspend);
    case "cloudflare":
      return applyCloudflare(website, suspend);
    case "container":
      return applyContainer(website, suspend);
    case "manual":
    default:
      return applyManual(website, suspend);
  }
}

// --- Public API ------------------------------------------------------------

/** Suspend a website using its configured strategy. Reversible; never deletes. */
export async function suspendWebsite(website: Website): Promise<Website> {
  await applyStrategy(website, true);
  return prisma.website.update({
    where: { id: website.id },
    data: { status: "suspended" },
  });
}

/** Restore a previously suspended website using its configured strategy. */
export async function restoreWebsite(website: Website): Promise<Website> {
  await applyStrategy(website, false);
  return prisma.website.update({
    where: { id: website.id },
    data: { status: "active" },
  });
}
