const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function getTodayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function getOffsetDateISO(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function getMonthKey(dateISO: string): string {
  return dateISO.slice(0, 7);
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

export function getLastNMonthKeys(endMonthKey: string, count: number): string[] {
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    result.push(shiftMonthKey(endMonthKey, -i));
  }
  return result;
}

export function formatMonthLabel(monthKey: string, style: 'long' | 'short' = 'long'): string {
  const [y, m] = monthKey.split('-').map(Number);
  const names = style === 'long' ? MONTH_NAMES : SHORT_MONTHS;
  const idx = Math.max(0, Math.min(11, (m || 1) - 1));
  return style === 'long' ? `${names[idx]} ${y}` : `${names[idx]}`;
}

export function formatMonthYearShort(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const idx = Math.max(0, Math.min(11, (m || 1) - 1));
  return `${SHORT_MONTHS[idx]} '${String(y).slice(2)}`;
}

export function getDaysInMonth(monthKey: string): number {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export function getElapsedDaysInMonth(monthKey: string): number {
  const today = new Date();
  const currentKey = getCurrentMonthKey();
  if (monthKey === currentKey) {
    return Math.max(1, today.getDate());
  }
  return getDaysInMonth(monthKey);
}

export function isValidDateISO(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function shiftDateISO(dateISO: string, deltaDays: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}

export function formatDateHeading(dateISO: string): string {
  const today = getTodayISO();
  const yesterday = shiftDateISO(today, -1);
  if (dateISO === today) return 'Today';
  if (dateISO === yesterday) return 'Yesterday';
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'short' });
  const month = SHORT_MONTHS[Math.max(0, Math.min(11, m - 1))];
  const currentYear = new Date().getFullYear();
  return y === currentYear ? `${weekday}, ${month} ${d}` : `${month} ${d}, ${y}`;
}

export function formatShortDate(dateISO: string): string {
  const [, m, d] = dateISO.split('-').map(Number);
  const month = SHORT_MONTHS[Math.max(0, Math.min(11, (m || 1) - 1))];
  return `${month} ${d}`;
}

export function clampDateToMonth(monthKey: string, day: number): string {
  const maxDay = getDaysInMonth(monthKey);
  const safeDay = Math.max(1, Math.min(maxDay, day));
  return `${monthKey}-${pad2(safeDay)}`;
}
