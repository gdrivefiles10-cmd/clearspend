import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CurrencyCode, ThemeMode } from '../types';
import { CURRENCIES } from '../constants/currencies';
import { useTheme } from '../theme/ThemeContext';
import { RADII } from '../theme/tokens';

interface Props {
  visible: boolean;
  currency: CurrencyCode;
  themeMode: ThemeMode;
  transactionCount: number;
  onClose: () => void;
  onSelectCurrency: (currency: CurrencyCode) => void;
  onSelectTheme: (mode: ThemeMode) => void;
  onOpenExportCsv: () => void;
  onOpenImportCsv: () => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export function SettingsModal({
  visible,
  currency,
  themeMode,
  transactionCount,
  onClose,
  onSelectCurrency,
  onSelectTheme,
  onOpenExportCsv,
  onOpenImportCsv,
  onResetDemo,
  onClearAll,
}: Props) {
  const { colors } = useTheme();
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);

  const handleClose = () => {
    setConfirmAction(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={Platform.OS === 'web' ? 'none' : 'fade'}
      onRequestClose={handleClose}
    >
      <View style={styles.root}>
        <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={handleClose} />
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: colors.surfaceAlt }]} />
          </View>

          <View style={styles.header}>
            <Text style={[styles.heading, { color: colors.text }]}>Settings</Text>
            <Pressable
              onPress={handleClose}
              style={[styles.closeBtn, { backgroundColor: colors.surface }]}
              accessibilityLabel="Close settings"
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* Appearance */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Appearance</Text>
            <View style={[styles.segmentWrap, { backgroundColor: colors.surface }]}>
              {[
                { key: 'light' as ThemeMode, label: 'Light', icon: 'sunny-outline' as const },
                { key: 'dark' as ThemeMode, label: 'Dark', icon: 'moon-outline' as const },
              ].map((opt) => {
                const active = themeMode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => onSelectTheme(opt.key)}
                    style={[styles.segmentBtn, active && { backgroundColor: colors.card }]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={16}
                      color={active ? colors.primary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.segmentText,
                        {
                          color: active ? colors.text : colors.textSecondary,
                          fontWeight: active ? '700' : '500',
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Currency Picker */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Currency</Text>
            <View style={styles.currencyGrid}>
              {CURRENCIES.map((cur) => {
                const active = cur.code === currency;
                return (
                  <Pressable
                    key={cur.code}
                    onPress={() => onSelectCurrency(cur.code)}
                    style={[
                      styles.currencyChip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surface,
                        borderColor: active ? colors.primary : 'transparent',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.curCode,
                        { color: active ? colors.primary : colors.text },
                      ]}
                    >
                      {cur.code}
                    </Text>
                    <Text style={[styles.curSym, { color: colors.textMuted }]}>{cur.symbol}</Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Backup & CSV */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Backup & CSV</Text>
            <View style={[styles.menuCard, { backgroundColor: colors.surface }]}>
              <Pressable
                onPress={() => {
                  handleClose();
                  onOpenExportCsv();
                }}
                style={({ pressed }) => [
                  styles.menuRow,
                  { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <View style={[styles.menuIcon, { backgroundColor: colors.primarySoft }]}>
                  <Ionicons name="download-outline" size={18} color={colors.primary} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={[styles.menuTitle, { color: colors.text }]}>Export CSV Backup</Text>
                  <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                    {transactionCount} stored transactions
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Pressable>

              <Pressable
                onPress={() => {
                  handleClose();
                  onOpenImportCsv();
                }}
                style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.7 }]}
              >
                <View style={[styles.menuIcon, { backgroundColor: colors.incomeSoft }]}>
                  <Ionicons name="cloud-upload-outline" size={18} color={colors.income} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={[styles.menuTitle, { color: colors.text }]}>Import CSV Backup</Text>
                  <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                    File upload or paste CSV rows
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Pressable>
            </View>

            {/* Data Management */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Local Data</Text>
            {confirmAction ? (
              <View style={[styles.confirmBox, { backgroundColor: colors.dangerSoft }]}>
                <Text style={[styles.confirmTitle, { color: colors.danger }]}>
                  {confirmAction === 'clear'
                    ? 'Delete all transactions and budgets?'
                    : 'Replace current data with sample entries?'}
                </Text>
                <View style={styles.confirmBtns}>
                  <Pressable
                    onPress={() => setConfirmAction(null)}
                    style={[styles.confirmBtn, { backgroundColor: colors.card }]}
                  >
                    <Text style={[styles.confirmBtnText, { color: colors.text }]}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      if (confirmAction === 'clear') onClearAll();
                      else onResetDemo();
                      handleClose();
                    }}
                    style={[styles.confirmBtn, { backgroundColor: colors.danger }]}
                  >
                    <Text style={[styles.confirmBtnText, { color: '#FFFFFF' }]}>
                      {confirmAction === 'clear' ? 'Clear All' : 'Reset'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.dataBtns}>
                <Pressable
                  onPress={() => setConfirmAction('reset')}
                  style={[styles.dataBtn, { backgroundColor: colors.surface }]}
                >
                  <Ionicons name="refresh-outline" size={16} color={colors.text} />
                  <Text style={[styles.dataBtnText, { color: colors.text }]}>Load Sample Data</Text>
                </Pressable>
                <Pressable
                  onPress={() => setConfirmAction('clear')}
                  style={[styles.dataBtn, { backgroundColor: colors.dangerSoft }]}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  <Text style={[styles.dataBtnText, { color: colors.danger }]}>Clear All</Text>
                </Pressable>
              </View>
            )}

            <Text style={[styles.footerNote, { color: colors.textMuted }]}>
              Stored privately on this device · ClearSpend v1.0
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 1 },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '88%',
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingBottom: Platform.OS === 'ios' ? 28 : 18,
    zIndex: 2,
  },
  handleWrap: { alignItems: 'center', paddingTop: 10 },
  handle: { width: 38, height: 4, borderRadius: 2 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  heading: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingHorizontal: 20, paddingBottom: 8 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 14,
    marginBottom: 8,
  },
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: RADII.md,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADII.sm,
  },
  segmentText: { fontSize: 14 },
  currencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  currencyChip: {
    width: '23%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: RADII.sm,
    borderWidth: 1,
  },
  curCode: { fontSize: 13.5, fontWeight: '700' },
  curSym: { fontSize: 11.5, marginTop: 1 },
  menuCard: { borderRadius: RADII.md, overflow: 'hidden' },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextCol: { flex: 1 },
  menuTitle: { fontSize: 14.5, fontWeight: '600' },
  menuSub: { fontSize: 12, marginTop: 1 },
  dataBtns: { flexDirection: 'row', gap: 10 },
  dataBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: RADII.md,
  },
  dataBtnText: { fontSize: 13.5, fontWeight: '600' },
  confirmBox: {
    borderRadius: RADII.md,
    padding: 14,
    gap: 10,
  },
  confirmTitle: { fontSize: 13.5, fontWeight: '600', textAlign: 'center' },
  confirmBtns: { flexDirection: 'row', gap: 10 },
  confirmBtn: {
    flex: 1,
    height: 40,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: { fontSize: 13.5, fontWeight: '700' },
  footerNote: {
    fontSize: 11.5,
    textAlign: 'center',
    marginTop: 18,
  },
});
