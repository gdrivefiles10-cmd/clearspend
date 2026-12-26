import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { IoniconName, TabKey } from '../types';
import { useTheme } from '../theme/ThemeContext';

interface Props {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onAddPress: () => void;
  bottomInset: number;
}

const LEFT_TABS: { key: TabKey; label: string; icon: IoniconName; activeIcon: IoniconName }[] = [
  { key: 'overview', label: 'Overview', icon: 'home-outline', activeIcon: 'home' },
  { key: 'activity', label: 'Activity', icon: 'receipt-outline', activeIcon: 'receipt' },
];

const RIGHT_TABS: { key: TabKey; label: string; icon: IoniconName; activeIcon: IoniconName }[] = [
  { key: 'budgets', label: 'Budgets', icon: 'wallet-outline', activeIcon: 'wallet' },
  { key: 'insights', label: 'Insights', icon: 'pie-chart-outline', activeIcon: 'pie-chart' },
];

export function BottomNav({ activeTab, onSelectTab, onAddPress, bottomInset }: Props) {
  const { colors } = useTheme();

  const renderTab = (tab: (typeof LEFT_TABS)[number]) => {
    const active = activeTab === tab.key;
    return (
      <Pressable
        key={tab.key}
        onPress={() => onSelectTab(tab.key)}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={tab.label}
        style={({ pressed }) => [styles.tabBtn, pressed && { opacity: 0.7 }]}
      >
        <Ionicons
          name={active ? tab.activeIcon : tab.icon}
          size={21}
          color={active ? colors.primary : colors.tabInactive}
        />
        <Text
          style={[
            styles.tabLabel,
            {
              color: active ? colors.primary : colors.tabInactive,
              fontWeight: active ? '700' : '500',
            },
          ]}
        >
          {tab.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.navBg,
          borderTopColor: colors.border,
          paddingBottom: Math.max(bottomInset, Platform.OS === 'web' ? 10 : 8),
        },
      ]}
    >
      <View style={styles.row}>
        {LEFT_TABS.map(renderTab)}

        <View style={styles.fabSlot}>
          <Pressable
            onPress={onAddPress}
            accessibilityRole="button"
            accessibilityLabel="Add transaction"
            style={({ pressed }) => [
              styles.fab,
              {
                backgroundColor: pressed ? colors.primaryPressed : colors.primary,
                borderColor: colors.card,
              },
            ]}
          >
            <Ionicons name="add" size={28} color={colors.primaryInk} />
          </Pressable>
        </View>

        {RIGHT_TABS.map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    paddingHorizontal: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 10.5,
    letterSpacing: 0.1,
  },
  fabSlot: {
    width: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -24,
    borderWidth: 3,
    shadowColor: '#0F766E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
  },
});
