import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CurrencyCode, Transaction, TransactionType } from '../types';
import { getCategoryById } from '../constants/categories';
import { formatAmount } from '../constants/currencies';
import { formatDateHeading, getMonthKey } from '../utils/date';
import { useTheme } from '../theme/ThemeContext';
import { RADII, TABULAR_NUM } from '../theme/tokens';
import { TransactionRow } from '../components/TransactionRow';

interface Props {
  transactions: Transaction[];
  selectedMonth: string;
  currency: CurrencyCode;
  onEditTransaction: (tx: Transaction) => void;
  onOpenCsvExport: () => void;
}

type TypeFilter = 'all' | TransactionType;

export function TransactionsScreen({
  transactions,
  selectedMonth,
  currency,
  onEditTransaction,
  onOpenCsvExport,
}: Props) {
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const monthTransactions = useMemo(
    () =>
      transactions
        .filter((tx) => getMonthKey(tx.date) === selectedMonth)
        .sort((a, b) => {
          if (a.date !== b.date) return b.date.localeCompare(a.date);
          return b.createdAt.localeCompare(a.createdAt);
        }),
    [transactions, selectedMonth]
  );

  const availableCategories = useMemo(() => {
    const ids = Array.from(new Set(monthTransactions.map((t) => t.categoryId)));
    return ids.map((id) => getCategoryById(id));
  }, [monthTransactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return monthTransactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter && tx.categoryId !== categoryFilter) return false;
      if (q) {
        const cat = getCategoryById(tx.categoryId);
        const hay = `${tx.note} ${cat.name} ${tx.paymentMethod} ${tx.amount}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [monthTransactions, typeFilter, categoryFilter, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of filtered) {
      const list = map.get(tx.date) ?? [];
      list.push(tx);
      map.set(tx.date, list);
    }
    return Array.from(map.entries()).map(([date, items]) => {
      const dayNet = items.reduce(
        (sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount),
        0
      );
      return { date, items, dayNet };
    });
  }, [filtered]);

  const filteredIncome = filtered.reduce((s, t) => s + (t.type === 'income' ? t.amount : 0), 0);
  const filteredExpense = filtered.reduce((s, t) => s + (t.type === 'expense' ? t.amount : 0), 0);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
    >
      {/* Search + CSV quick button */}
      <View style={styles.searchRow}>
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={17} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search notes, categories..."
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Search transactions"
            style={[styles.searchInput, { color: colors.text }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={17} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
        <Pressable
          onPress={onOpenCsvExport}
          accessibilityRole="button"
          accessibilityLabel="Export CSV"
          style={({ pressed }) => [
            styles.exportBtn,
            {
              backgroundColor: pressed ? colors.surfaceAlt : colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="download-outline" size={18} color={colors.text} />
        </Pressable>
      </View>

      {/* Type filter chips */}
      <View style={styles.filterRow}>
        {[
          { key: 'all' as TypeFilter, label: 'All' },
          { key: 'expense' as TypeFilter, label: 'Expenses' },
          { key: 'income' as TypeFilter, label: 'Income' },
        ].map((chip) => {
          const active = typeFilter === chip.key;
          return (
            <Pressable
              key={chip.key}
              onPress={() => setTypeFilter(chip.key)}
              style={[
                styles.typeChip,
                {
                  backgroundColor: active ? colors.primary : colors.card,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.typeChipText,
                  {
                    color: active ? colors.primaryInk : colors.textSecondary,
                    fontWeight: active ? '700' : '500',
                  },
                ]}
              >
                {chip.label}
              </Text>
            </Pressable>
          );
        })}

        <View style={styles.totalsInline}>
          <Text style={[styles.countText, { color: colors.textMuted }]}>
            {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
          </Text>
        </View>
      </View>

      {/* Category filter strip */}
      {availableCategories.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catStrip}
        >
          <Pressable
            onPress={() => setCategoryFilter(null)}
            style={[
              styles.catPill,
              {
                backgroundColor: categoryFilter === null ? colors.primarySoft : colors.card,
                borderColor: categoryFilter === null ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.catPillText,
                { color: categoryFilter === null ? colors.primary : colors.textSecondary },
              ]}
            >
              All categories
            </Text>
          </Pressable>
          {availableCategories.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setCategoryFilter(active ? null : cat.id)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <View style={[styles.catDot, { backgroundColor: cat.color }]} />
                <Text
                  style={[
                    styles.catPillText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}
                >
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Compact summary strip */}
      {filtered.length > 0 && (
        <View style={[styles.summaryStrip, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Inflow</Text>
            <Text style={[styles.summaryVal, TABULAR_NUM, { color: colors.income }]}>
              +{formatAmount(filteredIncome, currency)}
            </Text>
          </View>
          <View style={[styles.stripDiv, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Outflow</Text>
            <Text style={[styles.summaryVal, TABULAR_NUM, { color: colors.expense }]}>
              -{formatAmount(filteredExpense, currency)}
            </Text>
          </View>
        </View>
      )}

      {/* Grouped Transactions */}
      {grouped.length > 0 ? (
        grouped.map((group) => (
          <View key={group.date} style={styles.group}>
            <View style={styles.groupHeader}>
              <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>
                {formatDateHeading(group.date)}
              </Text>
              <Text
                style={[
                  styles.groupTotal,
                  TABULAR_NUM,
                  { color: group.dayNet >= 0 ? colors.income : colors.textMuted },
                ]}
              >
                {group.dayNet >= 0 ? '+' : ''}
                {formatAmount(group.dayNet, currency)}
              </Text>
            </View>

            <View style={[styles.groupCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {group.items.map((tx, idx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  currency={currency}
                  showDivider={idx < group.items.length - 1}
                  onPress={onEditTransaction}
                />
              ))}
            </View>
          </View>
        ))
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={26} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No matching transactions</Text>
          <Text style={[styles.emptySub, { color: colors.textMuted }]}>
            {monthTransactions.length === 0
              ? 'No entries recorded for this month yet.'
              : 'Try adjusting your search or filters.'}
          </Text>
          {(search || typeFilter !== 'all' || categoryFilter) && (
            <Pressable
              onPress={() => {
                setSearch('');
                setTypeFilter('all');
                setCategoryFilter(null);
              }}
              style={[styles.resetChip, { backgroundColor: colors.primarySoft }]}
            >
              <Text style={[styles.resetChipText, { color: colors.primary }]}>Clear filters</Text>
            </Pressable>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 12,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 0,
  },
  exportBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  typeChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  typeChipText: {
    fontSize: 13,
  },
  totalsInline: {
    marginLeft: 'auto',
  },
  countText: {
    fontSize: 12,
    fontWeight: '500',
  },
  catStrip: {
    gap: 7,
    paddingVertical: 1,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  catDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  catPillText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
  },
  summaryLabel: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  summaryVal: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  stripDiv: {
    width: StyleSheet.hairlineWidth,
    height: 26,
  },
  group: {
    gap: 6,
    marginTop: 4,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  groupTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  groupTotal: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  groupCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
    paddingVertical: 2,
  },
  emptyCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  emptyTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
  },
  resetChip: {
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  resetChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
