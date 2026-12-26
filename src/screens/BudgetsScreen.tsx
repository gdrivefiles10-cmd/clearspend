import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CurrencyCode } from '../types';
import type { MonthlySummary } from '../utils/analytics';
import { formatAmount } from '../constants/currencies';
import { useTheme } from '../theme/ThemeContext';
import { RADII, TABULAR_NUM } from '../theme/tokens';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProgressRing } from '../components/ProgressRing';

interface Props {
  summary: MonthlySummary;
  currency: CurrencyCode;
  onAddBudget: () => void;
  onEditBudget: (categoryId: string, limit: number, spent: number) => void;
  onCopyPrevious: () => void;
}

export function BudgetsScreen({
  summary,
  currency,
  onAddBudget,
  onEditBudget,
  onCopyPrevious,
}: Props) {
  const { colors } = useTheme();
  const isOver = summary.totalBudget > 0 && summary.expenses > summary.totalBudget;
  const isWarn = !isOver && summary.totalBudget > 0 && summary.budgetRatio >= 0.8;
  const ringColor = isOver ? colors.danger : isWarn ? colors.warning : colors.primary;

  const budgeted = summary.categoryBreakdown
    .filter((item) => item.budgetLimit > 0)
    .sort((a, b) => b.budgetRatio - a.budgetRatio);

  const unbudgeted = summary.categoryBreakdown.filter(
    (item) => item.budgetLimit <= 0 && item.amount > 0
  );

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      {/* Overall Monthly Budget Ring Card */}
      <View style={[styles.overviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <ProgressRing
          ratio={summary.totalBudget > 0 ? summary.budgetRatio : 0}
          size={118}
          strokeWidth={11}
          color={ringColor}
          trackColor={colors.surface}
        >
          <Text style={[styles.ringPct, TABULAR_NUM, { color: ringColor }]}>
            {summary.totalBudget > 0 ? `${Math.round(summary.budgetRatio * 100)}%` : '—'}
          </Text>
          <Text style={[styles.ringLabel, { color: colors.textMuted }]}>used</Text>
        </ProgressRing>

        <View style={styles.overviewMeta}>
          <Text style={[styles.overviewTitle, { color: colors.text }]}>
            {summary.totalBudget > 0
              ? isOver
                ? 'Over monthly plan'
                : 'Remaining budget'
              : 'No budget set'}
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[
              styles.overviewAmount,
              TABULAR_NUM,
              { color: isOver ? colors.danger : colors.text },
            ]}
          >
            {summary.totalBudget > 0
              ? formatAmount(Math.abs(summary.budgetRemaining), currency)
              : formatAmount(summary.expenses, currency)}
          </Text>
          <Text style={[styles.overviewSub, TABULAR_NUM, { color: colors.textSecondary }]}>
            {summary.totalBudget > 0
              ? `${formatAmount(summary.expenses, currency)} of ${formatAmount(summary.totalBudget, currency)}`
              : 'spent so far this month'}
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionRow}>
        <Pressable
          onPress={onAddBudget}
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: pressed ? colors.primaryPressed : colors.primary, flex: 1 },
          ]}
        >
          <Ionicons name="add-circle-outline" size={18} color={colors.primaryInk} />
          <Text style={[styles.primaryBtnText, { color: colors.primaryInk }]}>Add Budget</Text>
        </Pressable>

        {budgeted.length === 0 && (
          <Pressable
            onPress={onCopyPrevious}
            style={[styles.secondaryBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Ionicons name="copy-outline" size={16} color={colors.text} />
            <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Use Defaults</Text>
          </Pressable>
        )}
      </View>

      {/* Category Budgets */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Category limits</Text>
        <Text style={[styles.sectionMeta, { color: colors.textMuted }]}>
          Tap any item to adjust
        </Text>
      </View>

      {budgeted.length > 0 ? (
        <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {budgeted.map((item, idx) => {
            const catOver = item.amount > item.budgetLimit;
            const catWarn = !catOver && item.budgetRatio >= 0.8;
            const statusColor = catOver
              ? colors.danger
              : catWarn
              ? colors.warning
              : colors.primary;
            const statusBg = catOver
              ? colors.dangerSoft
              : catWarn
              ? colors.warningSoft
              : colors.primarySoft;
            const remaining = item.budgetLimit - item.amount;

            return (
              <Pressable
                key={item.category.id}
                onPress={() => onEditBudget(item.category.id, item.budgetLimit, item.amount)}
                style={({ pressed }) => [
                  styles.budgetRow,
                  idx < budgeted.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                  pressed && { backgroundColor: colors.surface },
                ]}
              >
                <CategoryIcon category={item.category} size={42} iconSize={19} />
                <View style={styles.budgetBody}>
                  <View style={styles.budgetTop}>
                    <Text style={[styles.catName, { color: colors.text }]}>
                      {item.category.name}
                    </Text>
                    <View style={[styles.pctBadge, { backgroundColor: statusBg }]}>
                      <Text style={[styles.pctBadgeText, TABULAR_NUM, { color: statusColor }]}>
                        {Math.round(item.budgetRatio * 100)}%
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.track, { backgroundColor: colors.surface }]}>
                    <View
                      style={[
                        styles.fill,
                        {
                          width: `${Math.min(100, Math.round(item.budgetRatio * 100))}%`,
                          backgroundColor: statusColor,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.budgetBottom}>
                    <Text style={[styles.spentText, TABULAR_NUM, { color: colors.textSecondary }]}>
                      {formatAmount(item.amount, currency)} / {formatAmount(item.budgetLimit, currency)}
                    </Text>
                    <Text
                      style={[
                        styles.remainText,
                        TABULAR_NUM,
                        { color: catOver ? colors.danger : colors.textMuted },
                      ]}
                    >
                      {catOver
                        ? `${formatAmount(Math.abs(remaining), currency)} over`
                        : `${formatAmount(remaining, currency)} left`}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="wallet-outline" size={26} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Set your first monthly budget</Text>
          <Text style={[styles.emptySub, { color: colors.textMuted }]}>
            Assign spending caps to categories like Groceries, Dining, or Rent to track limits live.
          </Text>
        </View>
      )}

      {/* Unbudgeted Spending */}
      {unbudgeted.length > 0 && (
        <>
          <View style={[styles.sectionHeader, { marginTop: 6 }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Unbudgeted spending</Text>
          </View>
          <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {unbudgeted.map((item, idx) => (
              <Pressable
                key={item.category.id}
                onPress={() => onEditBudget(item.category.id, 0, item.amount)}
                style={({ pressed }) => [
                  styles.unbudgetedRow,
                  idx < unbudgeted.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                  pressed && { backgroundColor: colors.surface },
                ]}
              >
                <CategoryIcon category={item.category} size={36} iconSize={17} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.catName, { color: colors.text }]}>{item.category.name}</Text>
                  <Text style={[styles.spentText, TABULAR_NUM, { color: colors.textMuted }]}>
                    {formatAmount(item.amount, currency)} spent
                  </Text>
                </View>
                <View style={[styles.setBtn, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[styles.setBtnText, { color: colors.primary }]}>Set limit</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </>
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
  overviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: 18,
    gap: 18,
  },
  ringPct: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  ringLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: -1,
  },
  overviewMeta: {
    flex: 1,
    gap: 3,
  },
  overviewTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  overviewAmount: {
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  overviewSub: {
    fontSize: 12.5,
    marginTop: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 44,
    borderRadius: RADII.md,
    paddingHorizontal: 16,
  },
  primaryBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionMeta: {
    fontSize: 12,
  },
  listCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  budgetBody: {
    flex: 1,
    gap: 6,
  },
  budgetTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catName: {
    fontSize: 15,
    fontWeight: '600',
  },
  pctBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  pctBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  track: {
    height: 7,
    borderRadius: 3.5,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3.5,
  },
  budgetBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spentText: {
    fontSize: 12,
  },
  remainText: {
    fontSize: 12,
    fontWeight: '600',
  },
  unbudgetedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  setBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  setBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 30,
    paddingHorizontal: 22,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
});
