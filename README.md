# FinTrack — Personal Finance Tracker

<p align="center">
  <img src="assets/icon.png" width="120" alt="FinTrack Logo" />
</p>

<p align="center">
  <strong>Track your money. Understand your habits. Stay in control.</strong>
</p>

<p align="center">
  A beautiful, privacy-first personal finance app for iOS and Android — built with React Native (Expo).
  All data stays on your device. No account. No cloud.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-iOS%20%7C%20Android-blue?logo=expo" />
  <img src="https://img.shields.io/badge/Expo-SDK%2054-black?logo=expo" />
  <img src="https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript" />
  <img src="https://img.shields.io/badge/Currency-INR%20%E2%82%B9-green" />
  <img src="https://img.shields.io/badge/License-MIT-yellow" />
</p>

---

## Features

### Core Finance Tracking
- **Expense Logging** — Record expenses with amount, category, date, payee, and optional note
- **Income Tracking** — Log income from Salary, Freelance, Business, Investment, or Other sources
- **Receipt Attachments** — Attach receipt photos from camera or gallery to any expense
- **Edit & Delete** — Swipe to edit or delete any transaction

### Budgeting
- **Monthly Budget** — Set a monthly spending limit with a progress bar on the Dashboard
- **Category Budgets** — Per-category spending limits with visual progress indicators in Analytics
- **Budget Streak** — Track consecutive days you stayed under your daily budget

### Analytics & Insights
- **Dashboard Overview** — Monthly total, net balance (income – expenses), and spending breakdown
- **Pie Chart Breakdown** — Visual category distribution with an interactive legend
- **Year in Review** — 12-month bar chart, top category, total spend, and best/worst month
- **Spending Insights** — Daily average, top spending day of week, month-over-month change

### Recurring Expenses
- **Auto-recurring Templates** — Set daily, weekly, or monthly recurring expenses
- **Auto-processing** — Recurring expenses are logged automatically on app open
- **Manage Templates** — Toggle active/inactive or delete from Settings

### Categories
- **9 Built-in Categories** — Food & Dining, Transport, Bills & Utilities, Shopping, Entertainment, Health, Education, Subscriptions, Other
- **Custom Categories** — Create categories with custom name, icon (25 presets), and color (12 presets)
- **Category Reordering** — Drag to reorder categories in pickers and filters

### Data Management
- **CSV Export** — Export any date range as a CSV file
- **PDF Report** — Generate formatted monthly PDF reports with category breakdown and transaction list
- **JSON Backup** — Full data backup to JSON; restore from backup file
- **Search & Filter** — Filter by This Week / This Month / All Time + category; full-text search

### Security & Privacy
- **App Lock** — Require Face ID / Touch ID or 4-digit PIN to open the app
- **Auto-lock on Background** — App locks automatically when sent to background
- **Local Storage Only** — All data stored with AsyncStorage on-device; no server, no account

### UX Polish
- **Dark Mode** — Full dark/light/system theme support
- **Quick Add Shortcut** — iOS/Android home screen shortcut to instantly add an expense
- **Animated FAB** — Spring-animated floating action button
- **Swipe Actions** — Swipe left/right on transaction list items to delete or edit
- **Smooth Navigation** — Modal sheets for Add/Edit, slide transitions for detail screens

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo SDK 54 |
| Language | TypeScript 5.9 |
| State Management | Zustand 5 + AsyncStorage |
| Navigation | React Navigation 7 (Native Stack + Bottom Tabs) |
| Charts | victory-native 36 (SVG, Expo Go compatible) |
| Styling | NativeWind v4 + Tailwind CSS 3 |
| Icons | @expo/vector-icons (Ionicons) |
| Dates | date-fns 4 |
| Security | expo-secure-store + expo-local-authentication |
| File I/O | expo-file-system (legacy API) |
| PDF | expo-print |
| Sharing | expo-sharing |
| Quick Actions | expo-quick-actions |
| Image Picker | expo-image-picker |

---

## Project Structure

