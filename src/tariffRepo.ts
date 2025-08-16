import { db } from './db.js';
import { DailyTariffSnapshot, TariffItem, WbBoxTariffResponse } from './types.js';

function toDateStringUTC(d: Date): string {
  const y = d.getUTCFullYear();
  const m = (d.getUTCMonth() + 1).toString().padStart(2, '0');
  const day = d.getUTCDate().toString().padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function extractItemsFromResponse(resp: WbBoxTariffResponse): TariffItem[] {
  const data = resp?.data ?? {};
  // The real structure may differ; normalize to array and map coef/price when available
  const arr: any[] = Array.isArray((data as any).boxes)
    ? (data as any).boxes
    : Array.isArray(data)
      ? (data as any)
      : [];
  const items: TariffItem[] = arr.map((x) => ({
    coef: Number(x.coef ?? x.coefficient ?? x.k ?? 0),
    price: x.price != null ? Number(x.price) : null,
    ...x,
  }));
  // filter out invalid coefs
  return items.filter((i) => Number.isFinite(i.coef));
}

export async function upsertDailySnapshot(resp: WbBoxTariffResponse): Promise<DailyTariffSnapshot> {
  const items = extractItemsFromResponse(resp);
  const todayUTC = toDateStringUTC(new Date());

  const payload: DailyTariffSnapshot = {
    snapshot_date: todayUTC,
    raw: resp,
    items,
  };

  // upsert by unique snapshot_date
  const [row] = await db('tariffs_box_daily')
    .insert({
      snapshot_date: payload.snapshot_date,
      raw: payload.raw,
      items: payload.items,
    })
    .onConflict('snapshot_date')
    .merge({
      raw: payload.raw,
      items: payload.items,
      updated_at: db.fn.now(),
    })
    .returning(['id', 'snapshot_date', 'raw', 'items', 'updated_at']);

  return {
    snapshot_date: row.snapshot_date,
    raw: row.raw,
    items: row.items,
    updated_at: row.updated_at,
  };
}

export async function getLatestDailySnapshot(): Promise<DailyTariffSnapshot | null> {
  const row = await db('tariffs_box_daily')
    .orderBy('snapshot_date', 'desc')
    .first();
  if (!row) return null;
  return {
    snapshot_date: row.snapshot_date,
    raw: row.raw,
    items: row.items,
    updated_at: row.updated_at,
  };
}
