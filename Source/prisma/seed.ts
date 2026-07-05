import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Seed initial system settings and one demo client so the dashboard isn't
 * empty on first run. Safe to run multiple times (idempotent upserts).
 */
async function main() {
  // Safety defaults — auto suspension OFF.
  for (const [key, value] of [
    ["grace_period_days", "7"],
    ["warning_day", "3"],
    ["auto_suspend_enabled", "false"],
  ]) {
    await prisma.systemSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  const existing = await prisma.client.findFirst({ where: { email: "demo@capestacks.co.za" } });
  if (!existing) {
    const client = await prisma.client.create({
      data: {
        businessName: "Demo Client (Pty) Ltd",
        contactPerson: "Thandi Mokoena",
        email: "demo@capestacks.co.za",
        phoneNumber: "+27 21 000 0000",
        whatsappNumber: "+27 82 000 0000",
        websites: {
          create: {
            domain: "demo-client.co.za",
            monthlyFee: 950,
            hostingType: "vps",
            suspensionMethod: "manual",
            serverIdentifier: "vps-demo-01",
          },
        },
      },
      include: { websites: true },
    });

    const due = new Date();
    due.setDate(due.getDate() + 7);
    await prisma.invoice.create({
      data: {
        clientId: client.id,
        websiteId: client.websites[0].id,
        invoiceNumber: `CS-${new Date().getFullYear()}-0001`,
        amount: 950,
        currency: "ZAR",
        dueDate: due,
        status: "sent",
      },
    });
    console.log("Seeded demo client + invoice.");
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
