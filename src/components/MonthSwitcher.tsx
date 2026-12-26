import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { RADII } from '../theme/tokens';
import { formatMonthLabel, getCurrentMonthKey, shiftMonthKey } from '../utils/date';

interface Props {
  monthKey: string;
  onChange: (monthKey: string) => void;
}

export function MonthSwitcher({ monthKey, onChange }: Props) {
  const { colors } = useTheme();
  const isCurrent = monthKey === getCurrentMonthKey();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        onPress={() => onChange(shiftMonthKey(monthKey, -1))}
        style={({ pressed }) => [
          styles.arrowBtn,
          { backgroundColor: pressed ? colors.surface : 'transparent' },
        ]}
      >
        <Ionicons name="chevron-back" size={16} color={colors.text} />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Return to current month"
        onPress={() => {
          if (!isCurrent) onChange(getCurrentMonthKey());
        }}
        style={styles.labelWrap}
      >
        <Text style={[styles.label, { color: colors.text }]}>
          {formatMonthLabel(monthKey, 'long')}
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next month"
        onPress={() => onChange(shiftMonthKey(monthKey, 1))}
        style={({ pressed }) => [
          styles.arrowBtn,
          { backgroundColor: pressed ? colors.surface : 'transparent' },
        ]}
      >
        <Ionicons name="chevron-forward" size={16} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 4,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  arrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelWrap: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 122,
    alignItems: 'center',
  },
  label: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
});
