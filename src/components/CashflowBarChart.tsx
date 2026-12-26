import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CashflowPoint } from '../utils/analytics';
import type { CurrencyCode } from '../types';
import { formatAmount } from '../constants/currencies';
import { useTheme } from '../theme/ThemeContext';
import { RADII, TABULAR_NUM } from '../theme/tokens';

interface Props {
  points: CashflowPoint[];
  selectedMonth: string;
  currency: CurrencyCode;
  onSelectMonth: (monthKey: string) => void;
}

export function CashflowBarChart({
  points,
  selectedMonth,
  currency,
  onSelectMonth,
}: Props) {
  const { colors } = useTheme();
  const maxValue = Math.max(
    1,
    ...points.map((p) => Math.max(p.income, p.expenses))
  );
  const barAreaHeight = 132;
  const activePoint = points.find((p) => p.monthKey === selectedMonth) ?? points[points.length - 1];

  return (
    <View>
      {/* Selected Month Readout */}
      {activePoint && (
        <View style={styles.readoutRow}>
          <View style={styles.legendGroup}>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: colors.income }]} />
              <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>In</Text>
              <Text style={[styles.legendVal, TABULAR_NUM, { color: colors.text }]}>
                {formatAmount(activePoint.income, currency, { compact: true })}
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: colors.expense }]} />
              <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>Out</Text>
              <Text style={[styles.legendVal, TABULAR_NUM, { color: colors.text }]}>
                {formatAmount(activePoint.expenses, currency, { compact: true })}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.netPill,
              {
                backgroundColor: activePoint.net >= 0 ? colors.incomeSoft : colors.dangerSoft,
              },
            ]}
          >
            <Text
              style={[
                styles.netPillText,
                TABULAR_NUM,
                { color: activePoint.net >= 0 ? colors.income : colors.danger },
              ]}
            >
              {activePoint.net >= 0 ? '+' : ''}
              {formatAmount(activePoint.net, currency, { compact: true })}
            </Text>
          </View>
        </View>
      )}

      {/* Bars */}
      <View style={styles.chartBody}>
        {/* Subtle horizontal guides */}
        <View style={[styles.gridLine, { bottom: barAreaHeight + 24, borderColor: colors.border }]} />
        <View style={[styles.gridLine, { bottom: barAreaHeight / 2 + 24, borderColor: colors.border }]} />
        <View style={[styles.gridLine, { bottom: 24, borderColor: colors.border }]} />

        <View style={styles.barsRow}>
          {points.map((pt) => {
            const isSelected = pt.monthKey === selectedMonth;
            const incHeight = pt.income > 0 ? Math.max(6, (pt.income / maxValue) * barAreaHeight) : 2;
            const expHeight = pt.expenses > 0 ? Math.max(6, (pt.expenses / maxValue) * barAreaHeight) : 2;

            return (
              <Pressable
                key={pt.monthKey}
                onPress={() => onSelectMonth(pt.monthKey)}
                accessibilityRole="button"
                accessibilityLabel={`Select ${pt.label}`}
                style={({ pressed }) => [
                  styles.monthCol,
                  isSelected && { backgroundColor: colors.surface },
                  pressed && { opacity: 0.78 },
                ]}
              >
                <View style={[styles.barPair, { height: barAreaHeight }]}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: incHeight,
                        backgroundColor: colors.income,
                        opacity: isSelected ? 1 : 0.45,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.bar,
                      {
                        height: expHeight,
                        backgroundColor: colors.expense,
                        opacity: isSelected ? 1 : 0.45,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.monthLabel,
                    {
                      color: isSelected ? colors.text : colors.textMuted,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {pt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  readoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  legendGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  legendVal: {
    fontSize: 13,
    fontWeight: '700',
  },
  netPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  netPillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  chartBody: {
    position: 'relative',
    paddingTop: 6,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderStyle: 'dashed',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 4,
  },
  monthCol: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 6,
    borderRadius: RADII.sm,
  },
  barPair: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  bar: {
    width: 11,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  monthLabel: {
    marginTop: 8,
    fontSize: 11.5,
  },
});
