import cron from 'node-cron';
import { isDbConnected } from '../config/db.js';
import env from '../config/env.js';
import { checkAndAlertLowStock } from '../services/inventoryService.js';

let scheduledTask = null;

/**
 * Starts the scheduled node-cron job that checks kitchen inventory
 * and emails the configured admin when ingredients drop below threshold.
 */
export const startInventoryCronJob = () => {
  if (scheduledTask) return scheduledTask;

  const schedule = cron.validate(env.lowStockCron) ? env.lowStockCron : '0 */6 * * *';

  scheduledTask = cron.schedule(schedule, async () => {
    if (!isDbConnected()) return;
    try {
      const result = await checkAndAlertLowStock({ force: false });
      console.log(
        `[Cron] Inventory check completed: ${result.alertCount} new low-stock alert(s).`
      );
    } catch (error) {
      console.error(`[Cron] Inventory check failed: ${error.message}`);
    }
  });

  console.log(`[Cron] Scheduled low-stock inventory check registered (${schedule}).`);
  return scheduledTask;
};
