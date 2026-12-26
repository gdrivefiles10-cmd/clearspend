import type { BudgetMap, MonthlyBudgets, Transaction } from '../types';
import { clampDateToMonth, getCurrentMonthKey, shiftMonthKey } from '../utils/date';

export const DEFAULT_BUDGET_MAP: BudgetMap = {
  groceries: 35000,
  dining: 18000,
  transport: 15000,
  bills: 22000,
  housing: 45000,
  shopping: 14000,
  health: 8000,
  subscriptions: 4500,
  entertainment: 7500,
};

export function createSeedData(): {
  transactions: Transaction[];
  monthlyBudgets: MonthlyBudgets;
} {
  const current = getCurrentMonthKey();
  const prev1 = shiftMonthKey(current, -1);
  const prev2 = shiftMonthKey(current, -2);
  const prev3 = shiftMonthKey(current, -3);
  const prev4 = shiftMonthKey(current, -4);
  const prev5 = shiftMonthKey(current, -5);

  const nowDay = new Date().getDate();
  const d = (monthKey: string, day: number) => clampDateToMonth(monthKey, Math.min(day, monthKey === current ? nowDay : 28));
  const iso = (date: string) => `${date}T10:00:00.000Z`;

  const tx = (
    id: string,
    type: 'expense' | 'income',
    amount: number,
    categoryId: string,
    date: string,
    note: string,
    paymentMethod: Transaction['paymentMethod']
  ): Transaction => ({
    id,
    type,
    amount,
    categoryId,
    date,
    note,
    paymentMethod,
    createdAt: iso(date),
  });

  const transactions: Transaction[] = [
    // Current month — Income
    tx('seed_c1', 'income', 185000, 'salary', d(current, 1), 'Monthly salary', 'bank'),
    tx('seed_c2', 'income', 38000, 'freelance', d(current, 10), 'UI consulting milestone', 'bank'),

    // Current month — Expenses
    tx('seed_c3', 'expense', 45000, 'housing', d(current, 2), 'Apartment rent', 'bank'),
    tx('seed_c4', 'expense', 14200, 'bills', d(current, 3), 'Electricity bill', 'wallet'),
    tx('seed_c5', 'expense', 4800, 'bills', d(current, 4), 'Fiber internet', 'card'),
    tx('seed_c6', 'expense', 11850, 'groceries', d(current, 4), 'Imtiaz weekly groceries', 'card'),
    tx('seed_c7', 'expense', 3200, 'transport', d(current, 5), 'Fuel refill', 'card'),
    tx('seed_c8', 'expense', 2450, 'dining', d(current, 6), 'Coffee & brunch with Sara', 'wallet'),
    tx('seed_c9', 'expense', 1900, 'subscriptions', d(current, 7), 'Cloud storage & music', 'card'),
    tx('seed_c10', 'expense', 9400, 'groceries', d(current, 9), 'Fresh produce & pantry', 'cash'),
    tx('seed_c11', 'expense', 6800, 'shopping', d(current, 11), 'Running shoes sale', 'card'),
    tx('seed_c12', 'expense', 4600, 'dining', d(current, 12), 'Family dinner', 'card'),
    tx('seed_c13', 'expense', 3900, 'health', d(current, 13), 'Pharmacy & vitamins', 'cash'),
    tx('seed_c14', 'expense', 3500, 'transport', d(current, 14), 'Ride-hailing & fuel', 'wallet'),
    tx('seed_c15', 'expense', 2850, 'subscriptions', d(current, 15), 'Streaming bundle', 'card'),
    tx('seed_c16', 'expense', 6100, 'entertainment', d(current, 17), 'Cinema & weekend outing', 'wallet'),
    tx('seed_c17', 'expense', 8650, 'groceries', d(current, 19), 'Monthly household supplies', 'card'),
    tx('seed_c18', 'expense', 5900, 'dining', d(current, 20), 'Team lunch', 'card'),
    tx('seed_c19', 'expense', 8900, 'shopping', d(current, 21), 'Winter jacket', 'card'),
    tx('seed_c20', 'expense', 3400, 'bills', d(current, 22), 'Mobile & gas bill', 'wallet'),
    tx('seed_c21', 'expense', 5800, 'dining', d(current, 24), 'Weekend takeout', 'wallet'),

    // Previous month (-1)
    tx('seed_p1_1', 'income', 185000, 'salary', d(prev1, 1), 'Monthly salary', 'bank'),
    tx('seed_p1_2', 'income', 22000, 'freelance', d(prev1, 14), 'Logo refresh project', 'bank'),
    tx('seed_p1_3', 'expense', 45000, 'housing', d(prev1, 2), 'Apartment rent', 'bank'),
    tx('seed_p1_4', 'expense', 21400, 'bills', d(prev1, 5), 'Electricity, gas & internet', 'wallet'),
    tx('seed_p1_5', 'expense', 31200, 'groceries', d(prev1, 9), 'Monthly groceries', 'card'),
    tx('seed_p1_6', 'expense', 14800, 'dining', d(prev1, 13), 'Restaurants & cafes', 'card'),
    tx('seed_p1_7', 'expense', 12900, 'transport', d(prev1, 16), 'Fuel & maintenance', 'card'),
    tx('seed_p1_8', 'expense', 11200, 'shopping', d(prev1, 19), 'Books & electronics', 'card'),
    tx('seed_p1_9', 'expense', 4500, 'subscriptions', d(prev1, 20), 'Monthly subscriptions', 'card'),
    tx('seed_p1_10', 'expense', 5600, 'entertainment', d(prev1, 24), 'Concert tickets', 'wallet'),
    tx('seed_p1_11', 'expense', 6400, 'health', d(prev1, 26), 'Dental checkup', 'cash'),

    // -2 months
    tx('seed_p2_1', 'income', 180000, 'salary', d(prev2, 1), 'Monthly salary', 'bank'),
    tx('seed_p2_2', 'expense', 45000, 'housing', d(prev2, 2), 'Apartment rent', 'bank'),
    tx('seed_p2_3', 'expense', 19800, 'bills', d(prev2, 6), 'Utilities bundle', 'bank'),
    tx('seed_p2_4', 'expense', 28900, 'groceries', d(prev2, 11), 'Groceries', 'card'),
    tx('seed_p2_5', 'expense', 16200, 'dining', d(prev2, 15), 'Dining out', 'wallet'),
    tx('seed_p2_6', 'expense', 11500, 'transport', d(prev2, 18), 'Fuel & commute', 'card'),
    tx('seed_p2_7', 'expense', 18500, 'travel', d(prev2, 22), 'Weekend trip', 'card'),

    // -3 months
    tx('seed_p3_1', 'income', 180000, 'salary', d(prev3, 1), 'Monthly salary', 'bank'),
    tx('seed_p3_2', 'income', 45000, 'freelance', d(prev3, 18), 'Web app prototype', 'bank'),
    tx('seed_p3_3', 'expense', 45000, 'housing', d(prev3, 2), 'Apartment rent', 'bank'),
    tx('seed_p3_4', 'expense', 23500, 'bills', d(prev3, 5), 'Summer AC electricity bill', 'wallet'),
    tx('seed_p3_5', 'expense', 29400, 'groceries', d(prev3, 12), 'Groceries', 'card'),
    tx('seed_p3_6', 'expense', 12900, 'dining', d(prev3, 17), 'Cafes & dinner', 'card'),
    tx('seed_p3_7', 'expense', 16800, 'shopping', d(prev3, 23), 'Wardrobe essentials', 'card'),
    tx('seed_p3_8', 'expense', 10200, 'transport', d(prev3, 26), 'Fuel', 'card'),

    // -4 months
    tx('seed_p4_1', 'income', 175000, 'salary', d(prev4, 1), 'Monthly salary', 'bank'),
    tx('seed_p4_2', 'income', 15000, 'investments', d(prev4, 20), 'Dividend payout', 'bank'),
    tx('seed_p4_3', 'expense', 45000, 'housing', d(prev4, 2), 'Apartment rent', 'bank'),
    tx('seed_p4_4', 'expense', 20100, 'bills', d(prev4, 7), 'Utilities', 'bank'),
    tx('seed_p4_5', 'expense', 26800, 'groceries', d(prev4, 12), 'Groceries', 'card'),
    tx('seed_p4_6', 'expense', 11400, 'dining', d(prev4, 19), 'Dining', 'wallet'),
    tx('seed_p4_7', 'expense', 13200, 'education', d(prev4, 21), 'Online course', 'card'),
    tx('seed_p4_8', 'expense', 9500, 'transport', d(prev4, 25), 'Fuel', 'cash'),

    // -5 months
    tx('seed_p5_1', 'income', 175000, 'salary', d(prev5, 1), 'Monthly salary', 'bank'),
    tx('seed_p5_2', 'expense', 45000, 'housing', d(prev5, 2), 'Apartment rent', 'bank'),
    tx('seed_p5_3', 'expense', 18200, 'bills', d(prev5, 6), 'Utilities', 'wallet'),
    tx('seed_p5_4', 'expense', 27300, 'groceries', d(prev5, 10), 'Groceries', 'card'),
    tx('seed_p5_5', 'expense', 13800, 'dining', d(prev5, 16), 'Dining out', 'card'),
    tx('seed_p5_6', 'expense', 10900, 'transport', d(prev5, 21), 'Fuel', 'card'),
    tx('seed_p5_7', 'expense', 8400, 'shopping', d(prev5, 25), 'Home goods', 'card'),
  ];

  const monthlyBudgets: MonthlyBudgets = {
    [current]: { ...DEFAULT_BUDGET_MAP },
    [prev1]: { ...DEFAULT_BUDGET_MAP },
    [prev2]: { ...DEFAULT_BUDGET_MAP },
  };

  return { transactions, monthlyBudgets };
}
