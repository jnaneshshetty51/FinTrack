// --- Core Data Model ---
export interface Expense {
  id: string;
  amount: number;
  category: CategoryKey;
  note?: string;
  payee?: string;
  receiptUri?: string;
  date: string;       // "yyyy-MM-dd"
  createdAt: string;  // full ISO 8601
}

// --- Category System ---
// string type allows both built-in keys and custom category keys (custom_*)
export type CategoryKey = string;

export interface CategoryMeta {
  key: string;
  label: string;
  iconName: string;  // Ionicons name
  hexColor: string;
}

// --- Custom Category Store ---
export interface CustomCategoryState {
  customCategories: CategoryMeta[];
  categoryOrder: string[];
  addCustomCategory: (cat: Omit<CategoryMeta, 'key'>) => string;
  updateCustomCategory: (key: string, updates: Partial<Pick<CategoryMeta, 'label' | 'iconName' | 'hexColor'>>) => void;
  deleteCustomCategory: (key: string) => void;
  setCategoryOrder: (order: string[]) => void;
}

// --- Income Types ---
export type IncomeSource = 'salary' | 'freelance' | 'business' | 'investment' | 'other_income';

export interface IncomeMeta {
  key: IncomeSource;
  label: string;
  iconName: string;
  hexColor: string;
}

export interface Income {
  id: string;
  amount: number;
  source: IncomeSource;
  note?: string;
  date: string;       // "yyyy-MM-dd"
  createdAt: string;  // full ISO 8601
}

// --- Recurring Types ---
export type RecurringFrequency = 'daily' | 'weekly' | 'monthly';

export interface RecurringTemplate {
  id: string;
  amount: number;
  category: CategoryKey;
  note?: string;
  frequency: RecurringFrequency;
  nextDue: string;   // "yyyy-MM-dd"
  active: boolean;
  createdAt: string;
}

export interface RecurringState {
  templates: RecurringTemplate[];
  addTemplate: (t: Omit<RecurringTemplate, 'id' | 'createdAt'>) => void;
  deleteTemplate: (id: string) => void;
  toggleTemplate: (id: string) => void;
  bumpNextDue: (id: string, newNextDue: string) => void;
}

// --- Store Types ---
export interface CategoryBreakdown {
  category: CategoryKey;
  total: number;
  percentage: number;
  count: number;
}

export interface ExpenseState {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  deleteExpense: (id: string) => void;
  updateExpense: (id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>) => void;
  getExpensesByMonth: (year: number, month: number) => Expense[];
  getExpensesByDateRange: (startDate: string, endDate: string) => Expense[];
  getTotalForMonth: (year: number, month: number) => number;
  getCategoryBreakdown: (year: number, month: number) => CategoryBreakdown[];
  getRecentExpenses: (count: number) => Expense[];
  restoreExpenses: (expenses: Expense[]) => void;
  // Income
  incomes: Income[];
  addIncome: (income: Omit<Income, 'id' | 'createdAt'>) => void;
  deleteIncome: (id: string) => void;
  getIncomeForMonth: (year: number, month: number) => number;
}

export interface ThemeState {
  colorScheme: 'light' | 'dark' | 'system';
  setColorScheme: (scheme: 'light' | 'dark' | 'system') => void;
  monthlyBudget: number | null;
  setMonthlyBudget: (budget: number | null) => void;
  categoryBudgets: Partial<Record<string, number>>;
  setCategoryBudget: (category: string, amount: number | null) => void;
  appLockEnabled: boolean;
  appLockType: 'biometric' | 'pin';
  setAppLockEnabled: (enabled: boolean) => void;
  setAppLockType: (type: 'biometric' | 'pin') => void;
}

// --- Filter Types ---
export interface TransactionFilter {
  startDate: string | null;
  endDate: string | null;
  category: CategoryKey | null;
}

// --- Navigation Types ---
export type RootStackParamList = {
  MainTabs: { screen: keyof TabParamList } | undefined;
  AddExpense: { defaultDate?: string } | undefined;
  EditExpense: { expenseId: string };
  CategoryDetail: { category: CategoryKey; month: number; year: number };
  YearInReview: { year?: number } | undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  Transactions: undefined;
  Analytics: undefined;
  Settings: undefined;
};
