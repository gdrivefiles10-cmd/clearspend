import type { Category, PaymentMethod } from '../types';

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'groceries', name: 'Groceries', type: 'expense', icon: 'basket-outline', color: '#0F766E', softBg: '#E6F4F1' },
  { id: 'dining', name: 'Dining', type: 'expense', icon: 'restaurant-outline', color: '#C2410C', softBg: '#FFEDD5' },
  { id: 'transport', name: 'Transport', type: 'expense', icon: 'car-outline', color: '#1D4ED8', softBg: '#DBEAFE' },
  { id: 'bills', name: 'Bills & Utilities', type: 'expense', icon: 'flash-outline', color: '#B45309', softBg: '#FEF3C7' },
  { id: 'housing', name: 'Rent & Home', type: 'expense', icon: 'home-outline', color: '#0E7490', softBg: '#CFFAFE' },
  { id: 'shopping', name: 'Shopping', type: 'expense', icon: 'bag-handle-outline', color: '#BE185D', softBg: '#FCE7F3' },
  { id: 'health', name: 'Health', type: 'expense', icon: 'medkit-outline', color: '#15803D', softBg: '#DCFCE7' },
  { id: 'education', name: 'Education', type: 'expense', icon: 'school-outline', color: '#4338CA', softBg: '#E0E7FF' },
  { id: 'entertainment', name: 'Entertainment', type: 'expense', icon: 'film-outline', color: '#7C2D12', softBg: '#FED7AA' },
  { id: 'subscriptions', name: 'Subscriptions', type: 'expense', icon: 'repeat-outline', color: '#475569', softBg: '#E2E8F0' },
  { id: 'travel', name: 'Travel', type: 'expense', icon: 'airplane-outline', color: '#0369A1', softBg: '#E0F2FE' },
  { id: 'other_expense', name: 'Other', type: 'expense', icon: 'ellipsis-horizontal-circle-outline', color: '#52525B', softBg: '#F4F4F5' },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salary', type: 'income', icon: 'briefcase-outline', color: '#15803D', softBg: '#DCFCE7' },
  { id: 'freelance', name: 'Freelance', type: 'income', icon: 'laptop-outline', color: '#0F766E', softBg: '#E6F4F1' },
  { id: 'business', name: 'Business', type: 'income', icon: 'storefront-outline', color: '#0E7490', softBg: '#CFFAFE' },
  { id: 'investments', name: 'Investments', type: 'income', icon: 'trending-up-outline', color: '#1D4ED8', softBg: '#DBEAFE' },
  { id: 'gift', name: 'Gift / Bonus', type: 'income', icon: 'gift-outline', color: '#B45309', softBg: '#FEF3C7' },
  { id: 'other_income', name: 'Other Income', type: 'income', icon: 'add-circle-outline', color: '#475569', softBg: '#E2E8F0' },
];

export const ALL_CATEGORIES: Category[] = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategoryById(id: string): Category {
  return ALL_CATEGORIES.find((c) => c.id === id) ?? EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}

export function getCategoriesForType(type: 'expense' | 'income'): Category[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export function findCategoryByNameOrId(value: string, type: 'expense' | 'income'): Category {
  const normalized = value.trim().toLowerCase();
  const pool = getCategoriesForType(type);
  const byId = pool.find((c) => c.id.toLowerCase() === normalized);
  if (byId) return byId;
  const byName = pool.find((c) => c.name.toLowerCase() === normalized);
  if (byName) return byName;
  const partial = pool.find((c) => c.name.toLowerCase().includes(normalized) || normalized.includes(c.id));
  if (partial) return partial;
  return pool[pool.length - 1];
}

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; icon: Category['icon'] }[] = [
  { id: 'cash', label: 'Cash', icon: 'cash-outline' },
  { id: 'card', label: 'Card', icon: 'card-outline' },
  { id: 'bank', label: 'Bank', icon: 'business-outline' },
  { id: 'wallet', label: 'Wallet', icon: 'phone-portrait-outline' },
];

export function getPaymentMethodLabel(method: PaymentMethod): string {
  return PAYMENT_METHODS.find((m) => m.id === method)?.label ?? 'Cash';
}
