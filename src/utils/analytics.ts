import { getCategoryById } from '../constants/categories';
import type { BudgetMap, Category, CurrencyCode, Transaction } from '../types';
import { formatAmount } from '../constants/currencies';
import {
  formatMonthLabel,
  getElapsedDaysInMonth,
  getLastNMonthKeys,
  getMonthKey,
  shiftMonthKey,
} from './date';

export interface CategoryBreakdownItem {
  category: Category;
  amount: number;
  count: number;
  share: number; // 0..1
  budgetLimit: number;
  budgetRatio: number; // 0..infinity
}

export interface MonthlySummary {
  monthKey: string;
  income: number;
  expenses: number;
  net: number;
  savingsRate: number; // percentage -100..100
  avgDailySpend: number;
  transactionCount: number;
  totalBudget: number;
  budgetRemaining: number;
  budgetRatio: number;
  categoryBreakdown: CategoryBreakdownItem[];
  overBudgetCount: number;
}

export interface CashflowPoint {
  monthKey: string;
  label: string;
  income: number;
  expenses: number;
  net: number;
}

export interface SmartInsight {
  id: string;
  icon: 'trending-up-outline' | 'trending-down-outline' | 'alert-circle-outline' | 'checkmark-circle-outline' | 'sparkles-outline' | 'pie-chart-outline';
  tone: 'positive' | 'warning' | 'danger' | 'neutral';
  title: string;
  body: string;
}

export function computeMonthlySummary(
  transactions: Transaction[],
  monthKey: string,
  budgetMap: BudgetMap
): MonthlySummary {
  const monthTx = transactions.filter((tx) => getMonthKey(tx.date) === monthKey);
  let income = 0;
  let expenses = 0;
  const spentByCategory = new Map<string, { amount: number; count: number }>();

  for (const tx of monthTx) {
    if (tx.type === 'income') {
      income += tx.amount;
    } else {
      expenses += tx.amount;
      const prev = spentByCategory.get(tx.categoryId) ?? { amount: 0, count: 0 };
      spentByCategory.set(tx.categoryId, {
        amount: prev.amount + tx.amount,
        count: prev.count + 1,
      });
    }
  }

  const net = income - expenses;
  const savingsRate = income > 0 ? (net / income) * 100 : 0;
  const elapsedDays = getElapsedDaysInMonth(monthKey);
  const avgDailySpend = expenses / Math.max(1, elapsedDays);

  const totalBudget = Object.values(budgetMap).reduce((sum, val) => sum + (val > 0 ? val : 0), 0);
  const budgetRemaining = totalBudget - expenses;
  const budgetRatio = totalBudget > 0 ? expenses / totalBudget : 0;

  const allCategoryIds = new Set<string>([
    ...spentByCategory.keys(),
    ...Object.keys(budgetMap).filter((k) => budgetMap[k] > 0),
  ]);

  const categoryBreakdown: CategoryBreakdownItem[] = [];
  let overBudgetCount = 0;

  for (const categoryId of allCategoryIds) {
    const stat = spentByCategory.get(categoryId) ?? { amount: 0, count: 0 };
    const budgetLimit = budgetMap[categoryId] ?? 0;
    const budgetRatioCat = budgetLimit > 0 ? stat.amount / budgetLimit : 0;
    if (budgetLimit > 0 && stat.amount > budgetLimit) overBudgetCount++;

    categoryBreakdown.push({
      category: getCategoryById(categoryId),
      amount: stat.amount,
      count: stat.count,
      share: expenses > 0 ? stat.amount / expenses : 0,
      budgetLimit,
      budgetRatio: budgetRatioCat,
    });
  }

  categoryBreakdown.sort((a, b) => b.amount - a.amount);

  return {
    monthKey,
    income,
    expenses,
    net,
    savingsRate,
    avgDailySpend,
    transactionCount: monthTx.length,
    totalBudget,
    budgetRemaining,
    budgetRatio,
    categoryBreakdown,
    overBudgetCount,
  };
}

