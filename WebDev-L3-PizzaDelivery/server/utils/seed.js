import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import env from '../config/env.js';
import Pizza from '../models/Pizza.js';
import { seedPizzas } from './seedData.js';

/**
 * Seeds the MongoDB database with the initial artisan pizza catalog.
 * Run via: npm run seed (from server/)
 *
 * Uses upsert by slug so running it multiple times is safe and idempotent.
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
    console.log(`[Seed] Successfully upserted ${seedPizzas.length} artisan pizzas into MongoDB.`);
  } catch (error) {
    console.error(`[Seed] Failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
