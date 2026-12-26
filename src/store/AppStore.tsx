import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  AppSettings,
  BudgetMap,
  CurrencyCode,
  MonthlyBudgets,
  PersistedState,
  ThemeMode,
  Transaction,
} from '../types';
import { DEFAULT_CURRENCY } from '../constants/currencies';
import { createSeedData, DEFAULT_BUDGET_MAP } from '../constants/seedData';
import { getCurrentMonthKey, shiftMonthKey } from '../utils/date';

const STORAGE_KEY = '@clearspend/state_v1';

interface AppStoreValue {
  hydrated: boolean;
  transactions: Transaction[];
  monthlyBudgets: MonthlyBudgets;
  settings: AppSettings;
  selectedMonth: string;
  setSelectedMonth: (monthKey: string) => void;
  getBudgetMapForMonth: (monthKey: string) => BudgetMap;
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string) => void;
  importTransactions: (txs: Transaction[]) => void;
  setCategoryBudget: (monthKey: string, categoryId: string, limit: number) => void;
  removeCategoryBudget: (monthKey: string, categoryId: string) => void;
  copyPreviousMonthBudgets: (monthKey: string) => boolean;
  setCurrency: (currency: CurrencyCode) => void;
  setThemeMode: (mode: ThemeMode) => void;
  resetDemoData: () => void;
  clearAllData: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  currency: DEFAULT_CURRENCY,
  themeMode: 'light',
  hasSeeded: true,
};

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyBudgets, setMonthlyBudgets] = useState<MonthlyBudgets>({});
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthKey());

  // Hydrate state from AsyncStorage on launch
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active) return;

        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setTransactions(Array.isArray(parsed.transactions) ? parsed.transactions : []);
          setMonthlyBudgets(parsed.monthlyBudgets && typeof parsed.monthlyBudgets === 'object' ? parsed.monthlyBudgets : {});
          setSettings({
            currency: parsed.settings?.currency ?? DEFAULT_CURRENCY,
            themeMode: parsed.settings?.themeMode === 'dark' ? 'dark' : 'light',
            hasSeeded: true,
          });
        } else {
          const seeded = createSeedData();
          setTransactions(seeded.transactions);
          setMonthlyBudgets(seeded.monthlyBudgets);
          setSettings(DEFAULT_SETTINGS);
        }
      } catch {
        const seeded = createSeedData();
        setTransactions(seeded.transactions);
        setMonthlyBudgets(seeded.monthlyBudgets);
        setSettings(DEFAULT_SETTINGS);
      } finally {
        if (active) setHydrated(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Persist changes to AsyncStorage
  useEffect(() => {
    if (!hydrated) return;
    const payload: PersistedState = {
      version: 1,
      transactions,
      monthlyBudgets,
      settings,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {
      // Ignore storage quota errors silently
    });
  }, [hydrated, transactions, monthlyBudgets, settings]);

  const getBudgetMapForMonth = useCallback(
    (monthKey: string): BudgetMap => {
      if (monthlyBudgets[monthKey]) {
        return monthlyBudgets[monthKey];
      }
      // Fall back to most recent earlier month's budgets so users don't re-enter every month
      const keys = Object.keys(monthlyBudgets)
        .filter((k) => k < monthKey && Object.keys(monthlyBudgets[k]).length > 0)
        .sort();
      if (keys.length > 0) {
        return monthlyBudgets[keys[keys.length - 1]];
      }
      return {};
    },
    [monthlyBudgets]
  );

  const addTransaction = useCallback((tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
  }, []);

  const updateTransaction = useCallback((updated: Transaction) => {
    setTransactions((prev) => prev.map((tx) => (tx.id === updated.id ? updated : tx)));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  const importTransactions = useCallback((incoming: Transaction[]) => {
    if (incoming.length === 0) return;
    setTransactions((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const unique = incoming.filter((t) => !existingIds.has(t.id));
      return [...unique, ...prev];
    });
  }, []);

  const setCategoryBudget = useCallback((monthKey: string, categoryId: string, limit: number) => {
    const cleanLimit = Math.max(0, Math.round(limit * 100) / 100);
    setMonthlyBudgets((prev) => {
      const base = prev[monthKey] ? { ...prev[monthKey] } : { ...getBudgetMapForMonth(monthKey) };
      if (cleanLimit <= 0) {
        delete base[categoryId];
      } else {
        base[categoryId] = cleanLimit;
      }
      return {
        ...prev,
        [monthKey]: base,
      };
    });
  }, [getBudgetMapForMonth]);

  const removeCategoryBudget = useCallback((monthKey: string, categoryId: string) => {
    setMonthlyBudgets((prev) => {
      const base = prev[monthKey] ? { ...prev[monthKey] } : { ...getBudgetMapForMonth(monthKey) };
      delete base[categoryId];
      return {
        ...prev,
        [monthKey]: base,
      };
    });
  }, [getBudgetMapForMonth]);

  const copyPreviousMonthBudgets = useCallback((monthKey: string): boolean => {
    const prevKey = shiftMonthKey(monthKey, -1);
    const prevMap = monthlyBudgets[prevKey] ?? DEFAULT_BUDGET_MAP;
    if (Object.keys(prevMap).length === 0) return false;
    setMonthlyBudgets((prev) => ({
      ...prev,
      [monthKey]: { ...prevMap },
    }));
    return true;
  }, [monthlyBudgets]);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setSettings((prev) => ({ ...prev, currency }));
  }, []);

  const setThemeMode = useCallback((themeMode: ThemeMode) => {
    setSettings((prev) => ({ ...prev, themeMode }));
  }, []);

  const resetDemoData = useCallback(() => {
    const seeded = createSeedData();
    setTransactions(seeded.transactions);
    setMonthlyBudgets(seeded.monthlyBudgets);
    setSelectedMonth(getCurrentMonthKey());
  }, []);

  const clearAllData = useCallback(() => {
    setTransactions([]);
    setMonthlyBudgets({});
  }, []);

  const value = useMemo<AppStoreValue>(
    () => ({
      hydrated,
      transactions,
      monthlyBudgets,
      settings,
      selectedMonth,
      setSelectedMonth,
      getBudgetMapForMonth,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      importTransactions,
      setCategoryBudget,
      removeCategoryBudget,
      copyPreviousMonthBudgets,
      setCurrency,
      setThemeMode,
      resetDemoData,
      clearAllData,
    }),
    [
      hydrated,
      transactions,
      monthlyBudgets,
      settings,
      selectedMonth,
      getBudgetMapForMonth,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      importTransactions,
      setCategoryBudget,
      removeCategoryBudget,
      copyPreviousMonthBudgets,
      setCurrency,
      setThemeMode,
      resetDemoData,
      clearAllData,
    ]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
