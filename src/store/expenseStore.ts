import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { parseISO, isWithinInterval, getMonth, getYear } from 'date-fns';
import * as Crypto from 'expo-crypto';
import { Expense, Income, ExpenseState, CategoryBreakdown } from '../types';
import { asyncStateStorage } from './asyncStorage';

const generateId = (): string => Crypto.randomUUID();

export const useExpenseStore = create<ExpenseState>()(
  persist(
    (set, get) => ({
      expenses: [],

      addExpense: (expenseData) => {
        const newExpense: Expense = {
          ...expenseData,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          expenses: [newExpense, ...state.expenses],
        }));
      },

      deleteExpense: (id) => {
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
        }));
      },

      updateExpense: (id, updates) => {
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === id ? { ...e, ...updates } : e
          ),
        }));
      },

      getExpensesByMonth: (year, month) => {
        return get().expenses.filter((e) => {
          const date = parseISO(e.date);
          return getYear(date) === year && getMonth(date) === month;
        });
      },

      getExpensesByDateRange: (startDate, endDate) => {
        const start = parseISO(startDate);
        const end = parseISO(endDate);
        return get().expenses.filter((e) => {
          const date = parseISO(e.date);
          return isWithinInterval(date, { start, end });
        });
      },

      getTotalForMonth: (year, month) => {
        return get()
          .getExpensesByMonth(year, month)
          .reduce((sum, e) => sum + e.amount, 0);
      },

      getCategoryBreakdown: (year, month) => {
        const monthExpenses = get().getExpensesByMonth(year, month);
        const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

        const grouped = monthExpenses.reduce(
          (acc, e) => {
            acc[e.category] = (acc[e.category] || 0) + e.amount;
            return acc;
          },
          {} as Record<string, number>
        );

        return Object.entries(grouped)
          .map(([category, categoryTotal]) => ({
            category,
            total: categoryTotal,
            percentage: total > 0 ? (categoryTotal / total) * 100 : 0,
            count: monthExpenses.filter((e) => e.category === category).length,
          }))
          .sort((a, b) => b.total - a.total);
      },

      getRecentExpenses: (count) => {
        return [...get().expenses]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
          .slice(0, count);
      },

      restoreExpenses: (expenses) => {
        set({ expenses });
      },

      incomes: [],

      addIncome: (incomeData) => {
        const newIncome: Income = {
          ...incomeData,
          id: Crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          incomes: [newIncome, ...state.incomes],
        }));
      },

      deleteIncome: (id) => {
        set((state) => ({
          incomes: state.incomes.filter((i) => i.id !== id),
        }));
      },

      getIncomeForMonth: (year, month) => {
        return get().incomes
          .filter((i) => {
            const date = parseISO(i.date);
            return getYear(date) === year && getMonth(date) === month;
          })
          .reduce((sum, i) => sum + i.amount, 0);
      },
    }),
    {
      name: 'expenses',
      storage: createJSONStorage(() => asyncStateStorage),
    }
  )
);
