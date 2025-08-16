import { google } from 'googleapis';
import dotenv from 'dotenv';
import { DailyTariffSnapshot, TariffItem } from './types.js';

dotenv.config();

function parseServiceAccount() {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!json) return null;
  try {
    return JSON.parse(json);
  } catch (e) {
    return null;
  }
}

async function getSheetsClient() {
  const sa = parseServiceAccount();
  if (!sa) throw new Error('Missing GOOGLE_SERVICE_ACCOUNT_JSON');

  const jwt = new google.auth.JWT({
    email: sa.client_email,
    key: sa.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  await jwt.authorize();
  return google.sheets({ version: 'v4', auth: jwt });
}

function sortItems(items: TariffItem[]): TariffItem[] {
  return [...items].sort((a, b) => (a.coef ?? 0) - (b.coef ?? 0));
}

function toSheetValues(items: TariffItem[]) {
  const header = ['coef', 'price'];
  const rows = items.map((i) => [
    i.coef ?? '',
    i.price ?? '',
  ]);
  return [header, ...rows];
}

export async function exportSnapshotToSheets(snapshot: DailyTariffSnapshot, sheetIds: string[]) {
  if (!sheetIds.length) return;
  const client = await getSheetsClient();
  const values = toSheetValues(sortItems(snapshot.items || []));

  for (const id of sheetIds) {
    try {
      // Clear and update a known sheet name
      const sheetName = 'stocks_coefs';
      await client.spreadsheets.values.clear({ spreadsheetId: id, range: `${sheetName}!A:Z` });
      await client.spreadsheets.values.update({
        spreadsheetId: id,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        requestBody: { values },
      });
    } catch (e) {
      console.error('Failed to export to sheet', id, e);
    }
  }
}
