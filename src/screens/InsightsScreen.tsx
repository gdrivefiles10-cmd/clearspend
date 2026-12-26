import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CurrencyCode } from '../types';
import type { CashflowPoint, MonthlySummary, SmartInsight } from '../utils/analytics';
import { formatAmount } from '../constants/currencies';
import { useTheme } from '../theme/ThemeContext';
import { RADII, TABULAR_NUM } from '../theme/tokens';
import { DonutChart } from '../components/DonutChart';
import { CashflowBarChart } from '../components/CashflowBarChart';

interface Props {
  summary: MonthlySummary;
  cashflowTrend: CashflowPoint[];
  insights: SmartInsight[];
  currency: CurrencyCode;
  selectedMonth: string;
  onSelectMonth: (monthKey: string) => void;
}

export function InsightsScreen({
  summary,
  cashflowTrend,
  insights,
  currency,
  selectedMonth,
  onSelectMonth,
}: Props) {
  const { colors } = useTheme();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const spendingItems = summary.categoryBreakdown.filter((item) => item.amount > 0);
  const topCategory = spendingItems[0] ?? null;

  const toneColors = (tone: SmartInsight['tone']) => {
    switch (tone) {
      case 'positive':
        return { bg: colors.incomeSoft, fg: colors.income };
      case 'warning':
        return { bg: colors.warningSoft, fg: colors.warning };
      case 'danger':
        return { bg: colors.dangerSoft, fg: colors.danger };
      default:
        return { bg: colors.primarySoft, fg: colors.primary };
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      {/* KPI Grid */}
      <View style={styles.kpiRow}>
        <View style={[styles.kpiCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Savings rate</Text>
          <Text
            style={[
              styles.kpiValue,
              TABULAR_NUM,
              {
                color:
                  summary.income === 0
                    ? colors.text
                    : summary.savingsRate >= 0
                    ? colors.income
                    : colors.danger,
              },
            ]}
          >
            {summary.income > 0 ? `${Math.round(summary.savingsRate)}%` : '—'}
          </Text>
        </View>
        <View style={[styles.kpiCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Daily average</Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[styles.kpiValue, TABULAR_NUM, { color: colors.text }]}
          >
            {formatAmount(Math.round(summary.avgDailySpend), currency, {
              compact: summary.avgDailySpend >= 100_000,
            })}
          </Text>
        </View>
        <View style={[styles.kpiCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Top category</Text>
          <Text numberOfLines={1} style={[styles.kpiValueSm, { color: colors.text }]}>
            {topCategory ? topCategory.category.name : '—'}
          </Text>
        </View>
      </View>

      {/* Spending Breakdown Donut Card */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHead}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Spending breakdown</Text>
          {selectedCategoryId && (
            <Pressable onPress={() => setSelectedCategoryId(null)}>
              <Text style={[styles.clearText, { color: colors.primary }]}>Reset</Text>
            </Pressable>
          )}
        </View>

        <DonutChart
          items={spendingItems}
          totalExpenses={summary.expenses}
          currency={currency}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={setSelectedCategoryId}
        />

        {spendingItems.length > 0 ? (
          <View style={styles.legendList}>
            {spendingItems.map((item) => {
              const active = selectedCategoryId === item.category.id;
              return (
                <Pressable
                  key={item.category.id}
                  onPress={() =>
                    setSelectedCategoryId(active ? null : item.category.id)
                  }
                  style={[
                    styles.legendRow,
                    {
                      backgroundColor: active ? colors.surface : 'transparent',
                    },
                  ]}
                >
                  <View style={[styles.legendSwatch, { backgroundColor: item.category.color }]} />
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.legendName,
                      { color: colors.text, fontWeight: active ? '700' : '500' },
                    ]}
                  >
                    {item.category.name}
                  </Text>
                  <Text style={[styles.legendShare, TABULAR_NUM, { color: colors.textMuted }]}>
                    {(item.share * 100).toFixed(0)}%
                  </Text>
                  <Text style={[styles.legendAmount, TABULAR_NUM, { color: colors.text }]}>
                    {formatAmount(item.amount, currency)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
            Add expenses to visualize your spending mix.
          </Text>
        )}
      </View>

      {/* 6-Month Cashflow Bar Chart */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHead}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>6-month cashflow</Text>
          <Text style={[styles.cardSub, { color: colors.textMuted }]}>Tap a month</Text>
        </View>
        <CashflowBarChart
          points={cashflowTrend}
          selectedMonth={selectedMonth}
          currency={currency}
          onSelectMonth={(m) => {
            setSelectedCategoryId(null);
            onSelectMonth(m);
          }}
        />
      </View>

      {/* Smart Monthly Insights */}
      <View style={styles.insightsSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Monthly highlights</Text>
        {insights.map((ins) => {
          const t = toneColors(ins.tone);
          return (
            <View
              key={ins.id}
              style={[styles.insightCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.insightIcon, { backgroundColor: t.bg }]}>
                <Ionicons name={ins.icon} size={18} color={t.fg} />
              </View>
              <View style={styles.insightBody}>
                <Text style={[styles.insightTitle, { color: colors.text }]}>{ins.title}</Text>
                <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                  {ins.body}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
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
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 4,
  },
  kpiLabel: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  kpiValue: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  kpiValueSm: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  card: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  cardSub: {
    fontSize: 12,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '600',
  },
  legendList: {
    gap: 4,
    marginTop: 4,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: RADII.sm,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  legendName: {
    flex: 1,
    fontSize: 13.5,
  },
  legendShare: {
    fontSize: 12.5,
    width: 38,
    textAlign: 'right',
  },
  legendAmount: {
    fontSize: 13.5,
    fontWeight: '700',
    minWidth: 78,
    textAlign: 'right',
  },
  emptyHint: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 4,
  },
  insightsSection: {
    gap: 9,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
    paddingHorizontal: 2,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 14,
  },
  insightIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightBody: {
    flex: 1,
    gap: 2,
  },
  insightTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  insightText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
