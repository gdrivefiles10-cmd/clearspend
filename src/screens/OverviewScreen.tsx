import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CurrencyCode, TabKey, Transaction, TransactionType } from '../types';
import type { MonthlySummary } from '../utils/analytics';
import { formatAmount } from '../constants/currencies';
import { useTheme } from '../theme/ThemeContext';
import { RADII, TABULAR_NUM } from '../theme/tokens';
import { CategoryIcon } from '../components/CategoryIcon';
import { TransactionRow } from '../components/TransactionRow';

interface Props {
  summary: MonthlySummary;
  recentTransactions: Transaction[];
  currency: CurrencyCode;
  onEditTransaction: (tx: Transaction) => void;
  onQuickAdd: (type: TransactionType) => void;
  onNavigateTab: (tab: TabKey) => void;
}

export function OverviewScreen({
  summary,
  recentTransactions,
  currency,
  onEditTransaction,
  onQuickAdd,
  onNavigateTab,
}: Props) {
  const { colors } = useTheme();
  const budgetPct = Math.min(100, Math.round(summary.budgetRatio * 100));
  const budgetOver = summary.totalBudget > 0 && summary.expenses > summary.totalBudget;
  const budgetWarn = !budgetOver && summary.totalBudget > 0 && summary.budgetRatio >= 0.8;
  const topCategories = summary.categoryBreakdown.filter((c) => c.amount > 0).slice(0, 4);

  const budgetBarColor = budgetOver
    ? '#F87171'
    : budgetWarn
    ? '#FBBF24'
    : '#2DD4BF';

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {/* Hero Balance Card */}
      <View style={[styles.hero, { backgroundColor: colors.heroBg }]}>
        <View style={styles.heroTopRow}>
          <Text style={[styles.heroEyebrow, { color: colors.heroSubtle }]}>
            Net balance this month
          </Text>
          {summary.income > 0 && (
            <View style={styles.savingsChip}>
              <Text style={[styles.savingsChipText, TABULAR_NUM]}>
                {summary.savingsRate >= 0 ? `${Math.round(summary.savingsRate)}% saved` : 'Deficit'}
              </Text>
            </View>
          )}
        </View>

        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.heroBalance, TABULAR_NUM, { color: colors.heroText }]}
        >
          {formatAmount(summary.net, currency, { showSign: summary.net > 0 })}
        </Text>

        {/* Income / Expense Split */}
        <View style={[styles.heroSplit, { borderTopColor: colors.heroDivider }]}>
          <Pressable
            onPress={() => onQuickAdd('income')}
            style={({ pressed }) => [styles.heroStat, pressed && { opacity: 0.75 }]}
          >
            <View style={[styles.statIcon, { backgroundColor: 'rgba(74, 222, 128, 0.16)' }]}>
              <Ionicons name="arrow-down" size={14} color="#4ADE80" />
            </View>
            <View>
              <Text style={[styles.statLabel, { color: colors.heroSubtle }]}>Income</Text>
              <Text style={[styles.statValue, TABULAR_NUM, { color: colors.heroText }]}>
                {formatAmount(summary.income, currency)}
              </Text>
            </View>
          </Pressable>

          <View style={[styles.verticalDivider, { backgroundColor: colors.heroDivider }]} />

          <Pressable
            onPress={() => onQuickAdd('expense')}
            style={({ pressed }) => [styles.heroStat, pressed && { opacity: 0.75 }]}
          >
            <View style={[styles.statIcon, { backgroundColor: 'rgba(251, 146, 60, 0.18)' }]}>
              <Ionicons name="arrow-up" size={14} color="#FB923C" />
            </View>
            <View>
              <Text style={[styles.statLabel, { color: colors.heroSubtle }]}>Expenses</Text>
              <Text style={[styles.statValue, TABULAR_NUM, { color: colors.heroText }]}>
                {formatAmount(summary.expenses, currency)}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Monthly Budget Bar */}
        {summary.totalBudget > 0 && (
          <Pressable
            onPress={() => onNavigateTab('budgets')}
            style={({ pressed }) => [
              styles.heroBudgetWrap,
              { backgroundColor: 'rgba(255,255,255,0.06)' },
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={styles.heroBudgetHead}>
              <Text style={[styles.heroBudgetLabel, { color: colors.heroSubtle }]}>
                Monthly budget · {budgetPct}% used
              </Text>
              <Text
                style={[
                  styles.heroBudgetRight,
                  TABULAR_NUM,
                  { color: budgetOver ? '#FCA5A5' : colors.heroText },
                ]}
              >
                {budgetOver
                  ? `${formatAmount(Math.abs(summary.budgetRemaining), currency)} over`
                  : `${formatAmount(summary.budgetRemaining, currency)} left`}
              </Text>
            </View>
            <View style={[styles.heroTrack, { backgroundColor: colors.heroTrack }]}>
              <View
                style={[
                  styles.heroFill,
                  {
                    width: `${budgetPct}%`,
                    backgroundColor: budgetBarColor,
                  },
                ]}
              />
            </View>
          </Pressable>
        )}
      </View>

      {/* Budget Alert Banner if any over budget */}
      {summary.overBudgetCount > 0 && (
        <Pressable
          onPress={() => onNavigateTab('budgets')}
          style={[styles.alertCard, { backgroundColor: colors.dangerSoft }]}
        >
          <Ionicons name="alert-circle" size={18} color={colors.danger} />
          <Text style={[styles.alertText, { color: colors.danger }]}>
            {summary.overBudgetCount}{' '}
            {summary.overBudgetCount === 1 ? 'category is' : 'categories are'} over budget this month
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.danger} />
        </Pressable>
      )}

      {/* Top Spending Categories */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Top spending</Text>
        <Pressable onPress={() => onNavigateTab('insights')}>
          <Text style={[styles.sectionAction, { color: colors.primary }]}>See charts</Text>
        </Pressable>
      </View>

      {topCategories.length > 0 ? (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {topCategories.map((item, idx) => {
            const pct = Math.min(
              100,
              Math.round((item.budgetLimit > 0 ? item.budgetRatio : item.share) * 100)
            );
            const barColor =
              item.budgetLimit > 0 && item.amount > item.budgetLimit
                ? colors.danger
                : item.budgetLimit > 0 && item.budgetRatio >= 0.8
                ? colors.warning
                : item.category.color;

            return (
              <Pressable
                key={item.category.id}
                onPress={() => onNavigateTab('budgets')}
                style={[
                  styles.catRow,
                  idx < topCategories.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <CategoryIcon category={item.category} size={38} iconSize={18} />
                <View style={styles.catContent}>
                  <View style={styles.catTop}>
                    <Text style={[styles.catName, { color: colors.text }]}>
                      {item.category.name}
                    </Text>
                    <Text style={[styles.catAmount, TABULAR_NUM, { color: colors.text }]}>
                      {formatAmount(item.amount, currency)}
                    </Text>
                  </View>
                  <View style={[styles.track, { backgroundColor: colors.surface }]}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${Math.max(4, pct)}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                  <View style={styles.catMeta}>
                    <Text style={[styles.catMetaText, { color: colors.textMuted }]}>
                      {Math.round(item.share * 100)}% of spending
                    </Text>
                    {item.budgetLimit > 0 && (
                      <Text
                        style={[
                          styles.catMetaText,
                          TABULAR_NUM,
                          {
                            color:
                              item.amount > item.budgetLimit
                                ? colors.danger
                                : colors.textMuted,
                          },
                        ]}
                      >
                        Limit {formatAmount(item.budgetLimit, currency, { compact: true })}
                      </Text>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="pie-chart-outline" size={24} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No expenses yet</Text>
          <Text style={[styles.emptySub, { color: colors.textMuted }]}>
            Add a transaction to see your category breakdown here.
          </Text>
        </View>
      )}

      {/* Recent Transactions */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent activity</Text>
        <Pressable onPress={() => onNavigateTab('activity')}>
          <Text style={[styles.sectionAction, { color: colors.primary }]}>View all</Text>
        </Pressable>
      </View>

      {recentTransactions.length > 0 ? (
        <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {recentTransactions.map((tx, idx) => (
            <TransactionRow
              key={tx.id}
              transaction={tx}
              currency={currency}
              showDate
              showDivider={idx < recentTransactions.length - 1}
              onPress={onEditTransaction}
            />
          ))}
        </View>
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="receipt-outline" size={24} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Start tracking this month</Text>
          <Text style={[styles.emptySub, { color: colors.textMuted }]}>
            Tap the + button below to record an income or expense.
          </Text>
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
    gap: 14,
  },
  hero: {
    borderRadius: RADII.xl,
    padding: 20,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroEyebrow: {
    fontSize: 13,
    fontWeight: '500',
  },
  savingsChip: {
    backgroundColor: 'rgba(45, 212, 191, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  savingsChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#5EEAD4',
  },
  heroBalance: {
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.9,
    marginTop: -6,
  },
  heroSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 14,
  },
  heroStat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 15.5,
    fontWeight: '700',
    marginTop: 1,
  },
  verticalDivider: {
    width: StyleSheet.hairlineWidth,
    height: 32,
    marginHorizontal: 10,
  },
  heroBudgetWrap: {
    borderRadius: RADII.md,
    padding: 12,
    gap: 8,
  },
  heroBudgetHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  heroBudgetLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  heroBudgetRight: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  heroFill: {
    height: '100%',
    borderRadius: 3,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  alertText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionAction: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  catContent: {
    flex: 1,
    gap: 5,
  },
  catTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catName: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  catAmount: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  track: {
    height: 5,
    borderRadius: 2.5,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2.5,
  },
  catMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  catMetaText: {
    fontSize: 11.5,
  },
  listCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
    paddingVertical: 2,
  },
  emptyCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
  },
});