export function computeCashflowTrend(
  transactions: Transaction[],
  endMonthKey: string,
  months = 6
): CashflowPoint[] {
  const keys = getLastNMonthKeys(endMonthKey, months);
  const totals = new Map<string, { income: number; expenses: number }>();
  keys.forEach((k) => totals.set(k, { income: 0, expenses: 0 }));

  for (const tx of transactions) {
    const k = getMonthKey(tx.date);
    const entry = totals.get(k);
    if (!entry) continue;
    if (tx.type === 'income') entry.income += tx.amount;
    else entry.expenses += tx.amount;
  }

  return keys.map((key) => {
    const t = totals.get(key)!;
    return {
      monthKey: key,
      label: formatMonthLabel(key, 'short'),
      income: t.income,
      expenses: t.expenses,
      net: t.income - t.expenses,
    };
  });
}

export function generateInsights(
  current: MonthlySummary,
  previous: MonthlySummary,
  currency: CurrencyCode
): SmartInsight[] {
  const insights: SmartInsight[] = [];

  if (current.expenses === 0 && current.income === 0) {
    return [
      {
        id: 'empty',
        icon: 'sparkles-outline',
        tone: 'neutral',
        title: 'No activity recorded yet',
        body: 'Tap the + button to log your first income or expense for this month.',
      },
    ];
  }

  // Month-over-month expense comparison
  if (previous.expenses > 0 && current.expenses > 0) {
    const diff = current.expenses - previous.expenses;
    const pct = Math.abs((diff / previous.expenses) * 100);
    if (diff > 0 && pct >= 5) {
      insights.push({
        id: 'mom-up',
        icon: 'trending-up-outline',
        tone: 'warning',
        title: `Spending up ${pct.toFixed(0)}% vs ${formatMonthLabel(shiftMonthKey(current.monthKey, -1), 'short')}`,
        body: `You spent ${formatAmount(diff, currency)} more than last month so far.`,
      });
    } else if (diff < 0 && pct >= 5) {
      insights.push({
        id: 'mom-down',
        icon: 'trending-down-outline',
        tone: 'positive',
        title: `Spending down ${pct.toFixed(0)}% vs ${formatMonthLabel(shiftMonthKey(current.monthKey, -1), 'short')}`,
        body: `Great pacing — you saved ${formatAmount(Math.abs(diff), currency)} compared to last month.`,
      });
    }
  }

  // Top spending category
  const topCat = current.categoryBreakdown.find((c) => c.amount > 0);
  if (topCat && current.expenses > 0) {
    insights.push({
      id: 'top-cat',
      icon: 'pie-chart-outline',
      tone: 'neutral',
      title: `${topCat.category.name} is your top expense`,
      body: `Accounts for ${(topCat.share * 100).toFixed(0)}% of spending (${formatAmount(topCat.amount, currency)} across ${topCat.count} ${topCat.count === 1 ? 'entry' : 'entries'}).`,
    });
  }

  // Budget status
  if (current.overBudgetCount > 0) {
    const overList = current.categoryBreakdown
      .filter((c) => c.budgetLimit > 0 && c.amount > c.budgetLimit)
      .map((c) => c.category.name)
      .slice(0, 2)
      .join(' & ');
    insights.push({
      id: 'over-budget',
      icon: 'alert-circle-outline',
      tone: 'danger',
      title: `${current.overBudgetCount} ${current.overBudgetCount === 1 ? 'budget' : 'budgets'} exceeded`,
      body: `${overList} ${current.overBudgetCount === 1 ? 'is' : 'are'} above your monthly limit.`,
    });
  } else if (current.totalBudget > 0 && current.budgetRatio <= 0.85) {
    insights.push({
      id: 'budget-track',
      icon: 'checkmark-circle-outline',
      tone: 'positive',
      title: 'All category budgets on track',
      body: `${formatAmount(current.budgetRemaining, currency)} left to spend across your monthly plan.`,
    });
  }

  // Savings rate
  if (current.income > 0 && current.savingsRate >= 20) {
    insights.push({
      id: 'savings',
      icon: 'sparkles-outline',
      tone: 'positive',
      title: `${current.savingsRate.toFixed(0)}% savings rate`,
      body: `You're keeping ${formatAmount(current.net, currency)} of your income this month.`,
    });
  }

  return insights.slice(0, 3);
}
