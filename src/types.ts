import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type TransactionType = 'expense' | 'income';

export type PaymentMethod = 'cash' | 'card' | 'bank' | 'wallet';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: IoniconName;
  color: string;
  softBg: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  date: string; // YYYY-MM-DD
  note: string;
  paymentMethod: PaymentMethod;
  createdAt: string; // ISO string
}

export type CurrencyCode = 'PKR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SAR' | 'INR' | 'CAD';

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  name: string;
  decimals: number;
  symbolPosition: 'prefix' | 'suffix';
}

export type ThemeMode = 'light' | 'dark';

export type TabKey = 'overview' | 'activity' | 'budgets' | 'insights';

export interface AppSettings {
  currency: CurrencyCode;
  themeMode: ThemeMode;
  hasSeeded: boolean;
}

export interface BudgetMap {
  /** Keyed by categoryId -> monthly limit in active currency */
  [categoryId: string]: number;
}

export interface MonthlyBudgets {
  /** Keyed by YYYY-MM -> BudgetMap */
  [monthKey: string]: BudgetMap;
}

export interface PersistedState {
  version: number;
  transactions: Transaction[];
  monthlyBudgets: MonthlyBudgets;
  settings: AppSettings;
}
