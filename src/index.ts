import dotenv from 'dotenv';
dotenv.config();

import { ensureMigrations } from './db.js';
import { startSchedulers } from './scheduler.js';
import { fetchWbBoxTariffs } from './wbClient.js';
import { upsertDailySnapshot } from './tariffRepo.js';
import { startHealthServer } from './health.js';

async function bootstrap() {
  console.log('Starting WB tariffs service...');
  await ensureMigrations();
  console.log('DB migrations ensured');

  // Initial run on startup to have fresh data
  try {
    const resp = await fetchWbBoxTariffs();
    if (!resp?.error) {
      await upsertDailySnapshot(resp);
      console.log('Initial WB tariffs fetched and stored');
    } else {
      console.error('Initial WB API returned error:', resp.errorText || resp.additionalErrors);
    }
  } catch (e) {
    console.error('Initial fetch failed', e);
  }

  startSchedulers();
  console.log('Schedulers started');

  // Health server
  startHealthServer(Number(process.env.PORT || 3000));
}

bootstrap().catch((e) => {
  console.error('Fatal error in bootstrap', e);
  process.exit(1);
});
