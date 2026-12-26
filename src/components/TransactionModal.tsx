import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CurrencyCode, PaymentMethod, Transaction, TransactionType } from '../types';
import { getCategoriesForType, PAYMENT_METHODS } from '../constants/categories';
import { getCurrencyOption } from '../constants/currencies';
import {
  clampDateToMonth,
  formatDateHeading,
  getCurrentMonthKey,
  getTodayISO,
  isValidDateISO,
  shiftDateISO,
} from '../utils/date';
import { useTheme } from '../theme/ThemeContext';
import { RADII, TABULAR_NUM } from '../theme/tokens';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  visible: boolean;
  currency: CurrencyCode;
  defaultMonthKey: string;
  initialTransaction: Transaction | null;
  initialType?: TransactionType;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => void;
  onDelete: (id: string) => void;
}

export function TransactionModal({
  visible,
  currency,
  defaultMonthKey,
  initialTransaction,
  initialType = 'expense',
  onClose,
  onSave,
  onDelete,
}: Props) {
  const { colors } = useTheme();
  const currencyInfo = getCurrencyOption(currency);

  const [type, setType] = useState<TransactionType>('expense');
  const [amountText, setAmountText] = useState('');
  const [categoryId, setCategoryId] = useState('groceries');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setError(null);
    setConfirmDelete(false);
    if (initialTransaction) {
      setType(initialTransaction.type);
      setAmountText(String(initialTransaction.amount));
      setCategoryId(initialTransaction.categoryId);
      setDate(initialTransaction.date);
      setNote(initialTransaction.note);
      setPaymentMethod(initialTransaction.paymentMethod);
    } else {
      const targetType = initialType;
      setType(targetType);
      setAmountText('');
      setCategoryId(targetType === 'income' ? 'salary' : 'groceries');
      const today = getTodayISO();
      setDate(defaultMonthKey === getCurrentMonthKey() ? today : clampDateToMonth(defaultMonthKey, 15));
      setNote('');
      setPaymentMethod(targetType === 'income' ? 'bank' : 'card');
    }
  }, [visible, initialTransaction, initialType, defaultMonthKey]);

  const categories = getCategoriesForType(type);

  const handleSwitchType = (next: TransactionType) => {
    setType(next);
    const pool = getCategoriesForType(next);
    if (!pool.some((c) => c.id === categoryId)) {
      setCategoryId(pool[0].id);
    }
    setError(null);
  };

  const handleSave = () => {
    const cleaned = amountText.replace(/,/g, '').trim();
    const numeric = parseFloat(cleaned);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter a valid amount greater than 0.');
      return;
    }
    if (!isValidDateISO(date.trim())) {
      setError('Use a valid date in YYYY-MM-DD format.');
      return;
    }

    onSave(
      {
        type,
        amount: Math.round(numeric * 100) / 100,
        categoryId,
        date: date.trim(),
        note: note.trim(),
        paymentMethod,
      },
      initialTransaction?.id
    );
    onClose();
  };

  const today = getTodayISO();
  const yesterday = shiftDateISO(today, -1);

  return (
    <Modal
      visible={visible}
      transparent
      animationType={Platform.OS === 'web' ? 'none' : 'fade'}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose} />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: colors.surfaceAlt }]} />
          </View>

          <View style={styles.header}>
            <Text style={[styles.heading, { color: colors.text }]}>
              {initialTransaction ? 'Edit Transaction' : 'New Transaction'}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed }) => [
                styles.closeBtn,
                { backgroundColor: pressed ? colors.surfaceAlt : colors.surface },
              ]}
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Segmented Type Toggle */}
            <View style={[styles.segmentWrap, { backgroundColor: colors.surface }]}>
              {(['expense', 'income'] as TransactionType[]).map((item) => {
                const active = type === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => handleSwitchType(item)}
                    accessibilityRole="button"
                    style={[
                      styles.segmentBtn,
                      active && {
                        backgroundColor: colors.card,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.08,
                        shadowRadius: 3,
                        elevation: 2,
                      },
                    ]}
                  >
                    <Ionicons
                      name={item === 'expense' ? 'arrow-up-circle-outline' : 'arrow-down-circle-outline'}
                      size={16}
                      color={
                        active
                          ? item === 'expense'
                            ? colors.expense
                            : colors.income
                          : colors.textMuted
                      }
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
                      {item === 'expense' ? 'Expense' : 'Income'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Amount Input */}
            <View
              style={[
                styles.amountCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: error ? colors.danger : 'transparent',
                  borderWidth: error ? 1 : 0,
                },
              ]}
            >
              <Text style={[styles.currencyPrefix, { color: colors.textMuted }]}>
                {currencyInfo.symbol}
              </Text>
              <TextInput
                value={amountText}
                onChangeText={(txt) => {
                  setAmountText(txt.replace(/[^0-9.,]/g, ''));
                  if (error) setError(null);
                }}
                placeholder="0"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                accessibilityLabel="Amount"
                style={[styles.amountInput, TABULAR_NUM, { color: colors.text }]}
              />
            </View>

            {error && (
              <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
            )}

            {/* Category Picker Grid */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Category</Text>
            <View style={styles.catGrid}>
              {categories.map((cat) => {
                const active = categoryId === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => setCategoryId(cat.id)}
                    accessibilityRole="button"
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surface,
                        borderColor: active ? colors.primary : 'transparent',
                      },
                    ]}
                  >
                    <CategoryIcon category={cat} size={28} iconSize={15} />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.catLabel,
                        {
                          color: active ? colors.primary : colors.text,
                          fontWeight: active ? '700' : '500',
                        },
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Date Picker Row */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Date</Text>
            <View style={styles.dateRow}>
              <Pressable
                onPress={() => setDate(shiftDateISO(isValidDateISO(date) ? date : today, -1))}
                style={[styles.dateStepBtn, { backgroundColor: colors.surface }]}
                accessibilityLabel="Previous day"
              >
                <Ionicons name="chevron-back" size={16} color={colors.text} />
              </Pressable>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textMuted}
                accessibilityLabel="Date YYYY-MM-DD"
                style={[
                  styles.dateInput,
                  TABULAR_NUM,
                  { backgroundColor: colors.surface, color: colors.text },
                ]}
              />
              <Pressable
                onPress={() => setDate(shiftDateISO(isValidDateISO(date) ? date : today, 1))}
                style={[styles.dateStepBtn, { backgroundColor: colors.surface }]}
                accessibilityLabel="Next day"
              >
                <Ionicons name="chevron-forward" size={16} color={colors.text} />
              </Pressable>
            </View>
            <View style={styles.dateQuickRow}>
              {[
                { label: 'Today', value: today },
                { label: 'Yesterday', value: yesterday },
              ].map((q) => {
                const active = date === q.value;
                return (
                  <Pressable
                    key={q.label}
                    onPress={() => setDate(q.value)}
                    style={[
                      styles.quickChip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surface,
                        borderColor: active ? colors.primary : 'transparent',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.quickChipText,
                        { color: active ? colors.primary : colors.textSecondary },
                      ]}
                    >
                      {q.label}
                    </Text>
                  </Pressable>
                );
              })}
              {isValidDateISO(date) && (
                <Text style={[styles.datePretty, { color: colors.textMuted }]}>
                  {formatDateHeading(date)}
                </Text>
              )}
            </View>

            {/* Payment Method */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Payment Method</Text>
            <View style={styles.paymentRow}>
              {PAYMENT_METHODS.map((pm) => {
                const active = paymentMethod === pm.id;
                return (
                  <Pressable
                    key={pm.id}
                    onPress={() => setPaymentMethod(pm.id)}
                    style={[
                      styles.paymentChip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surface,
                        borderColor: active ? colors.primary : 'transparent',
                      },
                    ]}
                  >
                    <Ionicons
                      name={pm.icon}
                      size={15}
                      color={active ? colors.primary : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.paymentLabel,
                        {
                          color: active ? colors.primary : colors.textSecondary,
                          fontWeight: active ? '700' : '500',
                        },
                      ]}
                    >
                      {pm.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Note */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Note (optional)</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="e.g. Weekly groceries, coffee, salary"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Transaction note"
              style={[
                styles.noteInput,
                { backgroundColor: colors.surface, color: colors.text },
              ]}
            />

            {/* Actions */}
            <View style={styles.actions}>
              {initialTransaction && !confirmDelete && (
                <Pressable
                  onPress={() => setConfirmDelete(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Delete transaction"
                  style={[styles.deleteBtn, { backgroundColor: colors.dangerSoft }]}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              )}

              {initialTransaction && confirmDelete ? (
                <View style={styles.confirmRow}>
                  <Pressable
                    onPress={() => setConfirmDelete(false)}
                    style={[styles.secondaryBtn, { backgroundColor: colors.surface, flex: 1 }]}
                  >
                    <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      onDelete(initialTransaction.id);
                      onClose();
                    }}
                    style={[styles.saveBtn, { backgroundColor: colors.danger, flex: 1 }]}
                  >
                    <Text style={[styles.saveBtnText, { color: '#FFFFFF' }]}>Confirm Delete</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={handleSave}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.saveBtn,
                    {
                      flex: 1,
                      backgroundColor: pressed ? colors.primaryPressed : colors.primary,
                    },
                  ]}
                >
                  <Text style={[styles.saveBtnText, { color: colors.primaryInk }]}>
                    {initialTransaction ? 'Save Changes' : `Add ${type === 'income' ? 'Income' : 'Expense'}`}
                  </Text>
                </Pressable>
              )}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 1,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingBottom: Platform.OS === 'ios' ? 28 : 18,
    zIndex: 2,
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 2,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: RADII.md,
    gap: 4,
    marginBottom: 14,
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
  segmentText: {
    fontSize: 14,
  },
  amountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  currencyPrefix: {
    fontSize: 22,
    fontWeight: '600',
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.8,
    paddingVertical: 0,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 6,
  },
  sectionLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 16,
    marginBottom: 8,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 11,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  catLabel: {
    fontSize: 13,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateStepBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateInput: {
    flex: 1,
    height: 40,
    borderRadius: RADII.sm,
    textAlign: 'center',
    fontSize: 14.5,
    fontWeight: '600',
  },
  dateQuickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  quickChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  datePretty: {
    marginLeft: 'auto',
    fontSize: 12.5,
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  paymentChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: RADII.sm,
    borderWidth: 1,
  },
  paymentLabel: {
    fontSize: 12.5,
  },
  noteInput: {
    borderRadius: RADII.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
  },
  confirmRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  deleteBtn: {
    width: 48,
    height: 48,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    height: 48,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  saveBtn: {
    height: 48,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 15.5,
    fontWeight: '700',
  },
});
