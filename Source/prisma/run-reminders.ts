/**
 * Standalone entry point for the daily scheduler, runnable from cron:
 *
 *   # crontab — every day at 08:00
 *   0 8 * * * cd /app && npm run reminders:run >> /var/log/capestacks-reminders.log 2>&1
 *
 * Alternatively, hit POST /api/reminders/run with the x-cron-secret header,
 * or use the manual admin button in the Invoices page.
 */
import { runReminders } from "../src/services/reminders";

runReminders()
  .then((summary) => {
    console.log(JSON.stringify(summary, null, 2));
    process.exit(0);
  })
  .catch((err) => {
    console.error("Reminder run failed:", err);
    process.exit(1);
  });
