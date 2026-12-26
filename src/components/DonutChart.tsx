import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import type { CategoryBreakdownItem } from '../utils/analytics';
import type { CurrencyCode } from '../types';
import { formatAmount } from '../constants/currencies';
import { useTheme } from '../theme/ThemeContext';
import { TABULAR_NUM } from '../theme/tokens';

interface Props {
  items: CategoryBreakdownItem[];
  totalExpenses: number;
  currency: CurrencyCode;
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  size?: number;
}

export function DonutChart({
  items,
  totalExpenses,
  currency,
  selectedCategoryId,
  onSelectCategory,
  size = 204,
}: Props) {
  const { colors } = useTheme();
  const activeItems = items.filter((item) => item.amount > 0);
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const selected = selectedCategoryId
    ? activeItems.find((i) => i.category.id === selectedCategoryId) ?? null
    : null;

  let cumulativeOffset = 0;
  const gap = activeItems.length > 1 ? 2.5 : 0;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Empty or base track */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={colors.surface}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {totalExpenses > 0 && (
          <G transform={`rotate(-90 ${center} ${center})`}>
            {activeItems.map((item) => {
              const rawLength = (item.amount / totalExpenses) * circumference;
              const segLength = Math.max(0, rawLength - gap);
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += rawLength;
              const isSelected = selected?.category.id === item.category.id;
              const dimmed = selected !== null && !isSelected;

              return (
                <Circle
                  key={item.category.id}
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={item.category.color}
                  strokeWidth={isSelected ? strokeWidth + 5 : strokeWidth}
                  strokeOpacity={dimmed ? 0.28 : 1}
                  strokeDasharray={`${segLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  fill="none"
                  onPress={() =>
                    onSelectCategory(isSelected ? null : item.category.id)
                  }
                />
              );
            })}
          </G>
        )}
      </Svg>

      <View style={styles.centerOverlay} pointerEvents="none">
        <Text
          numberOfLines={1}
          style={[styles.centerLabel, { color: colors.textSecondary }]}
        >
          {selected ? selected.category.name : 'Total spent'}
        </Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.centerAmount, TABULAR_NUM, { color: colors.text }]}
        >
          {formatAmount(selected ? selected.amount : totalExpenses, currency, {
            compact: (selected ? selected.amount : totalExpenses) >= 1_000_000,
          })}
        </Text>
        {selected ? (
          <Text style={[styles.centerSub, TABULAR_NUM, { color: selected.category.color }]}>
            {(selected.share * 100).toFixed(1)}% of total
          </Text>
        ) : (
          <Text style={[styles.centerSub, { color: colors.textMuted }]}>
            {activeItems.length} {activeItems.length === 1 ? 'category' : 'categories'}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    alignSelf: 'center',
  },
  centerOverlay: {
    position: 'absolute',
    width: 126,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  centerAmount: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  centerSub: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
});
