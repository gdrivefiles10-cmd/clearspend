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
import type { CurrencyCode } from '../types';
import { EXPENSE_CATEGORIES, getCategoryById } from '../constants/categories';
import { formatAmount, getCurrencyOption } from '../constants/currencies';
import { formatMonthLabel } from '../utils/date';
import { useTheme } from '../theme/ThemeContext';
import { RADII, TABULAR_NUM } from '../theme/tokens';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  visible: boolean;
  monthKey: string;
  currency: CurrencyCode;
  initialCategoryId: string | null;
  currentLimit: number;
  currentSpent: number;
  existingBudgetIds: string[];
  onClose: () => void;
  onSave: (categoryId: string, limit: number) => void;
  onRemove: (categoryId: string) => void;
}

export function BudgetModal({
  visible,
  monthKey,
  currency,
  initialCategoryId,
  currentLimit,
  currentSpent,
  existingBudgetIds,
  onClose,
  onSave,
  onRemove,
}: Props) {
  const { colors } = useTheme();
  const currencyInfo = getCurrencyOption(currency);
  const [selectedCatId, setSelectedCatId] = useState<string>('groceries');
  const [limitText, setLimitText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isEditing = initialCategoryId !== null;

  useEffect(() => {
    if (!visible) return;
    setError(null);
    if (initialCategoryId) {
      setSelectedCatId(initialCategoryId);
      setLimitText(currentLimit > 0 ? String(currentLimit) : '');
    } else {
      const firstUnbudgeted =
        EXPENSE_CATEGORIES.find((c) => !existingBudgetIds.includes(c.id)) ??
        EXPENSE_CATEGORIES[0];
      setSelectedCatId(firstUnbudgeted.id);
      setLimitText('');
    }
  }, [visible, initialCategoryId, currentLimit, existingBudgetIds]);

  const category = getCategoryById(selectedCatId);

  const handleSave = () => {
    const numeric = parseFloat(limitText.replace(/,/g, '').trim());
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter a monthly limit greater than 0.');
      return;
    }
    onSave(selectedCatId, numeric);
    onClose();
  };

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
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: colors.surfaceAlt }]} />
          </View>

          <View style={styles.header}>
            <View>
              <Text style={[styles.heading, { color: colors.text }]}>
                {isEditing ? `Edit ${category.name} Budget` : 'Add Category Budget'}
              </Text>
              <Text style={[styles.sub, { color: colors.textMuted }]}>
                {formatMonthLabel(monthKey, 'long')}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.surface }]}
              accessibilityLabel="Close"
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {!isEditing && (
              <>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Category</Text>
                <View style={styles.catGrid}>
                  {EXPENSE_CATEGORIES.map((cat) => {
                    const active = selectedCatId === cat.id;
                    const alreadySet = existingBudgetIds.includes(cat.id);
                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() => setSelectedCatId(cat.id)}
                        style={[
                          styles.catChip,
                          {
                            backgroundColor: active ? colors.primarySoft : colors.surface,
                            borderColor: active ? colors.primary : 'transparent',
                            opacity: alreadySet && !active ? 0.65 : 1,
                          },
                        ]}
                      >
                        <CategoryIcon category={cat} size={26} iconSize={14} />
                        <Text
                          style={[
                            styles.catLabel,
                            { color: active ? colors.primary : colors.text },
                          ]}
                        >
                          {cat.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            <Text style={[styles.label, { color: colors.textSecondary }]}>Monthly limit</Text>
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: colors.surface,
                  borderColor: error ? colors.danger : 'transparent',
                  borderWidth: error ? 1 : 0,
                },
              ]}
            >
              <Text style={[styles.prefix, { color: colors.textMuted }]}>{currencyInfo.symbol}</Text>
              <TextInput
                value={limitText}
                onChangeText={(txt) => {
                  setLimitText(txt.replace(/[^0-9.,]/g, ''));
                  if (error) setError(null);
                }}
                placeholder="25000"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                accessibilityLabel="Monthly budget limit"
                style={[styles.amountInput, TABULAR_NUM, { color: colors.text }]}
              />
            </View>

            {error && <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>}

            {isEditing && currentSpent > 0 && (
              <Text style={[styles.hint, { color: colors.textSecondary }]}>
                Already spent {formatAmount(currentSpent, currency)} in {category.name} this month.
              </Text>
            )}

            <View style={styles.actions}>
              {isEditing && currentLimit > 0 && (
                <Pressable
                  onPress={() => {
                    onRemove(selectedCatId);
                    onClose();
                  }}
                  style={[styles.removeBtn, { backgroundColor: colors.dangerSoft }]}
                  accessibilityLabel="Remove budget"
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              )}
              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.saveBtn,
                  {
                    backgroundColor: pressed ? colors.primaryPressed : colors.primary,
                    flex: 1,
                  },
                ]}
              >
                <Text style={[styles.saveText, { color: colors.primaryInk }]}>Save Budget</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 1 },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '85%',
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
  sub: { fontSize: 12.5, marginTop: 1 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingHorizontal: 20, paddingBottom: 10 },
  label: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 10,
    marginBottom: 8,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingLeft: 5,
    paddingRight: 10,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  catLabel: { fontSize: 12.5, fontWeight: '600' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  prefix: { fontSize: 20, fontWeight: '600' },
  amountInput: {
    flex: 1,
    fontSize: 30,
    fontWeight: '700',
    paddingVertical: 0,
  },
  error: { fontSize: 12.5, marginTop: 6 },
  hint: { fontSize: 13, marginTop: 10 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 20 },
  removeBtn: {
    width: 48,
    height: 48,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    height: 48,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { fontSize: 15.5, fontWeight: '700' },
});
