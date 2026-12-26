import {
  findCategoryByNameOrId,
  getCategoryById,
  getPaymentMethodLabel,
} from '../constants/categories';
import type { PaymentMethod, Transaction, TransactionType } from '../types';
import { getTodayISO, isValidDateISO } from './date';

const CSV_HEADER = 'id,date,type,category,category_id,amount,payment_method,note';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateTransactionsCsv(transactions: Transaction[]): string {
  const sorted = [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt.localeCompare(a.createdAt);
  });

  const lines = [CSV_HEADER];
  for (const tx of sorted) {
    const category = getCategoryById(tx.categoryId);
    lines.push(
      [
        escapeCsvCell(tx.id),
        escapeCsvCell(tx.date),
        escapeCsvCell(tx.type),
        escapeCsvCell(category.name),
        escapeCsvCell(tx.categoryId),
        escapeCsvCell(tx.amount),
        escapeCsvCell(getPaymentMethodLabel(tx.paymentMethod)),
        escapeCsvCell(tx.note),
      ].join(',')
    );
  }
  return lines.join('\n');
}

/** RFC-4180 compliant CSV parser handling quoted fields, escaped quotes, CRLF/LF */
function parseCsvRows(raw: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const text = raw.replace(/^\uFEFF/, ''); // strip BOM

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(cell.trim());
        if (row.some((c) => c.length > 0)) rows.push(row);
        row = [];
        cell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cell.trim());
        if (row.some((c) => c.length > 0)) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);

  return rows;
}

function normalizePaymentMethod(raw?: string): PaymentMethod {
  const val = (raw ?? '').trim().toLowerCase();
  if (val.includes('card') || val.includes('credit') || val.includes('debit')) return 'card';
  if (val.includes('bank') || val.includes('transfer')) return 'bank';
  if (val.includes('wallet') || val.includes('jazz') || val.includes('easy') || val.includes('sada') || val.includes('naya')) return 'wallet';
  return 'cash';
}

function normalizeDate(raw?: string): string | null {
  const trimmed = (raw ?? '').trim();
  if (isValidDateISO(trimmed)) return trimmed;
  // Support DD/MM/YYYY or MM/DD/YYYY or YYYY/MM/DD
  const slashMatch = trimmed.match(/^(\d{4})[/.](\d{1,2})[/.](\d{1,2})$/);
  if (slashMatch) {
    const candidate = `${slashMatch[1]}-${slashMatch[2].padStart(2, '0')}-${slashMatch[3].padStart(2, '0')}`;
    return isValidDateISO(candidate) ? candidate : null;
  }
  const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    const candidate = `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;
    if (isValidDateISO(candidate)) return candidate;
  }
  return null;
}

export interface CsvParseResult {
  transactions: Transaction[];
  skipped: number;
  duplicates: number;
  errors: string[];
}

export function parseTransactionsCsv(
  rawCsv: string,
  existing: Transaction[]
): CsvParseResult {
  const rows = parseCsvRows(rawCsv);
  if (rows.length === 0) {
    return { transactions: [], skipped: 0, duplicates: 0, errors: ['CSV is empty.'] };
  }

  const firstRowLower = rows[0].map((c) => c.toLowerCase().trim());
  const hasHeader =
    firstRowLower.includes('amount') ||
    firstRowLower.includes('date') ||
    firstRowLower.includes('type') ||
    firstRowLower.includes('category');

  const headerMap = new Map<string, number>();
  if (hasHeader) {
    firstRowLower.forEach((col, idx) => headerMap.set(col, idx));
  }

  const dataRows = hasHeader ? rows.slice(1) : rows;
  const existingKeys = new Set(
    existing.map((tx) => `${tx.date}|${tx.type}|${tx.amount}|${tx.categoryId}|${tx.note.trim().toLowerCase()}`)
  );
  const existingIds = new Set(existing.map((tx) => tx.id));

  const parsed: Transaction[] = [];
  const errors: string[] = [];
  let skipped = 0;
  let duplicates = 0;

  const colIndex = (names: string[], fallback: number): number => {
    if (!hasHeader) return fallback;
    for (const name of names) {
      if (headerMap.has(name)) return headerMap.get(name)!;
    }
    return -1;
  };

  const idIdx = colIndex(['id'], 0);
  const dateIdx = colIndex(['date'], hasHeader ? -1 : 1);
  const typeIdx = colIndex(['type'], hasHeader ? -1 : 2);
  const categoryIdx = colIndex(['category_id', 'category'], hasHeader ? -1 : 3);
  const categoryNameIdx = colIndex(['category', 'category_name'], hasHeader ? -1 : 3);
  const amountIdx = colIndex(['amount', 'value'], hasHeader ? -1 : 5);
  const paymentIdx = colIndex(['payment_method', 'payment', 'method'], hasHeader ? -1 : 6);
  const noteIdx = colIndex(['note', 'description', 'memo'], hasHeader ? -1 : 7);

  dataRows.forEach((cols, i) => {
    const rowNum = i + (hasHeader ? 2 : 1);
    const rawAmount = amountIdx >= 0 ? cols[amountIdx] : '';
    const cleanedAmount = rawAmount.replace(/[^0-9.-]/g, '');
    const numericAmount = parseFloat(cleanedAmount);

    if (!Number.isFinite(numericAmount) || numericAmount === 0) {
      skipped++;
      errors.push(`Row ${rowNum}: invalid amount "${rawAmount || 'empty'}"`);
      return;
    }

    const rawType = (typeIdx >= 0 ? cols[typeIdx] : '').toLowerCase();
    const type: TransactionType =
      rawType === 'income' || rawType === 'credit' || (rawType === '' && numericAmount < 0)
        ? 'income'
        : 'expense';

    const amount = Math.round(Math.abs(numericAmount) * 100) / 100;
    const rawDate = dateIdx >= 0 ? cols[dateIdx] : '';
    const date = normalizeDate(rawDate) ?? getTodayISO();

    const rawCat =
      (categoryIdx >= 0 ? cols[categoryIdx] : '') ||
      (categoryNameIdx >= 0 ? cols[categoryNameIdx] : '') ||
      (type === 'income' ? 'salary' : 'other_expense');
    const category = findCategoryByNameOrId(rawCat, type);

    const paymentMethod = normalizePaymentMethod(paymentIdx >= 0 ? cols[paymentIdx] : 'cash');
    const note = noteIdx >= 0 ? (cols[noteIdx] ?? '') : '';
    const rawId = idIdx >= 0 ? cols[idIdx] : '';

    const dedupeKey = `${date}|${type}|${amount}|${category.id}|${note.trim().toLowerCase()}`;
    if (existingKeys.has(dedupeKey) || (rawId && existingIds.has(rawId))) {
      duplicates++;
      return;
    }

    const id =
      rawId && !existingIds.has(rawId)
        ? rawId
        : `tx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${i}`;

    existingKeys.add(dedupeKey);
    existingIds.add(id);

    parsed.push({
      id,
      type,
      amount,
      categoryId: category.id,
      date,
      note,
      paymentMethod,
      createdAt: new Date().toISOString(),
    });
  });

  return { transactions: parsed, skipped, duplicates, errors: errors.slice(0, 5) };
}
