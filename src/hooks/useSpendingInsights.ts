import { useMemo } from 'react';
import {
  parseISO,
  getDay,
  getDaysInMonth,
  getDate,
  getYear,
  getMonth,
} from 'date-fns';
import { Expense } from '../types';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export interface SpendingInsights {
  dailyAvg: number;
  topDayOfWeek: { dayName: string; total: number } | null;
  momChange: number | null;   // percentage, positive = more spending
  budgetStreak: number;       // days in a row under daily budget limit
}

export function useSpendingInsights(
  year: number,
  month: number,
  expenses: Expense[],
  prevExpenses: Expense[],
  monthlyBudget: number | null
): SpendingInsights {
  return useMemo(() => {
    const today = new Date();
    const isCurrentMonth = getYear(today) === year && getMonth(today) === month;
    const daysElapsed = isCurrentMonth ? getDate(today) : getDaysInMonth(new Date(year, month, 1));

    const thisTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
    const prevTotal = prevExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Daily average
    const dailyAvg = daysElapsed > 0 ? thisTotal / daysElapsed : 0;

    // Top day of week
    const byDow = Array(7).fill(0) as number[];
    for (const e of expenses) {
      const dow = getDay(parseISO(e.date));
      byDow[dow] += e.amount;
    }
    const maxTotal = Math.max(...byDow);
    const topDayOfWeek = maxTotal > 0
      ? { dayName: DAY_NAMES[byDow.indexOf(maxTotal)], total: maxTotal }
      : null;

    // Month-over-month change
    const momChange = prevTotal > 0
      ? ((thisTotal - prevTotal) / prevTotal) * 100
      : null;

    // Budget streak: longest consecutive days where daily spend <= daily budget limit
    let budgetStreak = 0;
    if (monthlyBudget !== null) {
      const totalDays = getDaysInMonth(new Date(year, month, 1));
      const daysToCheck = isCurrentMonth ? getDate(today) : totalDays;
      const dailyLimit = monthlyBudget / totalDays;

      // Group expenses by day-of-month
      const spendByDay: Record<number, number> = {};
      for (const e of expenses) {
        const d = getDate(parseISO(e.date));
        spendByDay[d] = (spendByDay[d] ?? 0) + e.amount;
      }

      let currentStreak = 0;
      let maxStreak = 0;
      for (let d = 1; d <= daysToCheck; d++) {
        const daySpend = spendByDay[d] ?? 0;
        if (daySpend <= dailyLimit) {
          currentStreak++;
          maxStreak = Math.max(maxStreak, currentStreak);
        } else {
          currentStreak = 0;
        }
      }
      budgetStreak = maxStreak;
    }

    return { dailyAvg, topDayOfWeek, momChange, budgetStreak };
  }, [year, month, expenses, prevExpenses, monthlyBudget]);
}
