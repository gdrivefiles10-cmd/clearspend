# ClearSpend — Budgets & Expenses Tracker

A cross-platform **iOS, Android, and Web** personal finance app built with **React Native + Expo (TypeScript)**, offline-first local storage (`AsyncStorage`), interactive SVG charts, and CSV backup/restore.

## Features

- **Overview**: Net balance hero card, income vs. expense summary, monthly budget usage bar, over-budget alerts, top spending categories, and recent activity.
- **Activity**: Chronological transaction ledger grouped by day with instant search, type filter (`All`, `Expenses`, `Income`), category filter chips, and tap-to-edit/delete.
- **Quick Add / Edit Modal (`+`)**: Expense/income toggle, large amount input, 12 expense & 6 income categories with icons, date stepper with `Today`/`Yesterday` chips, payment method selector (`Cash`, `Card`, `Bank`, `Wallet`), and notes.
- **Budgets**: Monthly circular progress ring, color-coded category progress bars (on track → ≥80% warning → exceeded alert), add/edit/remove limits, and unbudgeted spending prompts.
- **Insights**: Interactive SVG spending donut chart (tap slices or legend rows to inspect), 6-month cashflow grouped bar chart (tap any month to switch), KPI cards (savings rate, daily average, top category), and monthly highlights.
- **CSV Backup & Restore**: Export all transactions or the selected month as RFC-4180 CSV (`id,date,type,category,category_id,amount,payment_method,note`). Import via file picker or pasted CSV with validation and duplicate detection.
- **Settings**: Multi-currency selector (**PKR** default, plus `USD`, `EUR`, `GBP`, `AED`, `SAR`, `INR`, `CAD`), Light & Dark mode, load sample data, or clear local data.

## Running the App

```bash
cd clearspend
npm install

# Start Expo dev server (scan QR with Expo Go on iOS/Android)
npm start

# Run specifically on a platform
npm run ios
npm run android
npm run web
```

## Production Web Build

```bash
npx tsc --noEmit
npx expo export --platform web --output-dir dist
```

## Project Structure

- `App.tsx` — App shell, header, month switcher, tab router, toast banner, and modals
- `src/store/AppStore.tsx` — React context + `AsyncStorage` persistence
- `src/theme/` — Light & Dark color tokens and `ThemeProvider`
- `src/constants/` — Categories, payment methods, currency presets (`PKR` default), and relative-date sample data
- `src/utils/` — Date helpers, RFC-4180 CSV parser/generator, analytics & insights engine, and cross-platform file export/import
- `src/components/` — SVG `DonutChart`, `CashflowBarChart`, `ProgressRing`, `BottomNav`, `MonthSwitcher`, `TransactionRow`, and modals
- `src/screens/` — `OverviewScreen`, `TransactionsScreen`, `BudgetsScreen`, `InsightsScreen`
