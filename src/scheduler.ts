import cron from 'node-cron';
import { fetchWbBoxTariffs } from './wbClient.js';
import { exportSnapshotToSheets } from './sheets.js';
import { getLatestDailySnapshot, upsertDailySnapshot } from './tariffRepo.js';

function getSheetIds(): string[] {
  const raw = process.env.GOOGLE_SHEETS_IDS || '';
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

export function startSchedulers() {
  const cronFetch = process.env.CRON_WB_FETCH || '0 * * * *';
  const cronExport = process.env.CRON_SHEETS_EXPORT || '15 * * * *';

  // Hourly fetch and upsert
  cron.schedule(cronFetch, async () => {
    try {
      const resp = await fetchWbBoxTariffs();
      if (resp?.error) {
        console.error('WB API returned error:', resp.errorText || resp.additionalErrors);
        return;
      }
      const snapshot = await upsertDailySnapshot(resp);
      console.log('WB tariffs upserted for date', snapshot.snapshot_date);
    } catch (e) {
      console.error('WB fetch job failed', e);
    }
  }, { timezone: process.env.TZ || 'UTC' });

  // Hourly export to sheets (offset by 15 minutes by default)
  cron.schedule(cronExport, async () => {
    try {
      const snapshot = await getLatestDailySnapshot();
      if (!snapshot) return;
      await exportSnapshotToSheets(snapshot, getSheetIds());
      console.log('Exported snapshot', snapshot.snapshot_date, 'to sheets');
    } catch (e) {
      console.error('Sheets export job failed', e);
    }
  }, { timezone: process.env.TZ || 'UTC' });
}
