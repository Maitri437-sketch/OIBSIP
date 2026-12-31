import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import env from '../config/env.js';
import Inventory from '../models/Inventory.js';
import NotificationSetting from '../models/NotificationSetting.js';
import Pizza from '../models/Pizza.js';
import { seedPizzas } from './seedData.js';
import { buildSeedInventory } from './seedInventoryData.js';

/**
 * Idempotent seed script for pizzas, inventory ingredients, and alert settings.
 * Run via: npm run seed (from server/)
 */
const runSeed = async () => {
  if (!env.mongoUri) {
    console.error('[Seed] Cannot seed: MONGODB_URI is missing in server/.env');
    process.exit(1);
  }

  const connected = await connectDB();
  if (!connected) {
    process.exit(1);
  }

  try {
    for (const pizza of seedPizzas) {
      await Pizza.findOneAndUpdate({ slug: pizza.slug }, pizza, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      });
    }
    console.log(`[Seed] Upserted ${seedPizzas.length} artisan pizzas.`);

    const inventoryItems = buildSeedInventory();
    for (const item of inventoryItems) {
      await Inventory.findOneAndUpdate(
        { sku: item.sku },
        { $setOnInsert: item },
        { upsert: true, new: true }
      );
    }
    console.log(`[Seed] Verified ${inventoryItems.length} inventory SKUs (existing stock preserved).`);

    await NotificationSetting.findOneAndUpdate(
      { key: 'inventory_alerts' },
      {
        $setOnInsert: {
          key: 'inventory_alerts',
          enabled: true,
          recipientEmail: env.adminEmail || '',
          cronExpression: env.lowStockCron,
        },
      },
      { upsert: true }
    );
    console.log('[Seed] Default inventory alert settings ready.');
  } catch (error) {
    console.error(`[Seed] Failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
