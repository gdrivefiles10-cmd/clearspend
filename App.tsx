import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TabKey, Transaction, TransactionType } from './src/types';
import { AppStoreProvider, useAppStore } from './src/store/AppStore';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import {
  computeCashflowTrend,
  computeMonthlySummary,
  generateInsights,
} from './src/utils/analytics';
import { getMonthKey, shiftMonthKey } from './src/utils/date';
import { MonthSwitcher } from './src/components/MonthSwitcher';
import { BottomNav } from './src/components/BottomNav';
import { TransactionModal } from './src/components/TransactionModal';
import { BudgetModal } from './src/components/BudgetModal';
import { SettingsModal } from './src/components/SettingsModal';
import { CsvModal, type CsvModalMode } from './src/components/CsvModal';
import { OverviewScreen } from './src/screens/OverviewScreen';
import { TransactionsScreen } from './src/screens/TransactionsScreen';
import { BudgetsScreen } from './src/screens/BudgetsScreen';
import { InsightsScreen } from './src/screens/InsightsScreen';
import { RADII } from './src/theme/tokens';

const TAB_TITLES: Record<TabKey, string> = {
  overview: 'ClearSpend',
  activity: 'Activity',
  budgets: 'Budgets',
  insights: 'Insights',
};

function ClearSpendShell() {
  const {
    hydrated,
    transactions,
    settings,
    selectedMonth,
    setSelectedMonth,
    getBudgetMapForMonth,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    importTransactions,
    setCategoryBudget,
    removeCategoryBudget,
    copyPreviousMonthBudgets,
    setCurrency,
    setThemeMode,
    resetDemoData,
    clearAllData,
  } = useAppStore();
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWideWeb = Platform.OS === 'web' && width >= 540;

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [newTxType, setNewTxType] = useState<TransactionType>('expense');

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudgetCatId, setEditingBudgetCatId] = useState<string | null>(null);
  const [editingBudgetLimit, setEditingBudgetLimit] = useState(0);
  const [editingBudgetSpent, setEditingBudgetSpent] = useState(0);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvMode, setCsvMode] = useState<CsvModalMode>('export');

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const currentBudgetMap = useMemo(
    () => getBudgetMapForMonth(selectedMonth),
    [getBudgetMapForMonth, selectedMonth]
  );

  const prevMonthKey = useMemo(() => shiftMonthKey(selectedMonth, -1), [selectedMonth]);
  const prevBudgetMap = useMemo(
    () => getBudgetMapForMonth(prevMonthKey),
    [getBudgetMapForMonth, prevMonthKey]
  );

  const currentSummary = useMemo(
    () => computeMonthlySummary(transactions, selectedMonth, currentBudgetMap),
    [transactions, selectedMonth, currentBudgetMap]
  );

  const prevSummary = useMemo(
    () => computeMonthlySummary(transactions, prevMonthKey, prevBudgetMap),
    [transactions, prevMonthKey, prevBudgetMap]
  );

  const cashflowTrend = useMemo(
    () => computeCashflowTrend(transactions, selectedMonth, 6),
    [transactions, selectedMonth]
  );

  const insights = useMemo(
    () => generateInsights(currentSummary, prevSummary, settings.currency),
    [currentSummary, prevSummary, settings.currency]
  );

  const recentTransactions = useMemo(
    () =>
      transactions
        .filter((tx) => getMonthKey(tx.date) === selectedMonth)
        .sort((a, b) => {
          if (a.date !== b.date) return b.date.localeCompare(a.date);
          return b.createdAt.localeCompare(a.createdAt);
        })
        .slice(0, 6),
    [transactions, selectedMonth]
  );

  const handleOpenNewTx = (type: TransactionType = 'expense') => {
    setEditingTx(null);
    setNewTxType(type);
    setTxModalOpen(true);
  };

  const handleEditTx = (tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const handleSaveTx = (txData: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => {
    if (existingId && editingTx) {
      updateTransaction({ ...editingTx, ...txData });
      showToast('Transaction updated');
    } else {
      addTransaction(txData);
      const txMonth = getMonthKey(txData.date);
      if (txMonth !== selectedMonth) {
        setSelectedMonth(txMonth);
      }
      showToast(txData.type === 'income' ? 'Income added' : 'Expense added');
    }
  };

  const handleDeleteTx = (id: string) => {
    deleteTransaction(id);
    showToast('Transaction deleted');
  };

  const handleOpenAddBudget = () => {
    setEditingBudgetCatId(null);
    setEditingBudgetLimit(0);
    setEditingBudgetSpent(0);
    setBudgetModalOpen(true);
  };

  const handleOpenEditBudget = (categoryId: string, limit: number, spent: number) => {
    setEditingBudgetCatId(categoryId);
    setEditingBudgetLimit(limit);
    setEditingBudgetSpent(spent);
    setBudgetModalOpen(true);
  };

  if (!hydrated) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.outer, { backgroundColor: isWideWeb ? colors.backdrop : colors.bg }]}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />

      <View
        style={[
          styles.frame,
          {
            backgroundColor: colors.bg,
            borderColor: isWideWeb ? colors.border : 'transparent',
            borderWidth: isWideWeb ? 1 : 0,
          },
          isWideWeb && styles.webFrameShadow,
        ]}
      >
        {/* Top Header */}
        <View
          style={[
            styles.header,
            {
              paddingTop: isWideWeb ? 16 : Math.max(insets.top, 12),
            },
          ]}
        >
          <View style={styles.headerTop}>
            <View style={styles.brandWrap}>
              {activeTab === 'overview' && (
                <View style={[styles.logoMark, { backgroundColor: colors.primary }]}>
                  <Ionicons name="wallet" size={14} color={colors.primaryInk} />
                </View>
              )}
              <Text style={[styles.screenTitle, { color: colors.text }]}>
                {TAB_TITLES[activeTab]}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                onPress={() => setSettingsOpen(true)}
                style={({ pressed }) => [
                  styles.iconBtn,
                  {
                    backgroundColor: pressed ? colors.surfaceAlt : colors.card,
                    borderColor: colors.border,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Open settings"
              >
                <Text style={[styles.currencyTag, { color: colors.textSecondary }]}>
                  {settings.currency}
                </Text>
                <Ionicons name="options-outline" size={17} color={colors.text} />
              </Pressable>
            </View>
          </View>

          <View style={styles.monthRow}>
            <MonthSwitcher monthKey={selectedMonth} onChange={setSelectedMonth} />
          </View>
        </View>

        {/* Active Screen */}
        <View style={styles.content}>
          {activeTab === 'overview' && (
            <OverviewScreen
              summary={currentSummary}
              recentTransactions={recentTransactions}
              currency={settings.currency}
              onEditTransaction={handleEditTx}
              onQuickAdd={handleOpenNewTx}
              onNavigateTab={setActiveTab}
            />
          )}
          {activeTab === 'activity' && (
            <TransactionsScreen
              transactions={transactions}
              selectedMonth={selectedMonth}
              currency={settings.currency}
              onEditTransaction={handleEditTx}
              onOpenCsvExport={() => {
                setCsvMode('export');
                setCsvModalOpen(true);
              }}
            />
          )}
          {activeTab === 'budgets' && (
            <BudgetsScreen
              summary={currentSummary}
              currency={settings.currency}
              onAddBudget={handleOpenAddBudget}
              onEditBudget={handleOpenEditBudget}
              onCopyPrevious={() => {
                const ok = copyPreviousMonthBudgets(selectedMonth);
                showToast(ok ? 'Loaded default budgets' : 'No previous budgets found');
              }}
            />
          )}
          {activeTab === 'insights' && (
            <InsightsScreen
              summary={currentSummary}
              cashflowTrend={cashflowTrend}
              insights={insights}
              currency={settings.currency}
              selectedMonth={selectedMonth}
              onSelectMonth={setSelectedMonth}
            />
          )}
        </View>

        {/* Toast feedback */}
        {toast && (
          <View
            pointerEvents="none"
            style={[styles.toastWrap, { bottom: Math.max(insets.bottom, 10) + 78 }]}
          >
            <View style={[styles.toast, { backgroundColor: colors.heroBg }]}>
              <Ionicons name="checkmark-circle" size={16} color="#4ADE80" />
              <Text style={styles.toastText}>{toast}</Text>
            </View>
          </View>
        )}

        {/* Bottom Navigation */}
        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onAddPress={() => handleOpenNewTx('expense')}
          bottomInset={insets.bottom}
        />
      </View>

      {/* Modals */}
      <TransactionModal
        visible={txModalOpen}
        currency={settings.currency}
        defaultMonthKey={selectedMonth}
        initialTransaction={editingTx}
        initialType={newTxType}
        onClose={() => setTxModalOpen(false)}
        onSave={handleSaveTx}
        onDelete={handleDeleteTx}
      />

      <BudgetModal
        visible={budgetModalOpen}
        monthKey={selectedMonth}
        currency={settings.currency}
        initialCategoryId={editingBudgetCatId}
        currentLimit={editingBudgetLimit}
        currentSpent={editingBudgetSpent}
        existingBudgetIds={Object.keys(currentBudgetMap)}
        onClose={() => setBudgetModalOpen(false)}
        onSave={(catId, limit) => {
          setCategoryBudget(selectedMonth, catId, limit);
          showToast('Budget saved');
        }}
        onRemove={(catId) => {
          removeCategoryBudget(selectedMonth, catId);
          showToast('Budget removed');
        }}
      />

      <SettingsModal
        visible={settingsOpen}
        currency={settings.currency}
        themeMode={settings.themeMode}
        transactionCount={transactions.length}
        onClose={() => setSettingsOpen(false)}
        onSelectCurrency={(cur) => {
          setCurrency(cur);
          showToast(`Currency set to ${cur}`);
        }}
        onSelectTheme={setThemeMode}
        onOpenExportCsv={() => {
          setCsvMode('export');
          setCsvModalOpen(true);
        }}
        onOpenImportCsv={() => {
          setCsvMode('import');
          setCsvModalOpen(true);
        }}
        onResetDemo={() => {
          resetDemoData();
          showToast('Sample data restored');
        }}
        onClearAll={() => {
          clearAllData();
          showToast('All local data cleared');
        }}
      />

      <CsvModal
        visible={csvModalOpen}
        mode={csvMode}
        transactions={transactions}
        selectedMonth={selectedMonth}
        onClose={() => setCsvModalOpen(false)}
        onImport={(imported) => {
          importTransactions(imported);
          showToast(`Imported ${imported.length} transactions`);
        }}
      />
    </View>
  );
}

function ThemedRoot() {
  const { settings } = useAppStore();
  return (
    <ThemeProvider mode={settings.themeMode}>
      <ClearSpendShell />
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <ThemedRoot />
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    overflow: 'hidden',
  },
  webFrameShadow: {
    marginVertical: 14,
    borderRadius: 28,
    maxHeight: 920,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.12,
    shadowRadius: 36,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoMark: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenTitle: {
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    height: 36,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  currencyTag: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
  },
  toastWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 40,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  toastText: {
    color: '#F4F7F5',
    fontSize: 13,
    fontWeight: '600',
  },
});
