import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CurrencyCode, Transaction } from '../types';
import { getCategoryById, getPaymentMethodLabel } from '../constants/categories';
import { formatAmount } from '../constants/currencies';
import { formatShortDate } from '../utils/date';
import { useTheme } from '../theme/ThemeContext';
import { TABULAR_NUM } from '../theme/tokens';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  transaction: Transaction;
  currency: CurrencyCode;
  showDate?: boolean;
  showDivider?: boolean;
  onPress: (tx: Transaction) => void;
}

export function TransactionRow({
  transaction,
  currency,
  showDate = false,
  showDivider = false,
  onPress,
}: Props) {
  const { colors } = useTheme();
  const category = getCategoryById(transaction.categoryId);
  const isIncome = transaction.type === 'income';
  const title = transaction.note.trim() || category.name;
  const metaParts = [
    category.name,
    getPaymentMethodLabel(transaction.paymentMethod),
  ];
  if (showDate) {
    metaParts.push(formatShortDate(transaction.date));
  }

  return (
    <Pressable
      onPress={() => onPress(transaction)}
      accessibilityRole="button"
      accessibilityLabel={`Edit ${title}`}
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: colors.surface },
      ]}
    >
      <CategoryIcon category={category} size={42} iconSize={19} />

      <View style={[styles.body, showDivider && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}>
        <View style={styles.textCol}>
          <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
          <Text numberOfLines={1} style={[styles.subtitle, { color: colors.textMuted }]}>
            {metaParts.join(' · ')}
          </Text>
        </View>

        <Text
          style={[
            styles.amount,
            TABULAR_NUM,
            { color: isIncome ? colors.income : colors.text },
          ]}
        >
          {isIncome ? '+' : '-'}
          {formatAmount(transaction.amount, currency)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 2,
    gap: 12,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: 10,
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '400',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
