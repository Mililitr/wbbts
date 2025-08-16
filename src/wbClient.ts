import axios from 'axios';
import dotenv from 'dotenv';
import { WbBoxTariffResponse } from './types.js';

dotenv.config();

const WB_API_URL = process.env.WB_API_URL || 'https://common-api.wildberries.ru/api/v1/tariffs/box';
const WB_API_TOKEN = process.env.WB_API_TOKEN || '';

export async function fetchWbBoxTariffs(): Promise<WbBoxTariffResponse> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (WB_API_TOKEN) {
    headers['Authorization'] = WB_API_TOKEN;
  }

  const resp = await axios.get<WbBoxTariffResponse>(WB_API_URL, { headers, timeout: 30000 });
  return resp.data;
}
