import React, { useEffect, useState } from 'react';
import {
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
import type { Transaction } from '../types';
import { generateTransactionsCsv, parseTransactionsCsv, type CsvParseResult } from '../utils/csv';
import { copyTextCrossPlatform, exportCsvFile, pickAndReadCsvFile } from '../utils/fileIo';
import { getMonthKey, getTodayISO } from '../utils/date';
import { useTheme } from '../theme/ThemeContext';
import { RADII } from '../theme/tokens';

export type CsvModalMode = 'export' | 'import';

interface Props {
  visible: boolean;
  mode: CsvModalMode;
  transactions: Transaction[];
  selectedMonth: string;
  onClose: () => void;
  onImport: (txs: Transaction[]) => void;
}

export function CsvModal({
  visible,
  mode,
  transactions,
  selectedMonth,
  onClose,
  onImport,
}: Props) {
  const { colors } = useTheme();
  const [scope, setScope] = useState<'all' | 'month'>('all');
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [preview, setPreview] = useState<CsvParseResult | null>(null);

  useEffect(() => {
    if (!visible) return;
    setFeedback(null);
    setPasteText('');
    setPreview(null);
  }, [visible, mode]);

  const scopedTx =
    scope === 'all'
      ? transactions
      : transactions.filter((tx) => getMonthKey(tx.date) === selectedMonth);

  const generatedCsv = generateTransactionsCsv(scopedTx);

  const handleDownloadExport = async () => {
    const suffix = scope === 'all' ? 'all' : selectedMonth;
    const filename = `clearspend_${suffix}_${getTodayISO()}.csv`;
    const res = await exportCsvFile(filename, generatedCsv);
    setFeedback({ tone: 'ok', text: res.message });
  };

  const handleCopy = async () => {
    const ok = await copyTextCrossPlatform(generatedCsv);
    setFeedback(
      ok
        ? { tone: 'ok', text: 'CSV copied to clipboard.' }
        : { tone: 'err', text: 'Select the preview text below to copy manually.' }
    );
  };

  const handlePickFile = async () => {
    setFeedback(null);
    const picked = await pickAndReadCsvFile();
    if (picked.canceled) return;
    if (picked.error || !picked.content) {
      setFeedback({ tone: 'err', text: picked.error ?? 'Could not read CSV file.' });
      return;
    }
    setPasteText(picked.content);
    const result = parseTransactionsCsv(picked.content, transactions);
    setPreview(result);
    if (result.transactions.length === 0) {
      setFeedback({
        tone: 'err',
        text: result.duplicates > 0
          ? `All ${result.duplicates} rows already exist in your ledger.`
          : result.errors[0] ?? 'No valid transactions found.',
      });
    } else {
      setFeedback({
        tone: 'ok',
        text: `Loaded ${picked.filename ?? 'CSV'} — ready to import ${result.transactions.length} rows.`,
      });
    }
  };

  const handleAnalyzePaste = () => {
    if (!pasteText.trim()) {
      setFeedback({ tone: 'err', text: 'Choose a CSV file or paste CSV rows first.' });
      return;
    }
    const result = parseTransactionsCsv(pasteText, transactions);
    setPreview(result);
    if (result.transactions.length === 0) {
      setFeedback({
        tone: 'err',
        text: result.duplicates > 0
          ? `All ${result.duplicates} rows are already imported.`
          : result.errors[0] ?? 'No valid transactions found.',
      });
    } else {
      setFeedback({
        tone: 'ok',
        text: `Found ${result.transactions.length} new ${result.transactions.length === 1 ? 'transaction' : 'transactions'}.`,
      });
    }
  };

  const handleConfirmImport = () => {
    if (!preview || preview.transactions.length === 0) return;
    onImport(preview.transactions);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={Platform.OS === 'web' ? 'none' : 'fade'}
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: colors.surfaceAlt }]} />
          </View>

          <View style={styles.header}>
            <Text style={[styles.heading, { color: colors.text }]}>
              {mode === 'export' ? 'Export CSV Backup' : 'Import CSV Backup'}
            </Text>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.surface }]}
              accessibilityLabel="Close"
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {mode === 'export' ? (
              <>
                <View style={[styles.segmentWrap, { backgroundColor: colors.surface }]}>
                  {[
                    { key: 'all' as const, label: `All (${transactions.length})` },
                    {
                      key: 'month' as const,
                      label: `${selectedMonth} (${transactions.filter((t) => getMonthKey(t.date) === selectedMonth).length})`,
                    },
                  ].map((opt) => {
                    const active = scope === opt.key;
                    return (
                      <Pressable
                        key={opt.key}
                        onPress={() => setScope(opt.key)}
                        style={[
                          styles.segmentBtn,
                          active && { backgroundColor: colors.card },
                        ]}
                      >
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

                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  Columns: id, date, type, category, category_id, amount, payment_method, note
                </Text>

                <TextInput
                  value={generatedCsv}
                  editable={false}
                  multiline
                  style={[
                    styles.codeBox,
                    { backgroundColor: colors.surface, color: colors.textSecondary, borderColor: colors.border },
                  ]}
                />

                {feedback && (
                  <View
                    style={[
                      styles.banner,
                      { backgroundColor: feedback.tone === 'ok' ? colors.incomeSoft : colors.dangerSoft },
                    ]}
                  >
                    <Text
                      style={[
                        styles.bannerText,
                        { color: feedback.tone === 'ok' ? colors.income : colors.danger },
                      ]}
                    >
                      {feedback.text}
                    </Text>
                  </View>
                )}

                <View style={styles.btnRow}>
                  {Platform.OS === 'web' && (
                    <Pressable
                      onPress={handleCopy}
                      style={[styles.secondaryBtn, { backgroundColor: colors.surface }]}
                    >
                      <Ionicons name="copy-outline" size={16} color={colors.text} />
                      <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Copy</Text>
                    </Pressable>
                  )}
                  <Pressable
                    onPress={handleDownloadExport}
                    style={[styles.primaryBtn, { backgroundColor: colors.primary, flex: 1 }]}
                  >
                    <Ionicons
                      name={Platform.OS === 'web' ? 'download-outline' : 'share-outline'}
                      size={17}
                      color={colors.primaryInk}
                    />
                    <Text style={[styles.primaryBtnText, { color: colors.primaryInk }]}>
                      {Platform.OS === 'web' ? 'Download CSV' : 'Share / Save CSV'}
                    </Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <Pressable
                  onPress={handlePickFile}
                  style={({ pressed }) => [
                    styles.uploadCard,
                    {
                      backgroundColor: pressed ? colors.surfaceAlt : colors.primarySoft,
                      borderColor: colors.primary,
                    },
                  ]}
                >
                  <Ionicons name="cloud-upload-outline" size={24} color={colors.primary} />
                  <Text style={[styles.uploadTitle, { color: colors.primary }]}>
                    Choose CSV File
                  </Text>
                  <Text style={[styles.uploadSub, { color: colors.textSecondary }]}>
                    Supports ClearSpend backups or custom CSVs with date, type, category, amount
                  </Text>
                </Pressable>

                <Text style={[styles.orLabel, { color: colors.textMuted }]}>OR PASTE CSV ROWS</Text>

                <TextInput
                  value={pasteText}
                  onChangeText={(txt) => {
                    setPasteText(txt);
                    setPreview(null);
                  }}
                  placeholder={'date,type,category,amount,payment_method,note\n2026-12-20,expense,Groceries,4500,Card,Supermarket'}
                  placeholderTextColor={colors.textMuted}
                  multiline
                  style={[
                    styles.pasteBox,
                    { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
                  ]}
                />

                {feedback && (
                  <View
                    style={[
                      styles.banner,
                      { backgroundColor: feedback.tone === 'ok' ? colors.incomeSoft : colors.dangerSoft },
                    ]}
                  >
                    <Text
                      style={[
                        styles.bannerText,
                        { color: feedback.tone === 'ok' ? colors.income : colors.danger },
                      ]}
                    >
                      {feedback.text}
                    </Text>
                  </View>
                )}

                {preview && (
                  <View style={[styles.summaryBox, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.summaryText, { color: colors.text }]}>
                      New rows: <Text style={{ fontWeight: '700' }}>{preview.transactions.length}</Text>
                      {'  ·  '}Duplicates skipped:{' '}
                      <Text style={{ fontWeight: '700' }}>{preview.duplicates}</Text>
                      {preview.skipped > 0 ? `  ·  Invalid: ${preview.skipped}` : ''}
                    </Text>
                  </View>
                )}

                <View style={styles.btnRow}>
                  {preview && preview.transactions.length > 0 ? (
                    <Pressable
                      onPress={handleConfirmImport}
                      style={[styles.primaryBtn, { backgroundColor: colors.primary, flex: 1 }]}
                    >
                      <Ionicons name="checkmark-circle-outline" size={18} color={colors.primaryInk} />
                      <Text style={[styles.primaryBtnText, { color: colors.primaryInk }]}>
                        Import {preview.transactions.length} Transactions
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={handleAnalyzePaste}
                      style={[styles.primaryBtn, { backgroundColor: colors.primary, flex: 1 }]}
                    >
                      <Ionicons name="scan-outline" size={17} color={colors.primaryInk} />
                      <Text style={[styles.primaryBtnText, { color: colors.primaryInk }]}>
                        Preview CSV
                      </Text>
                    </Pressable>
                  )}
                </View>
              </>
            )}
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
  body: { paddingHorizontal: 20, paddingBottom: 10, gap: 12 },
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: RADII.md,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADII.sm,
    alignItems: 'center',
  },
  segmentText: { fontSize: 13.5 },
  metaText: { fontSize: 12 },
  codeBox: {
    height: 156,
    borderRadius: RADII.sm,
    borderWidth: 1,
    padding: 12,
    fontSize: 11.5,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    textAlignVertical: 'top',
  },
  uploadCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 6,
  },
  uploadTitle: { fontSize: 15, fontWeight: '700' },
  uploadSub: { fontSize: 12.5, textAlign: 'center', lineHeight: 17 },
  orLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  pasteBox: {
    height: 124,
    borderRadius: RADII.sm,
    borderWidth: 1,
    padding: 12,
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    textAlignVertical: 'top',
  },
  banner: {
    borderRadius: RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  bannerText: { fontSize: 13, fontWeight: '600' },
  summaryBox: {
    borderRadius: RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  summaryText: { fontSize: 12.5 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    height: 46,
    borderRadius: RADII.md,
  },
  secondaryBtnText: { fontSize: 14.5, fontWeight: '600' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 46,
    borderRadius: RADII.md,
    paddingHorizontal: 16,
  },
  primaryBtnText: { fontSize: 15, fontWeight: '700' },
});
