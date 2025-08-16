export type WbBoxTariffResponse = {
  error?: boolean;
  errorText?: string;
  additionalErrors?: string[];
  data?: {
    // structure inferred from WB docs; keep generic to be robust
    boxes?: Array<{
      price?: number;
      // coefficients and attributes can vary by size/region etc.
      coef?: number;
      [k: string]: any;
    }> | any[];
    [k: string]: any;
  } | any;
};

export type TariffItem = {
  coef: number;
  price?: number | null;
  // additional fields (region, size, etc.)
  [k: string]: any;
};

export type DailyTariffSnapshot = {
  snapshot_date: string; // YYYY-MM-DD
  raw: any;
  items: TariffItem[];
  updated_at?: string;
};
