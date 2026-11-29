export type CurrencyCode =
  | 'USD'
  | 'LKR'
  | 'EUR'
  | 'GBP'
  | 'INR'
  | 'SGD'
  | 'AUD'
  | 'CAD'
  | 'AED'
  | 'JPY'
  | 'CHF'
  | 'CNY'
  | 'HKD'
  | 'MYR'
  | 'THB'
  | 'KRW'
  | 'NZD'
  | 'SAR'
  | 'QAR'
  | 'BRL'
  | 'PKR'
  | 'BDT'
  | 'IDR'
  | 'PHP'
  | 'VND';

export interface CurrencyDefinition {
  code: CurrencyCode;
  name: string;
  symbol: string;
  rateFromUsd: number;
  decimals: number;
}

export const CURRENCIES: CurrencyDefinition[] = [
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: 'Rs. ', rateFromUsd: 332.5, decimals: 0 },
  { code: 'USD', name: 'US Dollar', symbol: '$', rateFromUsd: 1, decimals: 2 },
  { code: 'EUR', name: 'Euro', symbol: '€', rateFromUsd: 0.9136, decimals: 2 },
  { code: 'GBP', name: 'British Pound', symbol: '£', rateFromUsd: 0.7631, decimals: 2 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', rateFromUsd: 92.94, decimals: 0 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', rateFromUsd: 1.2907, decimals: 2 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', rateFromUsd: 1.503, decimals: 2 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', rateFromUsd: 1.4243, decimals: 2 },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED ', rateFromUsd: 3.6725, decimals: 2 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', rateFromUsd: 159.52, decimals: 0 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF ', rateFromUsd: 0.8359, decimals: 2 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', rateFromUsd: 6.675, decimals: 2 },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', rateFromUsd: 7.8288, decimals: 2 },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM ', rateFromUsd: 4.1206, decimals: 2 },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', rateFromUsd: 33.96, decimals: 0 },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', rateFromUsd: 1335.52, decimals: 0 },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', rateFromUsd: 1.8281, decimals: 2 },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR ', rateFromUsd: 3.75, decimals: 2 },
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'QAR ', rateFromUsd: 3.64, decimals: 2 },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', rateFromUsd: 5.5869, decimals: 2 },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'PKR ', rateFromUsd: 276.53, decimals: 0 },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', rateFromUsd: 125.34, decimals: 0 },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp ', rateFromUsd: 18323.39, decimals: 0 },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', rateFromUsd: 63.76, decimals: 0 },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', rateFromUsd: 25831.46, decimals: 0 },
];

export const CURRENCY_MAP: Record<CurrencyCode, CurrencyDefinition> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c]),
) as Record<CurrencyCode, CurrencyDefinition>;

export function isValidCurrencyCode(value: string | null | undefined): value is CurrencyCode {
  return Boolean(value && value in CURRENCY_MAP);
}

export function formatCurrencyFromUsd(
  amountUsd: number,
  currencyCode: CurrencyCode,
  options?: { decimals?: number; rateOverrides?: Partial<Record<CurrencyCode, number>> },
): string {
  const def = CURRENCY_MAP[currencyCode] ?? CURRENCY_MAP.USD;
  const overrideRate = options?.rateOverrides?.[def.code];
  const effectiveRate =
    typeof overrideRate === 'number' && Number.isFinite(overrideRate) && overrideRate > 0
      ? overrideRate
      : def.rateFromUsd;
  const converted = amountUsd * effectiveRate;
  const decimals = options?.decimals ?? def.decimals;
  const formatted = converted.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${def.symbol}${formatted}`;
}