```
FinTrack/
├── App.tsx                        # Root component, hydration, lock logic
├── index.ts                       # Expo entry point
├── app.json                       # Expo config (icons, plugins, permissions)
├── babel.config.js                # NativeWind + Reanimated setup
├── metro.config.js                # NativeWind Metro setup
├── tailwind.config.js             # Tailwind theme config
├── global.css                     # Tailwind base/utilities
├── assets/                        # App icons, splash screen
└── src/
    ├── types/
    │   └── index.ts               # All TypeScript interfaces & types
    ├── store/
    │   ├── asyncStorage.ts        # Zustand AsyncStorage adapter
    │   ├── expenseStore.ts        # Expenses + Income CRUD & selectors
    │   ├── themeStore.ts          # Theme, budgets, app lock settings
    │   ├── recurringStore.ts      # Recurring expense templates
    │   └── categoryStore.ts       # Custom categories & ordering
    ├── navigation/
    │   ├── RootNavigator.tsx      # Stack navigator (wraps tabs)
    │   ├── TabNavigator.tsx       # Bottom tab navigator
    │   └── navigationRef.ts      # Imperative navigation ref
    ├── screens/
    │   ├── Dashboard.tsx          # Home screen with overview
    │   ├── Transactions.tsx       # Filterable transaction list
    │   ├── Analytics.tsx          # Charts, insights, category budgets
    │   ├── Settings.tsx           # All settings, export, security
    │   ├── AddExpense.tsx         # Add expense or income (modal)
    │   ├── EditExpense.tsx        # Edit existing expense (modal)
    │   ├── CategoryDetail.tsx     # Per-category transaction drilldown
    │   └── YearInReview.tsx       # Annual spending summary (modal)
    ├── components/
    │   ├── ui/
    │   │   ├── Button.tsx         # Primary / Ghost / Danger button
    │   │   └── Card.tsx           # Themed card container
    │   ├── AmountInput.tsx        # Large ₹ amount input field
    │   ├── BudgetProgressBar.tsx  # Monthly budget progress
    │   ├── CategoryBreakdownCard.tsx
    │   ├── CategoryBudgetRow.tsx  # Per-category budget row
    │   ├── CategoryPicker.tsx     # Horizontal scrollable category chips
    │   ├── CategoryPieChart.tsx   # victory-native donut chart
    │   ├── ChartLegend.tsx        # Pie chart legend rows
    │   ├── ConfirmationDialog.tsx # Delete confirmation modal
    │   ├── DateRangePicker.tsx    # Start/end date picker
    │   ├── FAB.tsx                # Spring-animated floating button
    │   ├── FilterBar.tsx          # Time + category filter chips
    │   ├── LockScreen.tsx         # Biometric/PIN lock screen
    │   ├── MonthlyTotalCard.tsx   # Total spend card with trend
    │   ├── PinPad.tsx             # 4-digit PIN numpad with shake
    │   ├── RecentTransactionItem.tsx
    │   ├── ReceiptPicker.tsx      # Camera/gallery receipt picker
    │   ├── SpendingInsightsCard.tsx
    │   ├── ThemeToggle.tsx        # Light/Auto/Dark segmented toggle
    │   └── TransactionListItem.tsx # Swipeable transaction row
    ├── hooks/
    │   ├── useFilteredTransactions.ts
    │   └── useSpendingInsights.ts
    └── utils/
        ├── calculations.ts
        ├── categories.ts          # Category meta + custom category sync
        ├── csvExport.ts           # CSV file generation & sharing
        ├── formatters.ts          # Currency, date formatting (INR)
        ├── incomeSources.ts       # Income source metadata
        ├── pdfReport.ts           # HTML → PDF monthly report
        └── recurringUtils.ts     # Process overdue recurring expenses
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+
- **npm** or **yarn**
- **Expo Go** app on your iOS or Android device

### Installation

```bash
# Clone the repository
git clone https://github.com/jnaneshshetty/FinTrack.git
cd FinTrack

# Install dependencies
npm install

# Start the development server
npx expo start
```

Scan the QR code with **Expo Go** (iOS) or the **Expo Go** app (Android).

### Running on Simulator / Emulator

```bash
# iOS Simulator (requires macOS + Xcode)
npx expo start --ios

# Android Emulator
npx expo start --android
```

### Production Build (EAS Build)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo account
eas login

# Build for Android (APK for internal testing)
eas build --platform android --profile preview

# Build for iOS
eas build --platform ios --profile production
```

---

## Configuration

### App Config (`app.json`)

| Field | Value |
|---|---|
| Bundle ID (iOS) | `com.astravedalabs.fintrack` |
| Package (Android) | `com.astravedalabs.fintrack` |
| Orientation | Portrait |
| New Architecture | Enabled |
| UI Style | Automatic (follows system theme) |

### Environment

No environment variables required. The app is fully local.

---

## Key Architectural Decisions

### Why AsyncStorage (not MMKV)?
AsyncStorage works with **Expo Go** without a native build. MMKV requires a custom dev client. This keeps the development loop fast.

### Why Zustand (not Redux)?
Zustand's minimal API reduces boilerplate. The persist middleware with AsyncStorage gives automatic hydration. Computed selectors are functions on the store rather than derived state, keeping the store flat and fast.

### Stack-wraps-Tabs navigation
`AddExpense`, `EditExpense`, `CategoryDetail`, and `YearInReview` are native stack screens that render as modal sheets above the tab bar. This allows them to obscure the tab bar naturally, which is the correct iOS modal pattern.

### Module-level category sync
`categories.ts` holds module-level `_custom` and `_order` variables that are synced from the `categoryStore` Zustand store after hydration (in `App.tsx`). This avoids passing the store as a prop through every component and lets `getCategoryMeta()` and `getAllCategoryKeys()` work as simple synchronous functions.

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## About

Built by **Astraveda Labs** · [GitHub](https://github.com/jnaneshshetty)

> FinTrack stores all your data locally on your device. No account is required, no data is sent to any server.
