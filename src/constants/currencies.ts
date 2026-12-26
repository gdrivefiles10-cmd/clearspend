import type { CurrencyCode, CurrencyOption } from '../types';

export const CURRENCIES: CurrencyOption[] = [
  { code: 'PKR', symbol: 'Rs', name: 'Pakistani Rupee', decimals: 0, symbolPosition: 'prefix' },
  { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2, symbolPosition: 'prefix' },
  { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2, symbolPosition: 'prefix' },
  { code: 'GBP', symbol: '£', name: 'British Pound', decimals: 2, symbolPosition: 'prefix' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham', decimals: 2, symbolPosition: 'prefix' },
  { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal', decimals: 2, symbolPosition: 'prefix' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', decimals: 0, symbolPosition: 'prefix' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', decimals: 2, symbolPosition: 'prefix' },
];

export const DEFAULT_CURRENCY: CurrencyCode = 'PKR';

export function getCurrencyOption(code: CurrencyCode): CurrencyOption {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function formatAmount(
  amount: number,
  currencyCode: CurrencyCode,
  options?: { compact?: boolean; showSign?: boolean; forceDecimals?: boolean }
): string {
  const currency = getCurrencyOption(currencyCode);
  const abs = Math.abs(Number.isFinite(amount) ? amount : 0);
  const sign = amount < 0 ? '-' : options?.showSign && amount > 0 ? '+' : '';
  const needsSpace = currency.symbol.length > 1;
  const spacer = needsSpace ? ' ' : '';

  let formattedNumber: string;
  if (options?.compact && abs >= 1_000_000) {
    formattedNumber = `${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`;
  } else if (options?.compact && abs >= 100_000) {
    formattedNumber = `${Math.round(abs / 1_000)}K`;
  } else if (options?.compact && abs >= 1_000) {
    formattedNumber = `${(abs / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}K`;
  } else {
    const decimals = options?.forceDecimals ? currency.decimals : Number.isInteger(abs) ? 0 : currency.decimals;
    formattedNumber = abs.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  return `${sign}${currency.symbol}${spacer}${formattedNumber}`;
}
